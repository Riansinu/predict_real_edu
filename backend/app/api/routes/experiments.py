import json
from pathlib import Path
from fastapi import APIRouter, HTTPException
from app.schemas.models import Experiment

router = APIRouter(prefix="/experiments", tags=["experiments"])
DATA = Path(__file__).resolve().parents[2] / "data" / "experiments.json"


def load_experiments() -> list[Experiment]:
    raw = json.loads(DATA.read_text(encoding="utf-8"))
    return [Experiment.model_validate(item) for item in raw]


@router.get("", response_model=list[Experiment])
def list_experiments():
    return load_experiments()


@router.get("/{experiment_id}", response_model=Experiment)
def get_experiment(experiment_id: str):
    for experiment in load_experiments():
        if experiment.id == experiment_id:
            return experiment
    raise HTTPException(status_code=404, detail="Experiment not found")
