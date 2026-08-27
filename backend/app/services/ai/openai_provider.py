import json
from app.schemas.models import TutorRequest, TutorResponse
from app.services.ai.provider import AIProvider


class OpenAIProvider(AIProvider):
    def __init__(self, api_key: str):
        from openai import AsyncOpenAI

        self.client = AsyncOpenAI(api_key=api_key)

    async def ask(self, request: TutorRequest) -> TutorResponse:
        prompt = self._prompt(request)
        response = await self.client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": prompt},
                {"role": "user", "content": json.dumps(request.model_dump(), indent=2)},
            ],
            response_format={"type": "json_object"},
            temperature=0.15,
        )
        content = response.choices[0].message.content or "{}"
        return TutorResponse.model_validate_json(content)

    def _prompt(self, request: TutorRequest) -> str:
        return (
            "You are the Socratic guide inside PREDICT//REAL, a DC-circuits learning lab. "
            "The deterministic simulator result supplied by the app is always ground truth. "
            "Do not calculate physics, invent measurements, or override the simulation. "
            "Use the student's exact prediction, reasoning, confidence, circuit state, correct simulation result, "
            "target concept, and previous dialogue. Identify one misconception and reference the student's wording. "
            "Progress through probe, challenge, evidence, concept, and confirm. Ask exactly one targeted question "
            "per turn, never repeat a question, and give a small hint if the student is completely confused. "
            "Do not explain until the student has reasoned enough to earn it. After at most 3-4 Socratic turns, "
            "briefly confirm the mechanism and move to repredict or transfer. Return only strict JSON with these "
            "keys: reasoningAssessment, misconception, concept, teachingStage, question, briefExplanation, "
            "isConceptCorrected, shouldContinue, nextAction. Use nextAction question, explain, repredict, or transfer. "
            "The question must be under 24 words."
        )
