# ORBIT AI – Root Cause Diagnostic Report

**Investigation Date**: 2026-12-01  
**Scope Inspected**:
- Frontend: `frontend/src/components/common/OrbitAIChat.jsx`, `frontend/src/components/hirer/AIHiringAssistant.jsx`
- Backend Routes: `backend/routes/candidateRoutes.js`, `backend/routes/hirerRoutes.js`
- AI Core Engine: `backend/src/ai/AIOrchestrator.js`, `backend/src/ai/GeminiProvider.js`, `backend/src/ai/ModelRouter.js`, `backend/src/ai/ReasoningEngine.js`, `backend/src/ai/PromptManager.js`, `backend/src/ai/AIMemoryManager.js`, `backend/src/ai/EvidenceVerificationEngine.js`, `backend/src/ai/AIErrorHandler.js`, `backend/src/ai/ResponseValidator.js`, `backend/src/ai/TokenManager.js`
- Live Environment & Gemini API: `.env`, `backend/.env`, `GET /v1beta/models`, `POST /v1beta/models/*:generateContent`, `POST /api/v1/candidate/orbit-ai/chat`

---

## 1. Executive Failure Reproduction

Live reproduction against `POST /api/v1/candidate/orbit-ai/chat` on `http://127.0.0.1:5001` for `"Hello"`, `"How are you?"`, and `"What is Python?"` produced the exact same canned output across all three queries (`engine=heuristic_fallback`):

```text
### Orbit AI Career Strategist — **Alex Rivera**

Synced with your verified profile context:
- **Headline / Role Target**: Senior Full-Stack & Generative AI Engineer $\rightarrow$ **Staff AI Engineer / Tech Lead**
- **Verified Skills (11)**: Python, PyTorch, R...
```

---

## 2. Verified Root Causes Found in Code & Live API Testing

### RC-1: Deprecated / Dead Gemini Models Hardcoded at Top of Model Chains (`ModelRouter.js`, `GeminiProvider.js`)
- `ModelRouter.js` and `GeminiProvider.js` defaulted every chat and reasoning chain to `["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest"]`.
- **Live Google API Test Finding**:
  - `gemini-2.5-flash` -> **HTTP 404 (`NOT_FOUND`)**: `"This model models/gemini-2.5-flash is no longer available to new users."`
  - `gemini-2.0-flash` -> **HTTP 404 (`NOT_FOUND`)**: `"This model models/gemini-2.0-flash is no longer available."`
  - `gemini-flash-latest` -> Experienced transient **HTTP 503 high demand / ~7s timeouts**.
  - **Currently Active & Fast Supported Models Verified Live via `ListModels` + `generateContent`**:
    - `gemini-3.5-flash-lite` (`HTTP 200`, `756ms`)
    - `gemini-flash-lite-latest` (`HTTP 200`, `1199ms`)
    - `gemini-3-flash-preview` (`HTTP 200`, `1737ms`)
    - `gemini-3.1-flash-lite` (`HTTP 200`, `2248ms`)
    - `gemini-3.7-flash` (live SDK `200 OK`, occasional 503 under load)
- Every single request burned retries against two dead 404 models before hitting `503` on the third, tripping `AIErrorHandler`'s circuit breaker (`OPEN` for 30s) and forcing every chat request into the deterministic fallback.

### RC-2: Missing General Conversational Intent Categories & Domain-Forced Fallbacks (`ReasoningEngine.js`, `AIOrchestrator.js`)
- `ReasoningEngine.detectIntent()` only checked 5 resume/career sub-intents (`resume_rewriting`, `ats_diagnostics`, `interview_coaching`, `career_strategy`, `job_fit_analysis`) or 5 hirer sub-intents (`candidate_comparison`, `interview_design`, `pipeline_diagnostics`, `candidate_ranking`, `compensation_benchmark`).
- Simple greetings (`"Hello"`, `"Hi"`, `"Hey"`, `"How are you?"`), identity queries (`"Who are you?"`, `"What can you do?"`), programming queries (`"What is Python?"`, `"Write a C program"`), general knowledge, casual chat, gratitude, goodbye, and short follow-ups (`"make it simpler"`, `"give me examples"`) ALL fell into `general_guidance`.
- Inside `AIOrchestrator.askCandidateAssistant()` and `askHiringAssistant()`, the `else` (`general_guidance`) branch completely ignored the user's message and dumped a static RESUMEIQ profile/company telemetry card containing broken raw LaTeX (`$\rightarrow$`).

### RC-3: Forced JSON-Mode & Domain-Only System Prompting Degrading Conversational Quality (`GeminiProvider.js`, `PromptManager.js`)
- `askCandidateAssistant` and `askHiringAssistant` forced **`gemini.generateStructuredJSON()`** (`responseMimeType: "application/json"`) instead of natural multi-turn conversational text generation (`startChat` / `systemInstruction` + structured `contents` turns).
- `PromptManager.js` instructed Gemini with *"Ground advice exclusively in the Verified Candidate Context below"* and rigid JSON output schemas on every message, preventing natural ChatGPT-style conversation for general knowledge, programming, explanations, or casual dialogue.
- Code blocks and multi-turn technical responses are fragile inside strict JSON string fields and cannot stream progressively.

### RC-4: Flat Text History Instead of Multi-Turn Gemini Chat Format + Missing Conversation Persistence (`AIMemoryManager.js`, `OrbitAIChat.jsx`, `AIHiringAssistant.jsx`)
- `OrbitAIChat.jsx` only sent `messages.slice(-4)` (last 2 turns) and did not create/persist `conversationId` threads, reload history, or isolate server-side threads per user.
- `AIHiringAssistant.jsx` sent **zero** conversation history (`{ message: query }`).
- `GeminiProvider` had no native `systemInstruction` + multi-turn `contents` array (`role: "user" | "model"`) support or streaming (`streamGenerateContent`) helper, and `AIOrchestrator` completely ignored the `model` selected in `OrbitAIChat.jsx` (which itself listed placeholder IDs without mapping to live verified models).

### RC-5: Dotenv Path Loading Edge Case (`GeminiProvider.js`)
- `GeminiProvider.js` executed `dotenv.config()` without an explicit path relative to `backend/.env`, causing CLI/script invocations from outside `backend/` to miss `backend/.env` unless callers manually loaded it.

### RC-6: Frontend Chat UX & Auth Resilience Gaps (`OrbitAIChat.jsx`)
- No SSE/chunked response streaming or stop-generation abort support.
- No New Chat, persistent Conversation History list, Delete Conversation, Regenerate Response, or Retry-with-preserved-prompt on failures.
- Raw `$\rightarrow$` LaTeX tokens printed verbatim in Markdown output; `OrbitAIChat.jsx` fetch omitted `credentials: "include"` and CSRF forwarding when using cookie-backed sessions.

---

## 3. Diagnostic Verification Status

- Root causes **RC-1 through RC-6** are 100% confirmed through source inspection and live HTTP diagnostics.
- **No external API keys or secrets were logged or exposed.**
- Ready to implement the complete Orbit AI Conversational Architecture upgrade across backend, Gemini provider, intent/memory/tool engines, routes, and frontend chat UI.
