import { useEffect, useMemo, useState } from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import localExperiments from '../data/experiments.json';
import CircuitCanvas from '../components/circuit/CircuitCanvas';
import LabControls from '../components/circuit/LabControls';
import { Button } from '../components/common/Button';
import MasteryMap from '../components/mastery/MasteryMap';
import HistoryTimeline from '../components/common/HistoryTimeline';
import HypothesisTimeline from '../components/common/HypothesisTimeline';
import ProgressSidebar from '../components/mastery/ProgressSidebar';
import RealityComparison from '../components/observation/RealityComparison';
import PredictionPanel from '../components/prediction/PredictionPanel';
import SocraticPanel from '../components/tutor/SocraticPanel';
import { askTutor, compareSimulation, getExperiments, recordAttempt } from '../services/api';
import { useLearningStore } from '../store/learningStore';
import { solveCircuit } from '../utils/physics';
import type { CircuitDefinition, Experiment as ExperimentType } from '../types';

export default function Experiment() {
  const [experiments, setExperiments] = useState<ExperimentType[]>(localExperiments as ExperimentType[]);
  const [busy, setBusy] = useState(false);
  const [tutorError, setTutorError] = useState('');
  const [transferMode, setTransferMode] = useState(false);
  const [labCircuit, setLabCircuit] = useState<CircuitDefinition>();
  const store = useLearningStore();

  useEffect(() => {
    getExperiments().then(setExperiments).catch(() => setExperiments(localExperiments as ExperimentType[]));
  }, []);

  const experiment = useMemo(() => experiments.find((item) => item.id === store.currentExperimentId) ?? experiments[1] ?? experiments[0], [experiments, store.currentExperimentId]);
  const beforeCircuit = transferMode ? experiment.after : experiment.before;
  const afterCircuit = transferMode ? experiment.transfer.circuit : experiment.after;
  useEffect(() => {
    setLabCircuit(structuredClone(beforeCircuit));
  }, [experiment.id, transferMode]);

  const editingLab = store.stage === 'PREDICT' || store.stage === 'TRANSFER';
  const activeCircuit = labCircuit ?? beforeCircuit;
  const displayCircuit = editingLab ? activeCircuit : afterCircuit;
  const visibleCircuit = store.result && store.stage !== 'TRANSFER' ? store.result.after : undefined;
  const liveResult = solveCircuit(activeCircuit);

  async function commit() {
    if (!experiment) return;
    const hypothesisId = store.addHypothesis({
      text: store.reasoning.trim() || store.prediction,
      context: experiment.shortTitle,
      prediction: store.prediction,
      confidence: store.confidence,
      status: 'PROPOSED'
    });
    store.addHistory(`Predicted ${store.prediction.toLowerCase()}`);
    setBusy(true);
    store.setStage('SIMULATING');
    await new Promise((resolve) => setTimeout(resolve, 850));
    const before = activeCircuit;
    const after = afterCircuit;
    const result = await compareSimulation(before, after);
    store.addHistory('Ran simulation');
    store.commitResult(result);
    store.addHistory(`Observed result: ${result.observedChange.toLowerCase()}`);
    store.updateHypothesis(hypothesisId, {
      observedResult: result.observedChange,
      status: result.observedChange === store.prediction ? 'SUPPORTED' : 'CONTRADICTED'
    });
    const attempt = {
      experimentId: experiment.id,
      concept: experiment.concept,
      prediction: store.prediction,
      correctOption: transferMode ? experiment.transfer.correctOption : experiment.correctOption,
      reasoning: store.reasoning,
      confidence: store.confidence,
      transfer: transferMode
    };
    store.recordAttempt(attempt);
    recordAttempt(attempt);
    setBusy(false);
    setTimeout(() => store.setStage('GAP'), 700);
  }

  async function startTutor(extraReasoning = '') {
    if (!experiment || !store.result) return;
    setBusy(true);
    setTutorError('');
    const previousDialogue = extraReasoning ? [...store.dialogue, { role: 'student' as const, content: extraReasoning }] : store.dialogue;
    try {
      const tutor = await askTutor({
        experiment,
        studentPrediction: store.prediction,
        studentReasoning: `${store.reasoning}\n${extraReasoning}`.trim(),
        confidence: store.confidence,
        actualResult: store.result,
        targetConcept: experiment.concept,
        previousDialogue
      });
      if (extraReasoning.trim()) {
        const revisedId = store.addHypothesis({
          text: extraReasoning.trim(),
          context: experiment.shortTitle,
          prediction: store.prediction,
          confidence: store.confidence,
          observedResult: store.result.observedChange,
          status: 'REVISED'
        });
        if (tutor.isConceptCorrected) store.updateHypothesis(revisedId, { status: 'SUPPORTED' });
      }
      store.addTutor(tutor);
      store.recordAttempt({
        experimentId: experiment.id,
        concept: experiment.concept,
        prediction: store.prediction,
        correctOption: transferMode ? experiment.transfer.correctOption : experiment.correctOption,
        reasoning: `${store.reasoning}\n${extraReasoning}`.trim(),
        confidence: store.confidence,
        tutor,
        transfer: transferMode
      });
    } catch {
      setTutorError('AI tutor unavailable - check Gemini configuration.');
    }
    setBusy(false);
  }

  function reply(message: string) {
    store.addStudentMessage(message);
    store.addHistory(`Changed hypothesis: ${message}`);
    startTutor(message);
  }

  function beginTransfer() {
    setTransferMode(true);
    store.setStage('TRANSFER');
    store.setPrediction('');
    store.setReasoning('');
    store.setConfidence(70);
  }

  if (!experiment) return null;

  return (
    <main className="min-h-screen p-4 md:p-6">
      <div className="mx-auto grid max-w-[1680px] gap-4 xl:grid-cols-[250px_minmax(0,1fr)_340px]">
        <ProgressSidebar experiments={experiments} activeId={experiment.id} completed={store.completedExperiments} mastery={store.mastery} onSelect={(id) => { setTransferMode(false); store.setExperiment(id); }} />
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="small-label">Experiment {String(experiment.index).padStart(2, '0')}</p>
              <h2 className="text-3xl font-black">{experiment.title}</h2>
              <p className="mt-1 text-sm text-white/55">{experiment.targets.join(' / ')}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => (window.location.hash = '/profile')}><BarChart3 size={17} /> PROFILE</Button>
              <Button variant="secondary" onClick={() => { setTransferMode(false); store.resetForPrediction(); }}><RotateCcw size={17} /> RESET</Button>
            </div>
          </div>
          <CircuitCanvas
            circuit={displayCircuit}
            result={editingLab ? liveResult : visibleCircuit}
            running={store.stage === 'SIMULATING'}
            selectedId={displayCircuit.compare_component_id}
          />
          {editingLab ? <LabControls circuit={activeCircuit} result={liveResult} onAction={store.addHistory} onCircuitChange={setLabCircuit} onReset={() => setLabCircuit(structuredClone(beforeCircuit))} /> : null}
          {store.result && ['OBSERVE', 'GAP', 'SOCRATIC', 'SELF_CORRECTED', 'TRANSFER', 'COMPLETE'].includes(store.stage) ? (
            <RealityComparison prediction={store.prediction} reasoning={store.reasoning} result={store.result} />
          ) : null}
          {store.stage === 'GAP' ? (
            <div className="flex justify-end">
              <Button disabled={busy} onClick={() => startTutor()}>ASK SOCRATIC GUIDE</Button>
            </div>
          ) : null}
          {['SOCRATIC', 'SELF_CORRECTED'].includes(store.stage) ? (
            <SocraticPanel tutor={store.tutor} dialogue={store.dialogue} disabled={busy} onReply={reply} onTransfer={beginTransfer} />
          ) : null}
          {tutorError ? <p className="rounded-md border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-200">{tutorError}</p> : null}
          <MasteryMap mastery={store.mastery} />
          <HistoryTimeline events={store.history} />
          <HypothesisTimeline hypotheses={store.hypotheses} />
        </section>
        <PredictionPanel
          experiment={experiment}
          transfer={transferMode}
          prediction={store.prediction}
          reasoning={store.reasoning}
          confidence={store.confidence}
          locked={['SIMULATING', 'OBSERVE', 'GAP', 'SOCRATIC', 'SELF_CORRECTED', 'COMPLETE'].includes(store.stage)}
          onPrediction={store.setPrediction}
          onReasoning={store.setReasoning}
          onConfidence={store.setConfidence}
          onCommit={commit}
        />
      </div>
    </main>
  );
}
