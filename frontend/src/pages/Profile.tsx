import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';
import MasteryMap from '../components/mastery/MasteryMap';
import { useLearningStore } from '../store/learningStore';

export default function Profile() {
  const { attempts, mastery } = useLearningStore();
  const correct = attempts.filter((a) => a.prediction === a.correctOption).length;
  const accuracy = attempts.length ? Math.round((correct / attempts.length) * 100) : 0;
  const calibration =
    attempts.length
      ? Math.round(
          (1 -
            attempts.reduce((sum, attempt) => {
              const confidence = attempt.confidence / 100;
              const isCorrect = attempt.prediction === attempt.correctOption ? 1 : 0;
              return sum + Math.abs(confidence - isCorrect);
            }, 0) /
              attempts.length) *
            100
        )
      : 100;
  const misconceptionCounts = attempts.reduce<Record<string, number>>((acc, attempt) => {
    const m = attempt.tutor?.misconception;
    if (m && m !== 'unknown') acc[m] = (acc[m] ?? 0) + 1;
    return acc;
  }, {});
  const insights = [
    misconceptionCounts.parallel_dimming ? 'You have predicted that adding a parallel branch dims an existing branch.' : '',
    misconceptionCounts.current_used_up ? 'Your reasoning sometimes treats current as something consumed by components.' : '',
    misconceptionCounts.resistance_misunderstanding ? 'Resistance and brightness are still being connected in your model.' : '',
    attempts.length ? 'These insights use only your recorded predictions, reasoning, confidence, and tutor turns.' : 'Complete an experiment to generate evidence-based insights.'
  ].filter(Boolean);

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-6xl space-y-5">
        <Button variant="ghost" onClick={() => (window.location.hash = '/experiment')}><ArrowLeft size={17} /> BACK TO LAB</Button>
        <header>
          <p className="small-label">Learning Profile</p>
          <h1 className="mt-2 text-5xl font-black">YOUR PHYSICS MINDSET</h1>
        </header>
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ['Prediction accuracy', `${accuracy}%`],
            ['Confidence calibration', `${calibration}%`],
            ['Reasoning attempts', String(attempts.length)],
            ['Misconceptions surfaced', String(Object.values(misconceptionCounts).reduce((a, b) => a + b, 0))]
          ].map(([label, value]) => (
            <div key={label} className="instrument rounded-lg p-5">
              <p className="small-label">{label}</p>
              <p className="mt-3 text-4xl font-black text-cyan">{value}</p>
            </div>
          ))}
        </div>
        {calibration < 55 && attempts.length >= 2 ? (
          <div className="instrument rounded-lg border-amber/30 p-5">
            <p className="small-label">Confidence ≠ Understanding</p>
            <p className="mt-2 text-white/72">High confidence is useful when it is calibrated. When a confident prediction misses, the circuit is giving you unusually valuable evidence.</p>
          </div>
        ) : null}
        <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
          <MasteryMap mastery={mastery} />
          <section className="instrument rounded-lg p-5">
            <p className="small-label">Evidence From This Session</p>
            <div className="mt-4 space-y-3 text-sm text-white/72">
              {insights.map((insight) => <p key={insight}>{insight}</p>)}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
