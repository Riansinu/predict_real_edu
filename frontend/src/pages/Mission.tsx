import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, RotateCcw, Target } from 'lucide-react';
import CircuitCanvas from '../components/circuit/CircuitCanvas';
import LabControls from '../components/circuit/LabControls';
import { Button } from '../components/common/Button';
import HistoryTimeline from '../components/common/HistoryTimeline';
import HypothesisTimeline from '../components/common/HypothesisTimeline';
import { missions, missionResult, type Mission } from '../data/missions';
import { solveCircuit } from '../utils/physics';
import type { CircuitDefinition } from '../types';
import { useLearningStore } from '../store/learningStore';

function cloneCircuit(circuit: CircuitDefinition) {
  return structuredClone(circuit);
}

export default function MissionPage() {
  const [selectedId, setSelectedId] = useState(missions[0].id);
  const mission = useMemo(() => missions.find((item) => item.id === selectedId) ?? missions[0], [selectedId]);
  const [circuit, setCircuit] = useState(() => cloneCircuit(mission.initialCircuit));
  const [hypothesisText, setHypothesisText] = useState('');
  const [hypothesisId, setHypothesisId] = useState<string>();
  const initial = useMemo(() => missionResult(mission), [mission]);
  const result = useMemo(() => solveCircuit(circuit), [circuit]);
  const complete = mission.isComplete(circuit, initial, result);
  const addHypothesis = useLearningStore((state) => state.addHypothesis);
  const updateHypothesis = useLearningStore((state) => state.updateHypothesis);
  const hypotheses = useLearningStore((state) => state.hypotheses);
  const addHistory = useLearningStore((state) => state.addHistory);
  const history = useLearningStore((state) => state.history);
  const [wasComplete, setWasComplete] = useState(false);

  useEffect(() => {
    setCircuit(cloneCircuit(mission.initialCircuit));
    setWasComplete(false);
    setHypothesisText('');
    setHypothesisId(undefined);
  }, [mission]);

  useEffect(() => {
    if (complete && !wasComplete) addHistory(`Completed mission: ${mission.title}`);
    if (complete && hypothesisId) updateHypothesis(hypothesisId, { status: 'SUPPORTED' });
    setWasComplete(complete);
  }, [addHistory, complete, hypothesisId, mission.title, updateHypothesis, wasComplete]);

  function recordMissionHypothesis() {
    const text = hypothesisText.trim();
    if (!text) return;
    const id = addHypothesis({
      text,
      context: mission.title,
      prediction: mission.goal,
      status: complete ? 'SUPPORTED' : 'PROPOSED'
    });
    setHypothesisId(id);
    addHistory(`Changed hypothesis: ${text}`);
  }

  function selectMission(next: Mission) {
    setSelectedId(next.id);
  }

  return (
    <main className="min-h-screen p-4 md:p-6">
      <div className="mx-auto max-w-[1680px]">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="small-label">PREDICT//REAL / MISSION MODE</p>
            <h1 className="mt-1 text-3xl font-black">Circuit Challenges</h1>
          </div>
          <Button variant="ghost" onClick={() => { window.location.hash = '/'; }}><ArrowLeft size={16} /> EXPERIMENTS</Button>
        </header>
        <div className="grid gap-4 xl:grid-cols-[270px_minmax(0,1fr)_330px]">
          <aside className="space-y-2">
            <p className="small-label mb-3">Choose a mission</p>
            {missions.map((item, index) => (
              <button key={item.id} type="button" onClick={() => selectMission(item)} className={`w-full rounded-md border p-3 text-left transition ${item.id === mission.id ? 'border-cyan bg-cyan/10' : 'border-white/10 bg-white/[.03] hover:border-white/25'}`}>
                <span className="font-mono text-xs text-cyan">0{index + 1}</span>
                <span className="mt-1 block font-bold">{item.title}</span>
              </button>
            ))}
          </aside>
          <section className="space-y-4">
            <div className="instrument rounded-lg border-cyan/30 p-5">
              <div className="flex items-start gap-3">
                <Target className="mt-0.5 text-cyan" size={20} />
                <div>
                  <p className="small-label">Mission goal</p>
                  <h2 className="mt-1 text-xl font-black">{mission.goal}</h2>
                  <p className="mt-2 text-sm text-white/60">{mission.hint}</p>
                </div>
              </div>
            </div>
            <CircuitCanvas circuit={circuit} result={result} selectedId={circuit.compare_component_id} />
            <LabControls circuit={circuit} result={result} onAction={addHistory} onCircuitChange={setCircuit} onReset={() => setCircuit(cloneCircuit(mission.initialCircuit))} />
            <section className="instrument rounded-lg border border-white/10 p-4">
              <p className="small-label">Mission hypothesis</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <textarea value={hypothesisText} onChange={(event) => setHypothesisText(event.target.value)} placeholder="What do you think will change?" className="min-h-16 min-w-0 flex-1 rounded-md border border-white/10 bg-black/25 p-3 text-sm text-white outline-none focus:border-cyan" />
                <Button disabled={!hypothesisText.trim()} onClick={recordMissionHypothesis}>RECORD</Button>
              </div>
            </section>
            <HistoryTimeline events={history} />
            <HypothesisTimeline hypotheses={hypotheses} />
          </section>
          <aside className={`instrument h-fit rounded-lg border p-5 ${complete ? 'border-cyan shadow-glow' : 'border-white/10'}`}>
            <p className="small-label">Mission status</p>
            <p className={`mt-2 text-2xl font-black ${complete ? 'text-cyan' : 'text-white'}`}>{complete ? 'COMPLETE' : 'EXPERIMENTING'}</p>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between border-b border-white/10 pb-2"><span className="text-white/55">Total voltage</span><strong>{result.voltage.toFixed(2)} V</strong></div>
              <div className="flex justify-between border-b border-white/10 pb-2"><span className="text-white/55">Total current</span><strong>{result.totalCurrent.toFixed(2)} A</strong></div>
              <div className="flex justify-between border-b border-white/10 pb-2"><span className="text-white/55">Total power</span><strong>{result.totalPower.toFixed(2)} W</strong></div>
            </div>
            {complete ? <p className="mt-5 text-sm leading-6 text-white/75">{mission.explanation(circuit, initial, result)}</p> : <p className="mt-5 text-sm leading-6 text-white/50">Change the circuit until the measured result satisfies the goal.</p>}
            <Button variant="secondary" className="mt-5 w-full" onClick={() => setCircuit(cloneCircuit(mission.initialCircuit))}><RotateCcw size={16} /> RESET MISSION</Button>
          </aside>
        </div>
      </div>
    </main>
  );
}
