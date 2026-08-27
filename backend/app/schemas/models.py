from __future__ import annotations

from typing import Any, Literal
from pydantic import BaseModel, Field

ReasoningAssessment = Literal["correct", "partially_correct", "misconception", "unclear"]
TeachingStage = Literal["probe", "challenge", "evidence", "concept", "confirm"]
NextAction = Literal["question", "explain", "repredict", "transfer"]
Misconception = Literal[
    "current_used_up",
    "voltage_used_up",
    "parallel_dimming",
    "current_equals_voltage",
    "bigger_battery_always_brighter",
    "resistance_misunderstanding",
    "series_parallel_confusion",
    "unknown",
]
MasteryStatus = Literal["UNKNOWN", "STRUGGLING", "CONTESTED", "SELF-CORRECTED", "MASTERED"]


class CircuitComponent(BaseModel):
    id: str
    type: Literal["battery", "bulb", "resistor", "switch", "wire"]
    label: str | None = None
    resistance: float | None = Field(default=None, gt=0)
    voltage: float | None = Field(default=None, gt=0)
    closed: bool | None = True


class CircuitGroup(BaseModel):
    kind: Literal["series", "parallel"]
    items: list[str | CircuitGroup]


CircuitGroup.model_rebuild()


class CircuitDefinition(BaseModel):
    voltage: float = Field(gt=0)
    components: list[CircuitComponent]
    topology: CircuitGroup
    compare_component_id: str


class TransferQuestion(BaseModel):
    question: str
    options: list[str]
    correctOption: str
    circuit: CircuitDefinition


class Experiment(BaseModel):
    id: str
    index: int
    title: str
    shortTitle: str
    concept: str
    targets: list[str]
    question: str
    options: list[str]
    correctOption: str
    targetMisconceptions: list[Misconception]
    before: CircuitDefinition
    after: CircuitDefinition
    transfer: TransferQuestion


class ComponentResult(BaseModel):
    id: str
    type: str
    label: str
    resistance: float | None = None
    voltage: float = 0
    current: float = 0
    power: float = 0
    brightness: float = 0


class SimulationResult(BaseModel):
    equivalentResistance: float
    totalCurrent: float
    totalPower: float
    voltage: float
    components: list[ComponentResult]


class SimulationRunRequest(BaseModel):
    circuit: CircuitDefinition


class ComparisonResult(BaseModel):
    before: SimulationResult
    after: SimulationResult
    observedChange: Literal["Gets dimmer", "Gets brighter", "Stays the same", "Different bulb is brighter"]
    targetBeforePower: float
    targetAfterPower: float


class SimulationCompareRequest(BaseModel):
    before: CircuitDefinition
    after: CircuitDefinition


class DialogueMessage(BaseModel):
    role: Literal["student", "tutor"]
    content: str


class TutorRequest(BaseModel):
    experiment: dict[str, Any]
    studentPrediction: str
    studentReasoning: str
    confidence: int = Field(ge=0, le=100)
    actualResult: dict[str, Any]
    targetConcept: str
    previousDialogue: list[DialogueMessage] = []


class TutorResponse(BaseModel):
    reasoningAssessment: ReasoningAssessment
    misconception: Misconception
    concept: str
    teachingStage: TeachingStage
    question: str
    briefExplanation: str
    isConceptCorrected: bool
    shouldContinue: bool
    nextAction: NextAction


class AttemptRequest(BaseModel):
    experimentId: str
    concept: str
    prediction: str
    correctOption: str
    reasoning: str
    confidence: int = Field(ge=0, le=100)
    tutor: TutorResponse | None = None
    transfer: bool = False


class LearningProfile(BaseModel):
    mastery: dict[str, MasteryStatus]
    attempts: list[dict[str, Any]]
    predictionAccuracy: float
    calibrationScore: float
    misconceptionCounts: dict[str, int]
    insights: list[str]
