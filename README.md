# PREDICT//REAL

### Predict it. See it. Explain it.

> **What if AI stopped explaining physics and started making students test what they believe?**

PREDICT//REAL is an interactive AI learning laboratory for **DC circuits**.

Instead of giving students an explanation first, it asks them to make a prediction, commit to their reasoning, and then test that mental model against a deterministic physics simulation.

The student doesn't simply learn the answer.

They **experiment, observe, revise, and build the concept themselves.**

---

## The Problem

Traditional learning often looks like:

```text
Explanation
     ↓
Example
     ↓
Question
     ↓
Answer
```

AI tutors can make this even easier by giving students immediate explanations.

The problem is that students can recognize an explanation without actually exposing or changing their underlying mental model.

For physics, this is particularly important.

A student may correctly repeat:

> "Parallel circuits have the same voltage."

while still believing:

> "Adding another bulb takes current away from the first bulb, so it must become dimmer."

PREDICT//REAL starts with the student's belief instead.

---

# The Idea

PREDICT//REAL uses a learning loop:

```text
PREDICT
   ↓
OBSERVE
   ↓
EXPLAIN
   ↓
REVISE
   ↓
TRANSFER
```

### 1. Predict

The student sees a circuit and commits to a prediction.

They must also explain:

> "Why do you think that?"

and record their confidence.

### 2. Observe

The circuit is solved using a deterministic physics engine.

The simulation calculates:

* resistance
* current
* voltage
* power
* simplified bulb brightness

The circuit then visually animates the result.

### 3. Explain

If the result disagrees with the student's prediction, the system highlights:

> **THE GAP**

The student's original reasoning is preserved.

Instead of immediately revealing the answer, the AI tutor asks a targeted Socratic question based on that reasoning.

### 4. Revise

The student rethinks the original assumption.

Their evolving hypotheses are recorded in the learning history.

### 5. Transfer

The student receives a new scenario testing the same underlying concept.

The goal is to determine whether the student actually learned the mechanism rather than memorized a previous answer.

---

# Why Circuits?

Circuits are a particularly useful environment for this approach because they combine:

* highly visual relationships
* common conceptual misconceptions
* measurable physical quantities
* deterministic mathematical simulation

The product does **not** ask an LLM to determine what a circuit should do.

The physics engine determines reality.

The AI only works with the student's reasoning.

---

# What the Student Can Do

## Interactive Lab

Students can manipulate the circuit by:

* changing battery voltage
* changing resistance
* adding/removing bulbs where supported
* toggling switches

The circuit updates in real time.

Live values include:

```text
Voltage
Current
Power
Brightness
```

---

# Missions

PREDICT//REAL also contains open-ended circuit challenges.

Examples:

* Double bulb brightness without changing the battery.
* Keep one bulb powered after removing another.
* Double current at fixed voltage.
* Create unequal bulb brightness.
* Add a bulb without dimming the first bulb.

These are evaluated by the deterministic simulation rather than by the LLM.

This allows students to learn through experimentation rather than simply answering multiple-choice questions.

---

# Lab Notebook

The application records meaningful experimental actions.

For example:

```text
00:12  Added second bulb
00:21  Increased voltage to 18V
00:34  Committed prediction
00:41  Ran simulation
00:53  Reality disagreed
01:05  Revised hypothesis
```

The purpose is to make the student's learning process visible.

---

# My Hypotheses

PREDICT//REAL preserves how the student's thinking changes.

A hypothesis can move through states such as:

```text
PROPOSED
    ↓
TESTED
    ↓
CONTRADICTED
    ↓
REVISED
    ↓
SUPPORTED
    ↓
CONFIRMED
```

This allows the system to represent learning as **conceptual change**, rather than simply a score.

---

# Mastery Model

Concepts are tracked independently.

Current concepts include:

* Current conservation
* Parallel voltage
* Resistance & brightness
* Series circuits
* Ohm's law

A concept does not become mastered merely because the student answers one question correctly.

Evidence can include:

* prediction
* reasoning
* simulation outcome
* Socratic correction
* transfer performance

---

# AI Tutor

The AI tutor is deliberately constrained.

It is not a generic chatbot.

The tutor receives:

* the student's prediction
* the student's reasoning
* confidence
* circuit configuration
* deterministic simulation result
* target concept
* previous dialogue

It then identifies a likely misconception and generates a concise Socratic intervention.

### Example

Student:

> "The current gets split between the two bulbs, so bulb 1 gets dimmer."

Instead of:

> "In parallel circuits, voltage is the same across each branch."

The tutor asks:

> "If the current splits between the two branches, what should happen to the total current leaving the battery?"

The student has to reason through the contradiction.

---

# AI Architecture

The architecture intentionally separates **physics** from **language reasoning**.

```text
             STUDENT
                │
       prediction + reasoning
                │
        ┌───────┴────────┐
        │                │
        ▼                ▼
 Physics Engine       AI Tutor
        │                │
        │                ├── misconception analysis
        │                ├── Socratic question
        │                └── conceptual feedback
        │
        ▼
 Ground-truth simulation
        │
        └──────────┐
                   ▼
             Learning Loop
```

### Physics Engine

Deterministically calculates the circuit.

The implementation uses:

### Ohm's Law

```text
I = V / R
```

### Series Resistance

```text
Rtotal = R1 + R2 + ...
```

### Parallel Resistance

```text
1/Rtotal = 1/R1 + 1/R2 + ...
```

### Electrical Power

```text
P = I²R
```

Bulb brightness is modeled as a simplified function of electrical power for educational visualization.

### AI

The LLM does **not** calculate the circuit.

It interprets the student's reasoning and controls the pedagogical dialogue.

