from __future__ import annotations

from dataclasses import dataclass
from math import isclose
from app.schemas.models import CircuitDefinition, CircuitGroup, ComponentResult, SimulationResult, ComparisonResult


@dataclass
class SolvedLeaf:
    component_id: str
    voltage: float
    current: float
    power: float


class CircuitSolver:
    def solve(self, circuit: CircuitDefinition) -> SimulationResult:
        component_map = {c.id: c for c in circuit.components}
        eq = self._equivalent(circuit.topology, component_map)
        total_current = circuit.voltage / eq
        solved: dict[str, SolvedLeaf] = {}
        self._solve_group(circuit.topology, component_map, circuit.voltage, total_current, solved)
        max_power = max((leaf.power for leaf in solved.values()), default=1.0) or 1.0

        results: list[ComponentResult] = []
        for component in circuit.components:
            leaf = solved.get(component.id)
            resistance = self._component_resistance(component.id, component_map)
            voltage = leaf.voltage if leaf else 0
            current = leaf.current if leaf else 0
            power = leaf.power if leaf else 0
            results.append(
                ComponentResult(
                    id=component.id,
                    type=component.type,
                    label=component.label or component.id,
                    resistance=resistance if component.type in {"bulb", "resistor"} else None,
                    voltage=round(voltage, 4),
                    current=round(current, 4),
                    power=round(power, 4),
                    brightness=round(min(1.0, power / max_power), 4) if component.type == "bulb" else 0,
                )
            )

        return SimulationResult(
            equivalentResistance=round(eq, 4),
            totalCurrent=round(total_current, 4),
            totalPower=round(circuit.voltage * total_current, 4),
            voltage=circuit.voltage,
            components=results,
        )

    def compare(self, before: CircuitDefinition, after: CircuitDefinition) -> ComparisonResult:
        before_result = self.solve(before)
        after_result = self.solve(after)
        before_power = self._power_for(before_result, before.compare_component_id)
        after_power = self._power_for(after_result, after.compare_component_id)
        delta = after_power - before_power
        if isclose(delta, 0, abs_tol=max(0.03, before_power * 0.03)):
            change = "Stays the same"
        elif delta > 0:
            change = "Gets brighter"
        else:
            change = "Gets dimmer"
        return ComparisonResult(
            before=before_result,
            after=after_result,
            observedChange=change,
            targetBeforePower=round(before_power, 4),
            targetAfterPower=round(after_power, 4),
        )

    def _power_for(self, result: SimulationResult, component_id: str) -> float:
        for component in result.components:
            if component.id == component_id:
                return component.power
        return 0

    def _component_resistance(self, component_id: str, component_map: dict) -> float:
        component = component_map[component_id]
        if component.type == "switch" and component.closed is False:
            return 1e12
        if component.type in {"wire", "switch"}:
            return 1e-6
        if component.type == "battery":
            return 0
        return float(component.resistance or 1e-6)

    def _equivalent(self, group: CircuitGroup, component_map: dict) -> float:
        values = [
            self._equivalent(item, component_map) if isinstance(item, CircuitGroup) else self._component_resistance(item, component_map)
            for item in group.items
        ]
        active = [v for v in values if v > 0]
        if group.kind == "series":
            return sum(active)
        reciprocal = sum(1 / v for v in active if v > 0)
        return 1 / reciprocal if reciprocal else 1e12

    def _solve_group(
        self,
        group: CircuitGroup,
        component_map: dict,
        voltage: float,
        current: float,
        solved: dict[str, SolvedLeaf],
    ) -> None:
        if group.kind == "series":
            for item in group.items:
                resistance = self._equivalent(item, component_map) if isinstance(item, CircuitGroup) else self._component_resistance(item, component_map)
                drop = current * resistance
                if isinstance(item, CircuitGroup):
                    self._solve_group(item, component_map, drop, current, solved)
                else:
                    solved[item] = SolvedLeaf(item, drop, current, current * current * resistance)
            return

        for item in group.items:
            resistance = self._equivalent(item, component_map) if isinstance(item, CircuitGroup) else self._component_resistance(item, component_map)
            branch_current = voltage / resistance if resistance else 0
            if isinstance(item, CircuitGroup):
                self._solve_group(item, component_map, voltage, branch_current, solved)
            else:
                solved[item] = SolvedLeaf(item, voltage, branch_current, branch_current * branch_current * resistance)
