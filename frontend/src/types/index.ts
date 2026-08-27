export type ExperimentState =
  | 'INTRO'
  | 'PREDICT'
  | 'SIMULATING'
  | 'OBSERVE'
  | 'GAP'
  | 'SOCRATIC'
  | 'SELF_CORRECTED'
  | 'TRANSFER'
  | 'COMPLETE';

export type CircuitComponent = {
  id: string;
  type: 'battery' | 'bulb' | 'resistor' | 'switch' | 'wire';
  label?: string;
  resistance?: number;
  voltage?: number;
  closed?: boolean;
};

export type CircuitGroup = {
  kind: 'series' | 'parallel';
  items: Array<string | CircuitGroup>;
};

export type CircuitDefinition = {
  voltage: number;
  components: CircuitComponent[];
  topology: CircuitGroup;
  compare_component_id: string;
};

export type Experiment = {
  id: string;
  index: number;
  title: string;
  shortTitle: string;
  concept: string;
  targets: string[];
  question: string;
  options: string[];
  correctOption: string;
  targetMisconceptions: string[];
  before: CircuitDefinition;
  after: CircuitDefinition;
  transfer: {
    question: string;
    options: string[];
    correctOption: string;
    circuit: CircuitDefinition;
  };
};

export type ComponentResult = {
  id: string;
  type: string;
  label: string;
  resistance?: number;
  voltage: number;
  current: number;
  power: number;
  brightness: number;
};

export type SimulationResult = {
  equivalentResistance: number;
  totalCurrent: number;
  totalPower: number;
  voltage: number;
  components: ComponentResult[];
};

export type ComparisonResult = {
  before: SimulationResult;
  after: SimulationResult;
  observedChange: string;
  targetBeforePower: number;
  targetAfterPower: number;
};

export type TutorResponse = {
  reasoningAssessment: 'correct' | 'partially_correct' | 'misconception' | 'unclear';
  misconception: string;
  concept: string;
  teachingStage: 'probe' | 'challenge' | 'evidence' | 'concept' | 'confirm';
  question: string;
  briefExplanation: string;
  isConceptCorrected: boolean;
  shouldContinue: boolean;
  nextAction: 'question' | 'explain' | 'repredict' | 'transfer';
};

export type DialogueMessage = {
  role: 'student' | 'tutor';
  content: string;
};

export type HistoryEvent = {
  id: string;
  message: string;
  timestamp: number;
};

export type HypothesisStatus = 'PROPOSED' | 'TESTED' | 'CONTRADICTED' | 'REVISED' | 'SUPPORTED' | 'CONFIRMED';

export type Hypothesis = {
  id: string;
  text: string;
  timestamp: number;
  context: string;
  prediction: string;
  confidence?: number;
  observedResult?: string;
  status: HypothesisStatus;
};

export type Attempt = {
  experimentId: string;
  concept: string;
  prediction: string;
  correctOption: string;
  reasoning: string;
  confidence: number;
  tutor?: TutorResponse;
  transfer?: boolean;
};
