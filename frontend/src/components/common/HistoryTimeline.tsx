import type { HistoryEvent } from '../../types';

type Props = {
  events: HistoryEvent[];
};

function elapsedLabel(events: HistoryEvent[], timestamp: number) {
  const first = events[0]?.timestamp ?? timestamp;
  const elapsed = Math.max(0, Math.floor((timestamp - first) / 1000));
  return `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
}

export default function HistoryTimeline({ events }: Props) {
  return (
    <section className="instrument rounded-lg border border-white/10 p-4">
      <div className="flex items-center justify-between">
        <p className="small-label">My Experiment</p>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Local history</span>
      </div>
      {events.length ? (
        <ol className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-1">
          {events.map((event) => (
            <li key={event.id} className="flex items-baseline gap-3 border-l border-cyan/40 pl-3 text-xs">
              <time className="shrink-0 font-mono text-cyan/75">{elapsedLabel(events, event.timestamp)}</time>
              <span className="text-white/72">{event.message}</span>
            </li>
          ))}
        </ol>
      ) : <p className="mt-3 text-xs text-white/40">Your meaningful circuit actions will appear here.</p>}
    </section>
  );
}