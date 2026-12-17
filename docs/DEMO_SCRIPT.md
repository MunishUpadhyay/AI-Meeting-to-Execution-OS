# AI Meeting-to-Execution OS: 5–10 Minute Live Demonstration Script

This document provides a step-by-step walkthrough for delivering a smooth, high-impact live demonstration on **Sunday, December 20, 2026**.

---

## Pre-Demo Checklist (5 Minutes Before Review)

1. Run `.\backend\.venv\Scripts\python.exe scripts\seed_demo.py` (optional: resets the database to 1 clean reference project so the Dashboard is uncluttered).
2. Run `.\scripts\start_demo.ps1` (or ensure Ollama, FastAPI on `:8000`, and Vite on `:5173` are running).
3. Verify the top-right badge in the app header shows `API: ONLINE`.

---

## Ready-to-Use Demo Transcript (Tailored for Dec 20, 2026)

Keep this transcript in your clipboard for Step 5 so AI extraction triggers **multiple deterministic Risk Engine rules** (`OVERDUE_TASK`, `APPROACHING_DEADLINE`, `DEPENDENCY_RISK`, and `HIGH_PRIORITY_INCOMPLETE`):

```text
Today the team discussed the Payment Gateway Launch.
We decided to use FastAPI for the backend and enforce idempotent payment webhooks.
Priya must complete the database schema by December 15.
Rahul will implement the payment API by December 21, and this task depends on Complete the database schema.
Aman will run load testing before December 22.
The main blocker right now is waiting on sandbox merchant credentials from the payment provider.
```

---

## Live Demo Walkthrough

### Step 1: Open Dashboard
- **Action:** Open `http://localhost:5173`. Point out the portfolio KPIs (`Projects`, `Meetings`, `Tracked Tasks`, `High Risks`) and the pre-seeded **Customer Portal v2 Release** card.
- **Talking Point:** *"This is the AI Meeting-to-Execution OS. Unlike meeting summarizers that stop at text notes, our platform converts conversations into tracked tasks, decisions, and real-time execution risk intelligence — running 100% locally."*
- **Technical Concept:** React 19 SPA, centralized REST client (`GET /projects`, `GET /projects/{id}/risks`).

---

### Step 2: Create a New Project Workspace Live
- **Action:** Click **New Project**. Enter Name: `Payment Gateway Launch` and Description: `Stripe checkout and webhook integration`. Click **Create Project**, then click **Open**.
- **Talking Point:** *"Let's create a fresh project workspace live from scratch to demonstrate the full pipeline end to end."*
- **Technical Concept:** Pydantic validation (`ProjectCreate`), SQLite ORM persistence.

---

### Step 3: Create Meeting & Demonstrate Local Moonshine Speech-to-Text
- **Action:** Click **New Meeting**, enter Title: `Payment API Kickoff`, leave Transcript blank, and click **Create & Open Meeting**.
- **Action (Audio Path):** Click **Record Mic** (or upload a `.wav` / `.mp3` sample), speak a sentence for 3–4 seconds, click **Stop**, then click **Transcribe Audio to Transcript**.
- **Talking Point:** *"Our browser recorder captures 16 kHz PCM WAV natively via the Web Audio API, and Moonshine ONNX transcribes it locally on CPU — no cloud speech APIs and no TensorFlow bloat."*
- **Technical Concept:** On-device speech recognition (`useful-moonshine-onnx`, `moonshine/tiny`), `POST /meetings/{id}/transcribe`.

---

### Step 4: Inspect & Refine Transcript (Human-in-the-Loop)
- **Action:** Show the generated transcript, then click **Edit Transcript**, paste the prepared **Demo Transcript** above (for a richer multi-task extraction), and click **Save**.
- **Talking Point:** *"Speech transcription is intentionally decoupled from LLM extraction so the user can review or refine the transcript before invoking Qwen 2.5."*
- **Technical Concept:** Safe pipeline separation, `PATCH /meetings/{id}`.

---

### Step 5: Trigger Local AI Extraction (Ollama + Qwen 2.5)
- **Action:** Click **Analyze Meeting with AI**.
- **Talking Point:** *"FastAPI calls local Ollama running Qwen 2.5 at temperature 0 with JSON schema enforcement. Crucially, the LLM never touches the database directly — Pydantic validates and normalizes every field first."*
- **Technical Concept:** `POST /meetings/{id}/analyze`, Pydantic date normalization (`"December 15"` → `"2026-12-15"`), anti-self-dependency validation, idempotent persistence.

---

### Step 6: Inspect Extracted Intelligence
- **Action:** Point out **AI Executive Summary**, **Extracted Decisions**, **Blockers & Identified Risks** (persisted in SQLite), and **Extracted Tasks** (owners `Priya`, `Rahul`, `Aman`; deadlines `2026-12-15`, `2026-12-21`, `2026-12-22`; dependency `Complete the database schema`).
- **Talking Point:** *"Notice how dates were normalized to ISO `YYYY-MM-DD`, owners were mapped only where explicitly stated, and the dependency links `Implement the payment API` to `Complete the database schema`."*

---

### Step 7: Inspect Deterministic Execution Risk Engine
- **Action:** Click **Back to Workspace**. Point out the **Execution Intelligence & Risk Engine** panel at the top:
  - `Complete the database schema` (`2026-12-15` < Dec 20) triggers **OVERDUE TASK** (HIGH).
  - `Implement the payment API` triggers **UNRESOLVED DEPENDENCY** (HIGH, waiting on `Complete the database schema`) + **APPROACHING DEADLINE** (`2026-12-21` is within 2 days).
- **Talking Point:** *"Risk scoring is 100% deterministic and rule-based — no LLM hallucinations. Risks are dynamically computed from live SQLite task state."*

---

### Step 8: Update Task Status on Kanban Board & Watch Risks Recalculate
- **Action:** Click **Task Board**. Change `Complete the database schema` status dropdown from `TODO` → `DONE`. Then click **Back to Workspace & Risk Engine**.
- **Talking Point:** *"The moment the prerequisite database schema task is marked `DONE`, both its Overdue risk and the downstream Dependency risk on the payment API clear automatically."*
- **Technical Concept:** `PATCH /tasks/{id}` + live recalculation on `GET /projects/{id}/risks`.

---

## Wrap-Up Talking Points for Q&A
1. **100% Local & Private:** Moonshine ONNX (STT) + Ollama / Qwen 2.5 (LLM) + SQLite (storage).
2. **LLM Safety:** Structured JSON validation via Pydantic + zero direct DB access for the model.
3. **Explainable Intelligence:** 5 deterministic rules replace opaque black-box risk scores.
