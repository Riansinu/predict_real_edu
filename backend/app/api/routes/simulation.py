from fastapi import APIRouter
from app.schemas.models import SimulationRunRequest, SimulationCompareRequest, SimulationResult, ComparisonResult
from app.services.physics.solver import CircuitSolver

router = APIRouter(prefix="/simulation", tags=["simulation"])
solver = CircuitSolver()


@router.post("/run", response_model=SimulationResult)
def run_simulation(request: SimulationRunRequest):
    return solver.solve(request.circuit)


@router.post("/compare", response_model=ComparisonResult)
def compare_simulation(request: SimulationCompareRequest):
    return solver.compare(request.before, request.after)
