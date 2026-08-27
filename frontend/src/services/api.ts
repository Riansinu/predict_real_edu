import type { Attempt, CircuitDefinition, ComparisonResult, Experiment, TutorResponse, DialogueMessage } from '../types';
import { compareCircuits } from '../utils/physics';

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) }
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export async function getExperiments(): Promise<Experiment[]> {
  return json<Experiment[]>('/api/experiments');
}

export async function compareSimulation(before: CircuitDefinition, after: CircuitDefinition): Promise<ComparisonResult> {
  try {
    return await json<ComparisonResult>('/api/simulation/compare', { method: 'POST', body: JSON.stringify({ before, after }) });
  } catch {
    return compareCircuits(before, after);
  }
}

export async function askTutor(payload: {
  experiment: Experiment;
  studentPrediction: string;
  studentReasoning: string;
  confidence: number;
  actualResult: ComparisonResult;
  targetConcept: string;
  previousDialogue: DialogueMessage[];
}): Promise<TutorResponse> {
  return json<TutorResponse>('/api/tutor/question', { method: 'POST', body: JSON.stringify(payload) });
}

export async function recordAttempt(attempt: Attempt) {
  try {
    return await json('/api/learning/attempt', { method: 'POST', body: JSON.stringify(attempt) });
  } catch {
    return null;
  }
}
