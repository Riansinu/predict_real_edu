from app.schemas.models import TutorRequest, TutorResponse
from app.services.ai.provider import AIProvider


class MockProvider(AIProvider):
    async def ask(self, request: TutorRequest) -> TutorResponse:
        text = f"{request.studentPrediction} {request.studentReasoning}".lower()
        latest_student = next((message.content.lower() for message in reversed(request.previousDialogue) if message.role == "student"), "")
        correct = request.studentPrediction == request.experiment.get("correctOption")
        student_turns = len([message for message in request.previousDialogue if message.role == "student"])

        if any(phrase in latest_student for phrase in ["same voltage", "full battery voltage", "branch voltage", "voltage across each", "voltage stays"]):
            return self._response("correct", "unknown", request, "confirm", "What new prediction follows for bulb 1 in the transfer circuit?", "Exactly. In parallel, each branch has the same voltage as the source, so bulb 1's own power need not fall when another branch is added.", False, True, "transfer")

        if correct and "voltage" in text and any(phrase in text for phrase in ["share", "same", "across each", "each bulb"]):
            return self._response("correct", "unknown", request, "confirm", "What new prediction follows for bulb 1 in the transfer circuit?", "Exactly. In parallel, each branch has the same voltage as the source, so bulb 1's own power need not fall when another branch is added.", True, False, "transfer")

        if student_turns >= 3:
            return self._response("partially_correct", self._misconception(text), request, "confirm", "What is your revised prediction for bulb 1 in the transfer circuit?", "You have used the simulator evidence to revise the mechanism: branch voltage is set by the source, while current divides between branches.", False, True, "transfer")

        misconception = self._misconception(text)
        if student_turns == 0:
            if not request.studentReasoning.strip():
                return self._response("unclear", "unknown", request, "probe", "What part of the circuit made you choose that prediction?", "", False, True, "question")
            question = {
                "parallel_dimming": "You said the current is split. What do you predict happens to bulb 1's voltage?",
                "current_used_up": "You said the battery has less power left. Where should the simulator show that loss?",
                "voltage_used_up": "You said the voltage is shared. What would a meter read across bulb 1?",
                "current_equals_voltage": "You mentioned the battery. Which measured quantity changes at bulb 1: voltage, current, or both?",
                "unknown": "Which measured value would most directly test your prediction about bulb 1?"
            }.get(misconception, "Which measured value would most directly test your prediction about bulb 1?")
            return self._response("misconception" if not correct else "partially_correct", misconception, request, "probe", question, "", False, True, "question")

        if misconception == "parallel_dimming":
            return self._response("partially_correct", misconception, request, "challenge", "You said current splits. Is bulb 1's voltage also split between the two branches?", "", False, True, "question")
        if misconception in {"current_used_up", "voltage_used_up"}:
            return self._response("partially_correct", misconception, request, "evidence", "What does the simulator show about bulb 1's voltage before and after the branch is added?", "", False, True, "question")
        return self._response("partially_correct", misconception, request, "concept", "Compare bulb 1's voltage before and after. What quantity stayed fixed there?", "", False, True, "question")

    def _misconception(self, text: str) -> str:
        if "split" in text or "share" in text or "divid" in text:
            return "parallel_dimming"
        if "used" in text or "use up" in text or "less power" in text:
            return "current_used_up"
        if "voltage" in text and ("less" in text or "shared" in text):
            return "voltage_used_up"
        if "resistance" in text or "ohm" in text:
            return "resistance_misunderstanding"
        if "battery" in text or "voltage" in text:
            return "current_equals_voltage"
        return "unknown"

    def _response(self, assessment, misconception, request, stage, question, explanation, corrected, continue_, action):
        return TutorResponse(
            reasoningAssessment=assessment,
            misconception=misconception,
            concept=request.targetConcept,
            teachingStage=stage,
            question=question,
            briefExplanation=explanation,
            isConceptCorrected=corrected,
            shouldContinue=continue_,
            nextAction=action,
        )
