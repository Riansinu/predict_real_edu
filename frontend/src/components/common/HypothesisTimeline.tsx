import type { Hypothesis } from '../../types';

type Props = {
  hypotheses: Hypothesis[];
};

function timestampLabel(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function HypothesisTimeline({ hypotheses }: Props) {
  return (
    <section className="instrument rounded-lg border border-white/10 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="small-label">My Hypotheses</p>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Mental model / research log</span>
      </div>
      {hypotheses.length ? (
        <ol className="mt-5 space-y-0">
          {hypotheses.map((hypothesis, index) => (
            <li key={hypothesis.id} className="relative border-l border-cyan/30 pb-5 pl-5 last:border-transparent last:pb-0">
              <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-cyan/80" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan/75">Hypothesis {String(index + 1).padStart(2, '0')}</span>
                <time className="font-mono text-[10px] text-white/35">{timestampLabel(hypothesis.timestamp)}</time>
              </div>
              <p className="mt-2 text-sm leading-6 text-white/85">&quot;{hypothesis.text}&quot;</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-white/40">
                <span>{hypothesis.context}</span>
                <span>Prediction: {hypothesis.prediction}</span>
                {hypothesis.confidence !== undefined ? <span>Confidence: {hypothesis.confidence}%</span> : null}
              </div>
              {hypothesis.observedResult ? <p className="mt-2 text-xs text-white/60">Reality: {hypothesis.observedResult}</p> : null}
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200/70">{hypothesis.status}</p>
            </li>
          ))}
        </ol>
      ) : <p className="mt-4 text-sm text-white/45">Your tested ideas will take shape here.</p>}
    </section>
  );
}