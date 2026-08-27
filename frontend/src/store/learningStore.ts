import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Attempt, ComparisonResult, DialogueMessage, ExperimentState, HistoryEvent, Hypothesis, HypothesisStatus, TutorResponse } from '../types';

type Mastery = Record<string, 'UNKNOWN' | 'STRUGGLING' | 'CONTESTED' | 'SELF-CORRECTED' | 'MASTERED'>;

type LearningState = {
  currentExperimentId: string;
  stage: ExperimentState;
  prediction: string;
  reasoning: string;
  confidence: number;
  result?: ComparisonResult;
  tutor?: TutorResponse;
  dialogue: DialogueMessage[];
  history: HistoryEvent[];
  hypotheses: Hypothesis[];
  attempts: Attempt[];
  completedExperiments: string[];
  mastery: Mastery;
  setExperiment: (id: string) => void;
  setPrediction: (prediction: string) => void;
  setReasoning: (reasoning: string) => void;
  setConfidence: (confidence: number) => void;
  setStage: (stage: ExperimentState) => void;
  commitResult: (result: ComparisonResult) => void;
  addTutor: (tutor: TutorResponse) => void;
  addStudentMessage: (content: string) => void;
  addHistory: (message: string) => void;
  addHypothesis: (hypothesis: Omit<Hypothesis, 'id' | 'timestamp'>) => string;
  updateHypothesis: (id: string, update: { status?: HypothesisStatus; observedResult?: string }) => void;
  recordAttempt: (attempt: Attempt) => void;
  resetForPrediction: () => void;
};

const initialMastery: Mastery = {
  current_conservation: 'UNKNOWN',
  parallel_voltage: 'UNKNOWN',
  resistance_brightness: 'UNKNOWN',
  series_resistance: 'UNKNOWN',
  ohms_law: 'UNKNOWN',
  mixed_circuits: 'UNKNOWN'
};

function nextStatus(current: Mastery[string], attempt: Attempt) {
  const correct = attempt.prediction === attempt.correctOption;
  if (attempt.transfer && correct && current === 'SELF-CORRECTED') return 'MASTERED';
  if (attempt.tutor?.isConceptCorrected) return 'SELF-CORRECTED';
  if (!correct && current === 'UNKNOWN') return 'STRUGGLING';
  if (!correct) return 'CONTESTED';
  if (correct && current === 'UNKNOWN') return 'CONTESTED';
  return current;
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      currentExperimentId: 'parallel-01',
      stage: 'PREDICT',
      prediction: '',
      reasoning: '',
      confidence: 70,
      dialogue: [],
      history: [],
      hypotheses: [],
      attempts: [],
      completedExperiments: [],
      mastery: initialMastery,
      setExperiment: (id) =>
        set({
          currentExperimentId: id,
          stage: 'PREDICT',
          prediction: '',
          reasoning: '',
          confidence: 70,
          result: undefined,
          tutor: undefined,
          dialogue: []
        }),
      setPrediction: (prediction) => set({ prediction }),
      setReasoning: (reasoning) => set({ reasoning }),
      setConfidence: (confidence) => set({ confidence }),
      setStage: (stage) => set({ stage }),
      commitResult: (result) => set({ result, stage: 'OBSERVE' }),
      addTutor: (tutor) =>
        set((state) => ({ tutor, dialogue: [...state.dialogue, { role: 'tutor', content: [tutor.briefExplanation, tutor.question].filter(Boolean).join('\n\n') }], stage: tutor.shouldContinue ? 'SOCRATIC' : 'SELF_CORRECTED' })),
      addStudentMessage: (content) => set((state) => ({ dialogue: [...state.dialogue, { role: 'student', content }] })),
      addHistory: (message) => set((state) => ({ history: [...state.history, { id: `${Date.now()}-${state.history.length}`, message, timestamp: Date.now() }] })),
      addHypothesis: (hypothesis) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        set((state) => ({ hypotheses: [...state.hypotheses, { ...hypothesis, id, timestamp: Date.now() }] }));
        return id;
      },
      updateHypothesis: (id, update) => set((state) => ({ hypotheses: state.hypotheses.map((hypothesis) => hypothesis.id === id ? { ...hypothesis, ...update } : hypothesis) })),
      recordAttempt: (attempt) =>
        set((state) => ({
          attempts: [...state.attempts, attempt],
          completedExperiments: attempt.transfer ? Array.from(new Set([...state.completedExperiments, attempt.experimentId])) : state.completedExperiments,
          mastery: { ...state.mastery, [attempt.concept]: nextStatus(state.mastery[attempt.concept] ?? 'UNKNOWN', attempt) }
        })),
      resetForPrediction: () => set({ stage: 'PREDICT', prediction: '', reasoning: '', confidence: 70, result: undefined, tutor: undefined, dialogue: [] })
    }),
    { name: 'predict-real-learning' }
  )
);
