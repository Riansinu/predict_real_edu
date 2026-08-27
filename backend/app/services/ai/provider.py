from abc import ABC, abstractmethod
from app.schemas.models import TutorRequest, TutorResponse


class AIProvider(ABC):
    @abstractmethod
    async def ask(self, request: TutorRequest) -> TutorResponse:
        raise NotImplementedError


FALLBACK = TutorResponse(
    reasoningAssessment="unclear",
    misconception="unknown",
    concept="current_conservation",
    teachingStage="probe",
    question="What measurable value in the circuit would show whether your idea is happening?",
    briefExplanation="",
    isConceptCorrected=False,
    shouldContinue=True,
    nextAction="question",
)
