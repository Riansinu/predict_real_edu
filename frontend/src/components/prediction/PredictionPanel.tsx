import { Lock, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Experiment } from '../../types';
import { Button } from '../common/Button';
import ConfidenceSlider from './ConfidenceSlider';

type Props = {
  experiment: Experiment;
  prediction: string;
  reasoning: string;
  confidence: number;
  locked: boolean;
  transfer?: boolean;
  onPrediction: (value: string) => void;
  onReasoning: (value: string) => void;
  onConfidence: (value: number) => void;
  onCommit: () => void;
};

export default function PredictionPanel({ experiment, prediction, reasoning, confidence, locked, transfer, onPrediction, onReasoning, onConfidence, onCommit }: Props) {
  const question = transfer ? experiment.transfer.question : experiment.question;
  const options = transfer ? experiment.transfer.options : experiment.options;
  return (
    <aside className="instrument rounded-lg p-5 xl:sticky xl:top-5 xl:self-start">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="small-label">{transfer ? 'Transfer' : 'Prediction Lock'}</p>
          <h2 className="text-2xl font-black">{transfer ? 'TRANSFER' : 'COMMIT FIRST'}</h2>
        </div>
        {locked ? (
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-full border border-cyan/40 p-2 text-cyan">
            <Lock size={18} />
          </motion.div>
        ) : null}
      </div>
      <p className="mb-4 text-lg font-semibold leading-snug text-white">{question}</p>
      <div className="grid gap-2">
        {options.map((option) => (
          <button
            key={option}
            disabled={locked}
            data-selected={prediction === option}
            onClick={() => onPrediction(option)}
            className="choice rounded-md px-3 py-3 text-left text-sm font-semibold text-white"
          >
            {option}
          </button>
        ))}
      </div>
      <label className="mt-5 block">
        <span className="small-label">Why?</span>
        <textarea
          disabled={locked}
          value={reasoning}
          onChange={(event) => onReasoning(event.target.value)}
          placeholder="The part of my model I am trusting is..."
          className="mt-2 min-h-28 w-full resize-none rounded-md border border-white/10 bg-black/25 p-3 text-sm text-white outline-none focus:border-cyan"
        />
      </label>
      <div className="mt-5">
        <ConfidenceSlider disabled={locked} value={confidence} onChange={onConfidence} />
      </div>
      <Button disabled={!prediction || !reasoning.trim() || locked} className="mt-5 w-full" onClick={onCommit}>
        <Zap size={17} />
        COMMIT PREDICTION
      </Button>
    </aside>
  );
}
