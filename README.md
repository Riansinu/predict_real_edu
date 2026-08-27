# PREDICT//REAL

**Predict it. See it. Explain it.**

PREDICT//REAL is a hackathon prototype for learning DC circuits through commitment. Students predict what will happen, explain why, watch a deterministic simulator reveal reality, then work with a Socratic AI coach to revise their mental model.

## Problem

AI tutors often explain too early. Students can recognize a polished explanation without exposing what they actually believe.

## Solution

PREDICT//REAL uses a **Predict → Observe → Explain** loop:

Predict  
→ Observe  
→ Explain  
→ Re-predict  
→ Transfer

The student commits first. The circuit responds second. The AI asks one targeted question only after the gap is visible.

## Why Circuits?

DC circuits have common misconceptions: current being "used up", parallel branches dimming existing bulbs, voltage being consumed, and confusion between current, voltage, resistance, and power. They are also perfect for deterministic simulation.

## Architecture

- **Physics engine:** objective ground truth using Ohm's law, series resistance, parallel resistance, and power.
- **LLM provider:** Socratic pedagogy only. It never calculates circuit values.
- **Learning engine:** tracks predictions, reasoning, confidence, misconceptions, transfer, and concept mastery.

## Tech Stack

React, TypeScript, Vite, Tailwind CSS, Framer Motion, SVG, Zustand, FastAPI, Pydantic, Python, OpenAI/Gemini/mock AI providers.

## Run Locally

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend on Windows PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Environment

Copy `.env.example` into `backend/.env` or keep these values in your environment:

```bash
OPENAI_API_KEY=
GEMINI_API_KEY=
AI_PROVIDER=mock
MOCK_AI=true
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Mock mode is the default and requires no API key. API keys are never exposed to the frontend.

## Demo Path

1. Start on the landing page.
2. Click **START EXPERIMENT**.
3. The app opens the flagship parallel-circuit experiment.
4. Predict **Gets dimmer**.
5. Explain: "The current gets split."
6. Set confidence around 85%.
7. Commit.
8. The simulator shows bulb 1 stays at the same power.
9. The gap appears.
10. The Socratic guide asks a targeted question.
11. Reply with a branch/total-current idea.
12. The concept map updates and transfer appears.

## Physics Scope

This is intentionally not SPICE. It supports voltage sources, bulbs, resistors, wires, switches, series circuits, parallel circuits, and simple mixed series/parallel circuits. Brightness is a simplified educational model based on electrical power.

## Project Structure

```text
backend/app
  api/routes
  data/experiments.json
  services/physics/solver.py
  services/ai
  services/learning
  schemas

frontend/src
  components/circuit
  components/prediction
  components/observation
  components/tutor
  components/mastery
  pages
  services
  store
  utils
```

PREDICT//REAL doesn't teach students what to think. It makes them test what they think.
