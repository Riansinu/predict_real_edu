import type { Experiment } from '../../types';

const concepts = [
  ['Current conservation', 'current_conservation'],
  ['Parallel voltage', 'parallel_voltage'],
  ['Resistance & brightness', 'resistance_brightness'],
  ['Series circuits', 'series_resistance'],
  ['Voltage/current relationship', 'ohms_law']
] as const;

type Props = {
  experiments: Experiment[];
  activeId: string;
  completed: string[];
  mastery: Record<string, string>;
  onSelect: (id: string) => void;
};

const statusRank: Record<string, number> = {
  UNKNOWN: 0,
  STRUGGLING: 1,
  CONTESTED: 2,
  'SELF-CORRECTED': 3,
  MASTERED: 5
};

export default function ProgressSidebar({ experiments, activeId, completed, mastery, onSelect }: Props) {
  return (
    <aside className="instrument rounded-lg p-5">
      <h1 className="text-xl font-black">PREDICT//REAL</h1>
      <p className="small-label mt-6">Circuit Lab</p>
      <p className="mt-2 text-sm text-white/60">Experiment {String(experiments.find((e) => e.id === activeId)?.index ?? 1).padStart(2, '0')} / 05</p>
      <div className="mt-6 space-y-3">
        {concepts.map(([label, concept]) => {
          const count = statusRank[mastery[concept] ?? 'UNKNOWN'] ?? 0;
          return (
            <div key={label} className="flex items-center justify-between gap-3">
              <span className="text-sm text-white/78">{label}</span>
              <span className="font-mono text-cyan">{'●'.repeat(count)}{'○'.repeat(5 - count)}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-8 space-y-1">
        {experiments.map((experiment) => (
          <button
            key={experiment.id}
            onClick={() => onSelect(experiment.id)}
            className={`w-full rounded-md px-3 py-2 text-left text-sm transition ${activeId === experiment.id ? 'bg-cyan/12 text-cyan' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
          >
            {String(experiment.index).padStart(2, '0')} {experiment.shortTitle}
            {completed.includes(experiment.id) ? <span className="float-right text-cyan">done</span> : null}
          </button>
        ))}
      </div>
    </aside>
  );
}