This separation keeps the physics deterministic and prevents the language model from becoming the source of physical truth.

---

# Project Structure

```text
predict_real_edu/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── services/
│   │   │   ├── physics/
│   │   │   ├── ai/
│   │   │   └── learning/
│   │   ├── schemas/
│   │   ├── prompts/
│   │   └── data/
│   │
│   ├── requirements.txt
│   └── smoke_test.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── circuit/
│   │   │   ├── prediction/
│   │   │   ├── observation/
│   │   │   ├── tutor/
│   │   │   └── mastery/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   ├── data/
│   │   └── types/
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

# Tech Stack

## Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* Framer Motion
* SVG
* Zustand

## Backend

* Python
* FastAPI
* Pydantic

## AI Providers

The application uses a provider abstraction so the tutor can work with different LLM backends.

Supported providers include:

* Groq
* Gemini
* OpenAI
* MockProvider

The current demo configuration can use Groq or the deterministic MockProvider depending on environment configuration.

---

# Running Locally

## Requirements

Install:

* Node.js
* Python 3.12 recommended

---

## 1. Clone the repository

```bash
git clone https://github.com/Riansinu/predict_real_edu.git
cd predict_real_edu
```

---

## 2. Install frontend dependencies

```bash
cd frontend
npm install
cd ..
```

---

## 3. Create Python environment

### Windows

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Then:

```powershell
python -m pip install -r backend\requirements.txt
```

Python 3.12 is recommended because some pinned dependencies may not build correctly on newer Python versions.

---

# Environment Variables

Create:

```text
backend/.env
```

Example:

```env
GROQ_API_KEY=
GEMINI_API_KEY=
OPENAI_API_KEY=

AI_PROVIDER=groq
MOCK_AI=false

GROQ_MODEL=

CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### Important

Never commit `.env`.

Never place an API key in the frontend.

The repository contains `.env.example` with placeholders only.

---

# Running the Application

From the project root:

```bash
npm run dev
```

This starts:

### Frontend

```text
http://localhost:5173
```

### Backend

```text
http://127.0.0.1:8000
```

If you prefer to run the services separately:

### Backend

```powershell
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm run dev
```

---

# Demo Mode

PREDICT//REAL supports an offline deterministic tutor mode.

Set:

```env
AI_PROVIDER=mock
MOCK_AI=true
```

The MockProvider still follows the same Socratic tutor interface and uses the student's reasoning to produce misconception-specific questions.

This allows the learning experience to remain demonstrable without relying on external API availability.

---

# API Endpoints

The backend exposes routes including:

```text
GET  /api/experiments

GET  /api/experiments/{id}

POST /api/simulation/compare

POST /api/tutor/question

POST /api/learning/attempt

GET  /api/learning/profile
```

---

# Example Demo

The recommended demonstration is the parallel-circuit misconception.

### Step 1

Show two identical bulbs connected in parallel.

Ask:

> "What happens to bulb 1 if we add a second bulb in parallel?"

### Step 2

Student predicts:

> "It gets dimmer."

They explain:

> "The current gets split between the bulbs."

### Step 3

The student commits the prediction.

### Step 4

The deterministic simulator runs the circuit.

Bulb 1 remains at the same brightness.

### Step 5

The interface presents:

```text
THE GAP

YOUR PREDICTION
Gets dimmer

REALITY
Stays the same
```

### Step 6

The AI tutor examines the student's reasoning and asks a targeted Socratic question.

### Step 7

The student revises their mental model.

### Step 8

The system presents a transfer challenge.

This demonstrates the entire philosophy of the product in a few minutes.

---

# Design Philosophy

The interface intentionally resembles a **scientific laboratory** rather than a conventional educational dashboard.

The visual system uses semantic color:

```text
Cyan   → active measurement / current / interaction
Amber  → physical light / bulb energy
Green  → confirmed understanding
Coral  → contradiction / failed hypothesis
Gray   → neutral information
```

Animations are used to communicate physical changes rather than purely decorate the interface.

For example:

* current visibly flows through wires
* bulb brightness changes with calculated power
* circuit state transitions animate
* mastery states evolve
* hypotheses remain connected through time

---

# Why This Changes Learning

The fundamental shift is:

### Traditional

```text
Teacher explains
      ↓
Student answers
      ↓
Student gets score
```

### PREDICT//REAL

```text
Student forms hypothesis
          ↓
Student runs experiment
          ↓
Reality responds
          ↓
Student confronts contradiction
          ↓
AI interrogates the reasoning
          ↓
Student revises mental model
          ↓
Student tests the idea again
```

The AI is therefore not primarily an **answer generator**.

It is a **learning orchestrator**.

The system tries to make the student increasingly capable of reasoning independently.

---

# Future Direction

The current prototype focuses on DC circuits, but the same interaction model could eventually support other domains where students can form and test hypotheses:

* mechanics
* thermodynamics
* chemistry
* economics
* biology
* climate systems

The underlying principle remains:

> **Don't just tell the student what is true. Give them a way to discover why.**

---

# Source Code

GitHub:

https://github.com/Riansinu/predict_real_edu

---

# Project Status

### Implemented

* Interactive DC circuit laboratory
* Deterministic circuit solver
* SVG circuit visualization
* Predict → Observe → Explain flow
* Socratic tutor architecture
* Groq provider
* Gemini provider
* OpenAI provider
* Offline MockProvider
* Five circuit experiments
* Five circuit missions
* Lab notebook
* Hypothesis history
* Concept mastery tracking
* Confidence tracking
* Transfer challenges
* Local persistence
* Responsive UI
* Semantic visual system

---

# Philosophy

**PREDICT//REAL**

> **Don't learn what happens. Predict it.**
>
> **Then let reality teach you.**
