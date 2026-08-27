import type { CircuitDefinition, CircuitGroup, ComponentResult, ComparisonResult, SimulationResult } from '../types';

const componentResistance = (id: string, circuit: CircuitDefinition) => {
  const c = circuit.components.find((item) => item.id === id);
  if (!c) return 1e12;
  if (c.type === 'switch' && c.closed === false) return 1e12;
  if (c.type === 'wire' || c.type === 'switch') return 1e-6;
  if (c.type === 'battery') return 0;
  return c.resistance ?? 1e-6;
};

const equivalent = (group: CircuitGroup, circuit: CircuitDefinition): number => {
  const values = group.items.map((item) => (typeof item === 'string' ? componentResistance(item, circuit) : equivalent(item, circuit)));
  if (group.kind === 'series') return values.reduce((sum, value) => sum + value, 0);
  const reciprocal = values.reduce((sum, value) => sum + 1 / value, 0);
  return reciprocal ? 1 / reciprocal : 1e12;
};

const solveGroup = (
  group: CircuitGroup,
  circuit: CircuitDefinition,
  voltage: number,
  current: number,
  solved: Record<string, { voltage: number; current: number; power: number }>
) => {
  if (group.kind === 'series') {
    group.items.forEach((item) => {
      const resistance = typeof item === 'string' ? componentResistance(item, circuit) : equivalent(item, circuit);
      const drop = current * resistance;
      if (typeof item === 'string') solved[item] = { voltage: drop, current, power: current * current * resistance };
      else solveGroup(item, circuit, drop, current, solved);
    });
    return;
  }
  group.items.forEach((item) => {
    const resistance = typeof item === 'string' ? componentResistance(item, circuit) : equivalent(item, circuit);
    const branchCurrent = voltage / resistance;
    if (typeof item === 'string') solved[item] = { voltage, current: branchCurrent, power: branchCurrent * branchCurrent * resistance };
    else solveGroup(item, circuit, voltage, branchCurrent, solved);
  });
};

export const solveCircuit = (circuit: CircuitDefinition): SimulationResult => {
  const eq = equivalent(circuit.topology, circuit);
  const totalCurrent = circuit.voltage / eq;
  const solved: Record<string, { voltage: number; current: number; power: number }> = {};
  solveGroup(circuit.topology, circuit, circuit.voltage, totalCurrent, solved);
  const maxPower = Math.max(1e-6, ...Object.values(solved).map((s) => s.power));
  const components: ComponentResult[] = circuit.components.map((component) => {
    const result = solved[component.id] ?? { voltage: 0, current: 0, power: 0 };
    return {
      id: component.id,
      type: component.type,
      label: component.label ?? component.id,
      resistance: component.resistance,
      voltage: Number(result.voltage.toFixed(4)),
      current: Number(result.current.toFixed(4)),
      power: Number(result.power.toFixed(4)),
      brightness: component.type === 'bulb' ? Number(Math.min(1, result.power / maxPower).toFixed(4)) : 0
    };
  });
  return {
    equivalentResistance: Number(eq.toFixed(4)),
    totalCurrent: Number(totalCurrent.toFixed(4)),
    totalPower: Number((circuit.voltage * totalCurrent).toFixed(4)),
    voltage: circuit.voltage,
    components
  };
};

export const compareCircuits = (before: CircuitDefinition, after: CircuitDefinition): ComparisonResult => {
  const b = solveCircuit(before);
  const a = solveCircuit(after);
  const beforePower = b.components.find((c) => c.id === before.compare_component_id)?.power ?? 0;
  const afterPower = a.components.find((c) => c.id === after.compare_component_id)?.power ?? 0;
  const tolerance = Math.max(0.03, beforePower * 0.03);
  const observedChange = Math.abs(afterPower - beforePower) <= tolerance ? 'Stays the same' : afterPower > beforePower ? 'Gets brighter' : 'Gets dimmer';
  return { before: b, after: a, observedChange, targetBeforePower: beforePower, targetAfterPower: afterPower };
};
