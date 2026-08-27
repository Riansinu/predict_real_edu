from fastapi import APIRouter
from app.schemas.models import AttemptRequest, LearningProfile
from app.services.learning.calibration import calibration_score
from app.services.learning.mastery import build_profile

router = APIRouter(prefix="/learning", tags=["learning"])
ATTEMPTS: list[dict] = []


@router.post("/attempt", response_model=LearningProfile)
def record_attempt(request: AttemptRequest):
    ATTEMPTS.append(request.model_dump())
    return profile()


@router.get("/profile", response_model=LearningProfile)
def profile():
    built = build_profile(ATTEMPTS)
    return LearningProfile(
        mastery=built["mastery"],
        attempts=ATTEMPTS,
        predictionAccuracy=built["predictionAccuracy"],
        calibrationScore=calibration_score(ATTEMPTS),
        misconceptionCounts=built["misconceptionCounts"],
        insights=built["insights"],
    )
