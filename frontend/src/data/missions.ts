import type { CircuitDefinition, SimulationResult } from '../types';
import { solveCircuit } from '../utils/physics';

export type Mission = {
  id: string;
  title: string;
  goal: string;
  hint: string;
  initialCircuit: CircuitDefinition;
  isComplete: (circuit: CircuitDefinition, initial: SimulationResult, current: SimulationResult) => boolean;
  explanation: (circuit: CircuitDefinition, initial: SimulationResult, current: SimulationResult) => string;
};

const bulbPower = (result: SimulationResult, id: string) => result.components.find((component) => component.id === id)?.power ?? 0;
const bulbCount = (circuit: CircuitDefinition) => circuit.components.filter((component) => component.type === 'bulb').length;

const parallelBulbs = (voltage = 12): CircuitDefinition => ({
  voltage,
  compare_component_id: 'bulb1',
  components: [
    { id: 'bulb1', type: 'bulb', label: 'Bulb 1', resistance: 10 },
    { id: 'bulb2', type: 'bulb', label: 'Bulb 2', resistance: 10 }
  ],
  topology: { kind: 'parallel', items: ['bulb1', 'bulb2'] }
});

export const missions: Mission[] = [
  {
    id: 'twice-bright',
    title: 'Double Bulb 2',
    goal: 'Make bulb 2 twice as bright without changing the battery.',
    hint: 'Brightness follows electrical power. Try changing bulb 2 resistance while leaving voltage at 12 V.',
    initialCircuit: parallelBulbs(),
    isComplete: (circuit, initial, current) => circuit.voltage === initial.voltage && bulbPower(current, 'bulb2') >= bulbPower(initial, 'bulb2') * 2,
    explanation: (_, initial, current) => `Bulb 2 power changed from ${bulbPower(initial, 'bulb2').toFixed(2)} W to ${bulbPower(current, 'bulb2').toFixed(2)} W while the battery stayed at ${initial.voltage} V.`
  },
  {
    id: 'independent-bulb',
    title: 'Keep The Path Alive',
    goal: 'Remove bulb 1 without turning off bulb 2.',
    hint: 'A parallel branch gives bulb 2 its own path. Remove one bulb and observe the remaining branch.',
    initialCircuit: { ...parallelBulbs(), compare_component_id: 'bulb2' },
    isComplete: (circuit, _, current) => !circuit.components.some((component) => component.id === 'bulb1') && (current.components.find((component) => component.id === 'bulb2')?.power ?? 0) > 0,
    explanation: (_, initial, current) => `The parallel branches are independent: bulb 2 remains powered at ${bulbPower(current, 'bulb2').toFixed(2)} W after bulb 1 is removed.`
  },
  {
    id: 'double-current',
    title: 'Open The Current',
    goal: 'Double the total current without increasing the battery voltage.',
    hint: 'Keep the battery at 12 V and reduce a bulb resistance in the parallel circuit.',
    initialCircuit: parallelBulbs(),
    isComplete: (circuit, initial, current) => circuit.voltage === initial.voltage && current.totalCurrent >= initial.totalCurrent * 2,
    explanation: (_, initial, current) => `At the same ${initial.voltage} V, lowering resistance increased total current from ${initial.totalCurrent.toFixed(2)} A to ${current.totalCurrent.toFixed(2)} A.`
  },
  {
    id: 'unequal-brightness',
    title: 'Make A Contrast',
    goal: 'Make the two bulbs have different brightness with the same battery.',
    hint: 'Keep the battery fixed and give one parallel bulb a different resistance.',
    initialCircuit: parallelBulbs(),
    isComplete: (circuit, initial, current) => circuit.voltage === initial.voltage && Math.abs(bulbPower(current, 'bulb1') - bulbPower(current, 'bulb2')) > Math.max(0.1, bulbPower(initial, 'bulb1') * 0.1),
    explanation: (_, initial, current) => `The battery stayed at ${initial.voltage} V, but the bulbs now dissipate ${bulbPower(current, 'bulb1').toFixed(2)} W and ${bulbPower(current, 'bulb2').toFixed(2)} W.`
  },
  {
    id: 'parallel-proof',
    title: 'Add A Branch, Keep The Light',
    goal: 'Add a bulb without making bulb 1 dimmer.',
    hint: 'Add a third bulb to the parallel circuit. Compare bulb 1 power before and after.',
    initialCircuit: parallelBulbs(),
    isComplete: (circuit, initial, current) => circuit.voltage === initial.voltage && bulbCount(circuit) >= 3 && bulbPower(current, 'bulb1') >= bulbPower(initial, 'bulb1') * 0.97,
    explanation: (_, initial, current) => `Adding a parallel branch left bulb 1 at ${bulbPower(current, 'bulb1').toFixed(2)} W, close to its original ${bulbPower(initial, 'bulb1').toFixed(2)} W.`
  }
];

export const missionResult = (mission: Mission) => solveCircuit(mission.initialCircuit);
