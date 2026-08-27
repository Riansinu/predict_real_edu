import { Minus, Plus, Power, RotateCcw } from 'lucide-react';
import type { CircuitComponent, CircuitDefinition, SimulationResult } from '../../types';
import { Button } from '../common/Button';

type Props = {
  circuit: CircuitDefinition;
  result: SimulationResult;
  onCircuitChange: (circuit: CircuitDefinition) => void;
  onAction?: (message: string) => void;
  onReset: () => void;
};

function isFlatTopology(circuit: CircuitDefinition) {
  return circuit.topology.items.every((item) => typeof item === 'string');
}

function nextBulbId(components: CircuitComponent[]) {
  const used = new Set(components.map((component) => component.id));
  let number = 1;
  while (used.has(`bulb${number}`)) number += 1;
  return `bulb${number}`;
}

export default function LabControls({ circuit, result, onCircuitChange, onAction, onReset }: Props) {
  const resistors = circuit.components.filter((component) => component.type === 'resistor');
  const switches = circuit.components.filter((component) => component.type === 'switch');
  const bulbs = circuit.components.filter((component) => component.type === 'bulb');
  const canEditBulbs = isFlatTopology(circuit) && bulbs.length > 0;
  const canRemoveBulb = canEditBulbs && bulbs.length > 1;

  function updateComponent(id: string, update: Partial<CircuitComponent>) {
    onCircuitChange({
      ...circuit,
      components: circuit.components.map((component) => component.id === id ? { ...component, ...update } : component)
    });
  }

  function addBulb() {
    if (!canEditBulbs) return;
    const id = nextBulbId(circuit.components);
    onCircuitChange({
      ...circuit,
      components: [...circuit.components, { id, type: 'bulb', label: `Bulb ${id.replace('bulb', '')}`, resistance: bulbs[0].resistance ?? 10 }],
      topology: { ...circuit.topology, items: [...circuit.topology.items, id] }
    });
  }

  function removeBulb() {
    if (!canRemoveBulb) return;
    const removed = [...bulbs].reverse().find((bulb) => bulb.id !== circuit.compare_component_id);
    if (!removed) return;
    onCircuitChange({
      ...circuit,
      components: circuit.components.filter((component) => component.id !== removed.id),
      topology: { ...circuit.topology, items: circuit.topology.items.filter((item) => item !== removed.id) }
    });
  }

  return (
    <section className="instrument rounded-lg border border-cyan/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="small-label">Lab Controls</p>
          <p className="mt-1 text-xs text-white/55">Adjust the circuit and watch the deterministic solver respond.</p>
        </div>
        <Button variant="ghost" onClick={onReset} aria-label="Reset lab controls"><RotateCcw size={15} /> RESET LAB</Button>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="block rounded-md border border-white/10 bg-black/20 p-3">
          <span className="flex items-center justify-between text-xs font-bold text-white/70"><span>Battery voltage</span><span className="font-mono text-cyan">{circuit.voltage} V</span></span>
          <input className="mt-3 w-full accent-cyan" type="range" min="1" max="24" step="1" value={circuit.voltage} onChange={(event) => { const voltage = Number(event.target.value); onCircuitChange({ ...circuit, voltage }); onAction?.(`Changed voltage to ${voltage}V`); }} />
        </label>
        {[...resistors, ...bulbs].map((resistor) => (
          <label key={resistor.id} className="block rounded-md border border-white/10 bg-black/20 p-3">
            <span className="flex items-center justify-between text-xs font-bold text-white/70"><span>{resistor.label ?? 'Resistor'}</span><span className="font-mono text-cyan">{resistor.resistance} ohm</span></span>
            <input className="mt-3 w-full accent-cyan" type="range" min="1" max="100" step="1" value={resistor.resistance ?? 10} onChange={(event) => { const resistance = Number(event.target.value); updateComponent(resistor.id, { resistance }); onAction?.(`Changed resistance to ${resistance} ohm`); }} />
          </label>
        ))}
        {switches.map((circuitSwitch) => (
          <button key={circuitSwitch.id} type="button" onClick={() => { const closed = circuitSwitch.closed === false; updateComponent(circuitSwitch.id, { closed }); onAction?.(`Changed switch state to ${closed ? 'closed' : 'open'}`); }} className="flex items-center justify-between rounded-md border border-white/10 bg-black/20 p-3 text-left text-xs font-bold text-white/70">
            <span>{circuitSwitch.label ?? 'Switch'}</span>
            <span className="flex items-center gap-2 font-mono text-cyan"><Power size={15} /> {circuitSwitch.closed === false ? 'OPEN' : 'CLOSED'}</span>
          </button>
        ))}
        {canEditBulbs ? (
          <div className="flex items-center justify-between rounded-md border border-white/10 bg-black/20 p-3">
            <span className="text-xs font-bold text-white/70">Bulbs <span className="font-mono text-cyan">{bulbs.length}</span></span>
            <span className="flex gap-1">
              <Button onClick={() => { removeBulb(); onAction?.('Removed a bulb'); }} disabled={!canRemoveBulb} aria-label="Remove bulb"><Minus size={15} /></Button>
              <Button onClick={() => { addBulb(); onAction?.('Added a bulb'); }} aria-label="Add bulb"><Plus size={15} /></Button>
            </span>
          </div>
        ) : null}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-white/65 md:grid-cols-4">
        {circuit.components.filter((component) => component.type === 'bulb' || component.type === 'resistor' || component.type === 'switch').map((component) => (
          <div key={component.id} className="rounded-md border border-white/10 px-3 py-2">
            <span className="block text-white/40">{component.label ?? component.id}</span>
            <span className="mt-1 block font-mono text-white/80">
              {result.components.find((item) => item.id === component.id)?.voltage.toFixed(2)} V / {result.components.find((item) => item.id === component.id)?.current.toFixed(2)} A
            </span>
            <span className="block font-mono text-cyan">
              {result.components.find((item) => item.id === component.id)?.power.toFixed(2)} W / {component.type === 'bulb' ? `${((result.components.find((item) => item.id === component.id)?.brightness ?? 0) * 100).toFixed(0)}% bright` : 'n/a'}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
