# RESUMEIQ / TalentOrbit — Centralized AI Reasoning Architecture

**Architecture Version:** `3.0.0`  
**Environment Target:** Node.js v18+ / Express API / Mac M1 8GB-friendly (Cloud LLM via Google Gemini + Deterministic Local Intelligence)

---

## 1. Unified 9-Stage Reasoning Pipeline

Every AI task in `AIOrchestrator.js` executes a consistent, auditable 9-stage pipeline without relying on costly recursive multi-agent loops:

```
USER REQUEST
   │
   ▼
[1. Intent Detection] ────────► ReasoningEngine.detectIntent(task, payload)
   │                             Classifies task, sub-intent, and complexity tier (fast | balanced | deep)
   ▼
[2. Context Retrieval] ───────► ContextBuilder + RetrievalEngine
   │                             Retrieves authorized Candidate Knowledge Graph OR Tenant-Isolated Hirer Graph
   ▼
[3. Data Validation] ─────────► ReasoningEngine.validateDocumentInput()
   │                             Checks input completeness, detects non-resume documents, flags stale records (>30d)
   ▼
[4. Task Planning] ───────────► ReasoningEngine.planExecution()
   │                             Builds explicit ordered execution plan & selects context slices
   ▼
[5. AI Processing] ───────────► ModelRouter + AIMemoryManager + GeminiProvider (+ Deterministic Engine)
   │                             Scoping cache check → complexity-based Gemini model chain (with dedup/retry)
   │                             or calibrated deterministic baseline if API key unavailable/circuit open
   ▼
[6. Evidence Verification] ───► EvidenceVerificationEngine
   │                             Classifies claims (explicitly_supported | reasonably_inferred | not_verified | missing_information)
   │                             Flags invented numbers & demotes unsupported skills
   ▼
[7. Output Validation] ───────► ResponseValidator (Zod)
   │                             Enforces strict schema adherence; triggers bounded single-step repair on failure
   ▼
[8. Quality Assessment] ──────► ResponseQualityEvaluator
   │                             Scores 10 quality criteria (factual accuracy, evidence coverage, relevance, clarity, etc.)
   ▼
[9. Final Response & Metrics] ─► UsageTracker + TokenManager + FeedbackEngine
                                 Logs tokens, latency, validation result, quality score, and returns audit-ready JSON
```

---

## 2. Modular Component Responsibilities

| Component | File | Primary Responsibility |
|---|---|---|
| **AI Orchestrator** | `backend/src/ai/AIOrchestrator.js` | Coordinates the 9-stage pipeline across all 12 candidate & hirer AI capabilities. |
| **Context Intelligence Engine** | `backend/src/ai/ContextBuilder.js` | Builds strict role- and tenant-isolated context graphs; separates known facts from missing/stale info. |
| **Retrieval Engine** | `backend/src/ai/RetrievalEngine.js` | Resolves canonical skills, aliases, and directed relationships (`db.skills`, `db.skillRelations`); enforces word-boundary matching; retrieves candidate projects/education/certs and hirer tenant records. |
| **Reasoning & Planning Engine** | `backend/src/ai/ReasoningEngine.js` | Detects intents, classifies document validity (non-resume guard), audits skill *demonstration vs mention*, scans timeline contradictions, and builds task plans. |
| **Prompt Engineering Engine** | `backend/src/ai/PromptManager.js` | Stores versioned v3.0.0 task-specific prompts with explicit output schemas, anti-hallucination mandates, and XML tag breakout sanitization. |
| **Evidence Verification Engine** | `backend/src/ai/EvidenceVerificationEngine.js` | Audits every output against source context, labels claims (`explicitly_supported`, `reasonably_inferred`, `not_verified`, `missing_information`), and strips ungrounded claims/metrics. |
| **Response Validation Engine** | `backend/src/ai/ResponseValidator.js` | Zod schemas for all tasks, preserving explicit missing indicators instead of hiding failures behind inflated defaults. |
| **Response Quality Evaluator** | `backend/src/ai/ResponseQualityEvaluator.js` | Evaluates 10 deterministic quality dimensions (`0–100`), executes a single controlled deterministic correction when checks fail, and blocks empty boilerplate. |
| **Explainability Engine** | `backend/src/ai/ExplainabilityEngine.js` | Deterministic mathematical scoring engines (`ats-v2.1.0` 20/20/20/15/15/10 and `match-v2.1.0` 35/25/20/10/10) with evidence citations. |
| **Model Routing Engine** | `backend/src/ai/ModelRouter.js` & `GeminiProvider.js` | Complexity-tiered model routing (`gemini-2.5-flash-lite`, `gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-flash-latest`), timeouts, retries, request deduplication, JSON repair, and `usageMetadata` capture. |
| **AI Memory Manager** | `backend/src/ai/AIMemoryManager.js` & `CacheManager.js` | User- and tenant-scoped LRU caching keyed by prompt/scoring version + bounded conversation turn history. |
| **AI Feedback Engine** | `backend/src/ai/FeedbackEngine.js` | Captures user quality ratings (`helpful`, `not_helpful`, `incorrect`, `irrelevant`, `missing_information`, `too_generic`) and identifies weak prompts. |
| **AI Performance Monitor** | `backend/src/ai/UsageTracker.js`, `TokenManager.js`, `AIErrorHandler.js`, `RetryManager.js` | Tracks task success rates, validation failure rates, quality scores, evidence coverage, hallucination reports, latency, tokens, retries, and USD cost per op. |

---

## 3. Data & Tenant Isolation Guarantees

1. **Candidate Isolation**: `ContextBuilder.buildCandidateContext()` only queries records matching `candidateUser.id` (`candidateSkills`, `candidateProjects`, `candidateEducation`, `candidateCertifications`, `resumeAnalyses`, `resumeBuilderDrafts`, `savedJobs`, `applications`).
2. **Hirer Tenant Isolation**: `ContextBuilder.buildHirerContext()` requires `hirerUser.role === "hirer"` and filters jobs strictly to those belonging to `hirerUser.companyId` (or verified `companyName`), filtering applications, interviews, and evidence exclusively to those authorized job IDs.
3. **Cache Key Scoping**: Every cache key in `AIMemoryManager` hashes `{ userId, tenantId, scoringVersion, promptVersion, payload }` so cached responses never leak across users or survive breaking scoring upgrades.
4. **Prompt Injection Sandboxing**: External documents and queries are sanitized via `PromptManager.sanitizeInput()` (stripping boundary tokens, role code blocks, directive overrides, and closing `<\/untrusted_*>` tags) before wrapping inside `<untrusted_label>` XML delimiters.
