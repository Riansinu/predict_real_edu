import json
from app.schemas.models import TutorRequest, TutorResponse
from app.services.ai.provider import AIProvider


class GeminiProvider(AIProvider):
    def __init__(self, api_key: str):
        import google.generativeai as genai

        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel("gemini-1.5-flash")

    async def ask(self, request: TutorRequest) -> TutorResponse:
        prompt = (
            "Return only strict JSON with keys reasoningAssessment, misconception, concept, teachingStage, question, "
            "briefExplanation, isConceptCorrected, shouldContinue, nextAction. You are the Socratic guide inside PREDICT//REAL. "
            "The deterministic simulator result in the input is always ground truth. Do not calculate physics, "
            "invent measurements, solve the problem, or lecture. Read the student's exact prediction, reasoning, "
            "latest reply, and previous dialogue. Identify one misconception, progress through probe, challenge, "
            "evidence, concept, and confirm, and ask exactly one non-repeated question under 24 words. Give a small "
            "hint if they are completely confused. Keep briefExplanation empty until they have reasoned enough; "
            "after at most 3-4 Socratic turns, briefly confirm the mechanism and set nextAction to repredict or transfer.\n"
            f"Input: {json.dumps(request.model_dump(), indent=2)}"
        )
        response = await self.model.generate_content_async(prompt)
        text = (response.text or "{}").strip().removeprefix("```json").removesuffix("```").strip()
        return TutorResponse.model_validate_json(text)
