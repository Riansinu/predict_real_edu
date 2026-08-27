import { motion } from 'framer-motion';
import type { ComparisonResult } from '../../types';

type Props = {
  prediction: string;
  reasoning: string;
  result: ComparisonResult;
};

export default function RealityComparison({ prediction, reasoning, result }: Props) {
  const agreed = prediction === result.observedChange;
  return (
    <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="instrument overflow-hidden rounded-lg">
      <div className="border-b border-white/10 px-5 py-4">
        <p className="small-label">The Gap</p>
        <h3 className="mt-1 text-2xl font-black md:text-4xl">{agreed ? 'THE MODEL HELD' : 'YOUR MODEL MET THE CIRCUIT'}</h3>
      </div>
      <div className="grid gap-px bg-white/10 md:grid-cols-2">
        <div className="bg-panel/95 p-5">
          <p className="small-label">Your Model</p>
          <p className="mt-3 text-2xl font-black text-white">{prediction}</p>
          <blockquote className="mt-5 border-l-2 border-amber/70 pl-4 text-sm leading-6 text-white/75">"{reasoning}"</blockquote>
        </div>
        <div className="bg-panel/95 p-5">
          <p className="small-label">The Circuit</p>
          <p className="mt-3 text-2xl font-black text-cyan">{result.observedChange}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-sm">
            <div className="rounded-md border border-white/10 bg-black/20 p-3">
              <p className="text-white/50">Before</p>
              <p className="text-xl text-white">{result.targetBeforePower.toFixed(2)} W</p>
            </div>
            <div className="rounded-md border border-cyan/25 bg-cyan/5 p-3">
              <p className="text-white/50">After</p>
              <p className="text-xl text-cyan">{result.targetAfterPower.toFixed(2)} W</p>
            </div>
          </div>
        </div>
      </div>
      <div className="grid gap-3 px-5 py-4 text-sm text-white/70 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <p>Assumption under test: the branch change should alter bulb 1's power.</p>
        <div className="hidden h-px w-24 bg-cyan/50 md:block" />
        <p className="font-semibold text-white">{agreed ? 'The measurements support your model. Transfer will check whether it generalizes.' : 'Your prediction broke at this assumption. Let the tutor question it.'}</p>
      </div>
    </motion.section>
  );
}
