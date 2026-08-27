import { motion } from 'framer-motion';

const labels: Record<string, string> = {
  current_conservation: 'Current Conservation',
  parallel_voltage: 'Parallel Voltage',
  resistance_brightness: 'Resistance / Brightness',
  series_resistance: 'Series Circuits',
  ohms_law: "Ohm's Law",
  mixed_circuits: 'Mixed Circuits'
};

const order = ['UNKNOWN', 'STRUGGLING', 'CONTESTED', 'SELF-CORRECTED', 'MASTERED'];

type Props = {
  mastery: Record<string, string>;
};

export default function MasteryMap({ mastery }: Props) {
  return (
    <section className="instrument rounded-lg p-5">
      <p className="small-label">Your Concept Map</p>
      <div className="mt-4 space-y-4">
        {Object.entries(labels).map(([key, label]) => {
          const status = mastery[key] ?? 'UNKNOWN';
          const index = Math.max(0, order.indexOf(status));
          return (
            <div key={key}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-white">{label}</span>
                <span className="font-mono text-xs text-cyan">{status}</span>
              </div>
              <div className="relative h-2 overflow-hidden rounded-full bg-white/8">
                <motion.div className="absolute inset-y-0 left-0 bg-cyan" animate={{ width: `${(index / (order.length - 1)) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 24 }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
