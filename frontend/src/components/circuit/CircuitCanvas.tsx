import { motion } from 'framer-motion';
import type { CircuitDefinition, SimulationResult } from '../../types';
import Battery from './Battery';
import Bulb from './Bulb';
import CurrentFlow from './CurrentFlow';
import Resistor from './Resistor';
import Switch from './Switch';
import VoltageLabel from './VoltageLabel';
import Wire from './Wire';

type Props = {
  circuit: CircuitDefinition;
  result?: SimulationResult;
  running?: boolean;
  selectedId?: string;
};

const pathFor = (layout: 'series' | 'parallel' | 'mixed') => {
  if (layout === 'parallel') {
    return [
      'M128 270 L205 270 L205 150 L322 150',
      'M418 150 L555 150 L555 270 L650 270',
      'M205 270 L205 390 L322 390',
      'M418 390 L555 390 L555 270',
      'M128 270 L88 270 L88 82 L650 82 L650 270'
    ];
  }
  if (layout === 'mixed') {
    return ['M128 270 L245 270', 'M343 270 L430 270 L430 160 L505 160', 'M595 160 L655 160 L655 270', 'M430 270 L430 382 L505 382', 'M595 382 L655 382 L655 270', 'M128 270 L88 270 L88 82 L655 82 L655 270'];
  }
  return ['M128 270 L245 270', 'M343 270 L445 270', 'M543 270 L650 270', 'M128 270 L88 270 L88 82 L650 82 L650 270'];
};

function inferLayout(circuit: CircuitDefinition): 'series' | 'parallel' | 'mixed' {
  const hasNested = circuit.topology.items.some((item) => typeof item !== 'string');
  if (hasNested) return 'mixed';
  return circuit.topology.kind;
}

export default function CircuitCanvas({ circuit, result, running, selectedId }: Props) {
  const layout = inferLayout(circuit);
  const bulbs = circuit.components.filter((c) => c.type === 'bulb');
  const totalCurrent = result?.totalCurrent ?? 0;
  const intensity = Math.min(1, totalCurrent / 2);
  const paths = pathFor(layout);
  const componentResult = (id: string) => result?.components.find((c) => c.id === id);

  const positions =
    layout === 'parallel'
      ? [
          { x: 370, y: 150 },
          { x: 370, y: 390 },
          { x: 505, y: 270 }
        ]
      : layout === 'mixed'
        ? [
            { x: 294, y: 270 },
            { x: 550, y: 160 },
            { x: 550, y: 382 }
          ]
        : [
            { x: 294, y: 270 },
            { x: 494, y: 270 },
            { x: 594, y: 270 }
          ];

  return (
    <div className="instrument relative overflow-hidden rounded-lg">
      <div className="absolute left-5 top-4 z-10 flex flex-wrap items-center gap-3">
        <span className="small-label">Deterministic DC Solver</span>
        <span className="h-2 w-2 rounded-full bg-cyan shadow-glow" />
        {result ? <span className="font-mono text-xs text-white/62">{result.totalCurrent.toFixed(2)} A total</span> : null}
      </div>
      <svg viewBox="0 0 760 540" className="h-[460px] w-full md:h-[610px]" role="img" aria-label="Circuit simulation">
        <defs>
          <radialGradient id="scope" cx="50%" cy="48%" r="60%">
            <stop offset="0%" stopColor="#101d24" />
            <stop offset="100%" stopColor="#05070a" />
          </radialGradient>
          <linearGradient id="meterFill" x1="0" x2="1">
            <stop offset="0%" stopColor="#65e4ff" stopOpacity=".18" />
            <stop offset="100%" stopColor="#ffd166" stopOpacity=".18" />
          </linearGradient>
        </defs>
        <rect width="760" height="540" fill="url(#scope)" />
        <g opacity=".25">
          {Array.from({ length: 16 }).map((_, i) => <line key={`v${i}`} x1={40 + i * 48} y1="62" x2={40 + i * 48} y2="478" stroke="#263845" />)}
          {Array.from({ length: 10 }).map((_, i) => <line key={`h${i}`} x1="56" y1={70 + i * 48} x2="704" y2={70 + i * 48} stroke="#263845" />)}
        </g>
        <Battery x={112} y={270} voltage={circuit.voltage} />
        {paths.map((d) => <Wire key={d} d={d} active={Boolean(result)} />)}
        {running || result ? paths.map((d) => <CurrentFlow key={`flow-${d}`} d={d} intensity={intensity} />) : null}
        {bulbs.map((bulb, index) => {
          const pos = positions[index] ?? positions[0];
          const solved = componentResult(bulb.id);
          return (
            <g key={bulb.id}>
              <Bulb x={pos.x} y={pos.y} label={bulb.label ?? bulb.id} brightness={solved?.brightness ?? 0.1} selected={selectedId === bulb.id || circuit.compare_component_id === bulb.id} />
              {solved ? <VoltageLabel x={pos.x} y={pos.y - 76} value={solved.voltage} current={solved.current} power={solved.power} /> : null}
            </g>
          );
        })}
        {circuit.components.filter((c) => c.type === 'resistor').map((r, index) => <Resistor key={r.id} x={500 + index * 80} y={270} label={r.label ?? r.id} />)}
        {circuit.components.filter((c) => c.type === 'switch').map((circuitSwitch, index) => <Switch key={circuitSwitch.id} x={500 + index * 80} y={270} closed={circuitSwitch.closed} />)}
        {result ? (
          <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <rect x="538" y="444" width="166" height="54" rx="6" fill="url(#meterFill)" stroke="rgba(101,228,255,.35)" />
            <text x="558" y="466" fill="#91a4b7" fontSize="11" fontWeight="700">EQUIV R</text>
            <text x="558" y="488" fill="#f8fbff" fontFamily="monospace" fontSize="18" fontWeight="800">{result.equivalentResistance.toFixed(2)} ohm</text>
          </motion.g>
        ) : null}
        <motion.text
          x="378"
          y="518"
          textAnchor="middle"
          fill="#91a4b7"
          fontSize="13"
          animate={{ opacity: running ? [0.55, 1, 0.55] : 0.72 }}
          transition={{ repeat: running ? Infinity : 0, duration: 1.2 }}
        >
          Brightness is a simplified educational model based on electrical power.
        </motion.text>
      </svg>
    </div>
  );
}
