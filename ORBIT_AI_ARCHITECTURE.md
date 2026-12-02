# ORBIT AI – Conversational Intelligence Architecture

## 1. End-to-End Request Lifecycle

```text
User Message (OrbitAIChat.jsx / AIHiringAssistant.jsx)
   │  POST /api/v1/{candidate|hirer}/orbit-ai/chat[/stream] (SSE or JSON)
   ▼
Express Security & Auth Layer
   ├─ authenticate (JWT Bearer / HttpOnly cookie + CSRF double-submit check)
   ├─ requireRole("candidate" | hirer roles) + ensureAiConsent (Candidate AI opt-out)
   ├─ aiUserLimiter (per-user rate limit) + sanitizeRequestMiddleware
   ▼
Conversation Memory Store (conversationStore.js)
   ├─ Verifies conversationId ownership (403 on cross-user access)
   ├─ Loads bounded recent window (up to 12 turns / 3,200 token budget) + prior summary
   ▼
Zero-Cost Intent & Mode Classifier (IntentClassifier.js)
   ├─ Fast-path: GREETING, THANKS, GOODBYE, CASUAL_CONVERSATION, CAPABILITY_QUERY (~1-5ms)
   ├─ MODE_A_GENERAL: PROGRAMMING, TECHNICAL_QUESTION, WRITING, EDUCATION, FOLLOW_UP, GENERAL_QUESTION
   └─ MODE_B_RESUMEIQ: RESUME_ANALYSIS, ATS_OPTIMIZATION, JOB_MATCHING, CAREER_GUIDANCE, INTERVIEW_PREPARATION, HIRING_ASSISTANCE
   ▼
Controlled Tool Execution Plan (OrbitToolRegistry.js) [MODE B only]
   ├─ Candidate tools: profile, resume ATS audit, semantic job match, applications, skill gaps, interview prep
   └─ Hirer tools: company-scoped jobs, tenant-isolated applicants, pipeline bottlenecks, interview kit
   ▼
Dynamic System Prompt + Native Gemini Multi-Turn Execution (OrbitSystemPrompt.js + GeminiProvider.js)
   ├─ `systemInstruction` (Mode A or Mode B + conversationSummary + `<untrusted_context_data>`)
   ├─ `contents` array (strict alternating `user` / `model` roles via `buildGeminiContents`)
   ├─ Active live model chain: `gemini-3.5-flash-lite` → `gemini-flash-lite-latest` → `gemini-3-flash-preview` → `gemini-3.1-flash-lite` → `gemini-3.7-flash`
   └─ Streaming (`generateContentStream` → SSE `delta` + `done`) or Non-Streaming (`generateContent`)
   ▼
Quality Gate, Error Classification & Persistence
   ├─ `sanitizeAndValidateAnswer()` strips accidental JSON wrappers, raw LaTeX arrows, or secret patterns
   ├─ Error classification (`AIErrorHandler`) + retry-preserving degraded fallback
   └─ Appends user & assistant messages + `UsageTracker.logTransaction()`
```

---

## 2. Key Architectural Components

| Module | File Path | Responsibility |
| :--- | :--- | :--- |
| **System Prompt** | `backend/src/ai/OrbitSystemPrompt.js` | Centralized `orbit-4.0.0` prompt, dual-mode instructions, anti-hallucination & prompt-injection guardrails |
| **Intent Classifier** | `backend/src/ai/IntentClassifier.js` | Deterministic zero-API-cost routing across 18 conversational & RESUMEIQ categories |
| **Tool Registry** | `backend/src/ai/OrbitToolRegistry.js` | Zod-validated, RBAC-scoped read/analysis tool invoker using existing domain engines |
| **Conversation Store** | `backend/services/conversationStore.js` | Persisted `orbit_conversations.json` store with user isolation, rolling summarization & token budgeting |
| **Gemini Provider** | `backend/src/ai/GeminiProvider.js` | Live verified model chain, `generateChat`, `streamChat`, retry/timeout handling, safety checks |
| **Model Router** | `backend/src/ai/ModelRouter.js` | Updated active 2026 Gemini Flash model profiles (`gemini-3.5-flash-lite`, etc.) |
| **Conversation Engine** | `backend/src/ai/OrbitConversationEngine.js` | Core coordinator linking auth, memory, intent, tools, streaming/chat, fallbacks & logging |
| **Shared Route Mount** | `backend/routes/orbitRouteHelper.js` | Reusable Candidate/Hirer chat, SSE stream, and conversation CRUD routes |
| **Frontend Chat UI** | `frontend/src/components/common/OrbitAIChat.jsx` | SSE token streaming, Stop, Regenerate, Retry, Conversation History sidebar, safe Markdown/code blocks |

---

## 3. Security & Performance Controls

1. **Tenant & User Isolation**: Every conversation read/write/clear/delete checks `conv.userId === req.user.id` (`403` otherwise). Hirer tools scope strictly via `getCompanyScopeId(req.user)`.
2. **Privacy & AI Consent**: Candidates with `allowAiProcessing: false` receive `403` cleanly before external LLM execution.
3. **Zero Raw Code/SQL Tools**: `OrbitToolRegistry` only invokes allowlisted in-process TypeScript/JS RESUMEIQ services validated with Zod schemas.
4. **Prompt Injection Defense**: User inputs pass through `PromptManager.sanitizeInput()` and context payloads sit inside `<untrusted_context_data>` tags; output scrubber redacts any `AIza...` secret patterns.
5. **Cost & Latency Efficiency**: Greetings/thanks/goodbyes resolve in `1-5ms` with zero upstream Gemini API spend; long histories stay under a `3,200`-token window using extractive summaries.
