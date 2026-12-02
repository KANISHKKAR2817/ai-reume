# RESUMEIQ / TalentOrbit — Comprehensive AI Quality Audit Report

**Audit Date:** 2026-12-01  
**Scope:** End-to-end inspection of AI orchestration, Gemini integration, prompts, context retrieval, ATS & matching engines, interview intelligence, career intelligence, response validation, caching, observability, and frontend AI surfaces.

---

## 1. Executive Summary

While RESUMEIQ / TalentOrbit already has a modular skeleton in `backend/src/ai/` (`AIOrchestrator`, `GeminiProvider`, `ModelRouter`, `PromptManager`, `ContextBuilder`, `ResponseValidator`, `ExplainabilityEngine`, `EvaluationEngine`, `CacheManager`, `RetryManager`, `TokenManager`, `UsageTracker`), a thorough code audit reveals **15 systemic intelligence, reliability, and grounding defects** that limit real-world AI accuracy and allow fabricated/generic outputs:

1. **Broken Gemini Model Routing & Schema Enforcement**: `ModelRouter` routes all 10 tasks exclusively to a single-element list `["gemini-3.5-flash-lite"]`, preventing model fallback and complexity routing; `AIOrchestrator` calls `generateStructuredJSON` without passing `schema` (`responseSchema`).
2. **Hallucinated Metrics in Fallbacks & Rewrites**: `AIOrchestrator` deterministic fallbacks invent synthetic numbers (`"34% efficiency"`, `"99.9% reliability"`, `"45% deployment cycle time"`, `"$142,000 annually"`, `"99.95% reliability"`) that are not present in source resumes or answers.
3. **Hardcoded Fake Dimension Scores in Matching**: `ExplainabilityEngine.calculateTwoSidedJobMatch()` hardcodes `educationScore = 92`, approximates `projectScore` from skill count alone, and guesses `certScore` from matched-skill count instead of inspecting actual education, project, and certification records.
4. **Substring Collision Bugs in ATS & Skill Parsing**: `calculateATSScore()` and `calculateTwoSidedJobMatch()` use naive `.includes()` checks (e.g., `"go"` matching `"good"`/`"algorithm"`, `"java"` matching `"javascript"`, `"git"` matching `"digital"`), corrupting skill and keyword counts and failing to distinguish *mentioning* a skill from *demonstrating* it.
5. **Zero Non-Resume Document Detection**: Non-resume documents (essays, random text, short snippets) pass ATS scoring with a clamped floor of `35` instead of being flagged as invalid/low-confidence resume inputs.
6. **Simulated / Non-AI Features**:
   - `AIOrchestrator.generateCareerRoadmap()` never calls Gemini and returns a static LangGraph/RAG roadmap regardless of candidate background.
   - `interviewIntelligence.generateHirerInterviewKit()` imports `generateStructuredJSON` but returns a static 4-question object.
   - `sharedRoutes.js` (`POST /assessments/:id/submit`) scores assessments with `Math.random()` instead of evaluating submitted answers.
7. **Shallow Context Retrieval & Broken ContextBuilder Adoption**: Only `askHiringAssistant` calls `ContextBuilder`. `analyzeResume`, `enhanceResume`, `matchJob`, `generateInterviewPrep`, `generateCareerRoadmap`, and `askCandidateAssistant` ignore `candidateProjects`, `candidateEducation`, `candidateCertifications`, `candidateSkills` evidence, `resumeBuilderDrafts`, and `jobCompetencies`.
8. **Tenant Isolation & Data Leakage Risks**: `ContextBuilder.buildHirerContext()` defaults `companyId` to `"comp-1"` while `hirerRoutes.js` uses `"comp_nexus"`, and filters `!j.companyId || ...` which allows unowned jobs across tenants. Several `hirerRoutes.js` endpoints pass unfiltered `db.getJobs()` / `db.getApplications()`.
9. **Generic, Unstructured & Fragmented Prompts**: Prompts are split between `PromptManager.js`, `skillGapAnalyzer.js`, `jobDescriptionGenerator.js`, and missing entirely for `career_roadmap` and `hirer_interview_kit`. `PromptManager` does not require evidence quotes, claim classification (`explicitly_supported` / `reasonably_inferred` / `not_verified` / `missing_information`), or JSON schema definitions inside prompt text.
10. **Prompt Injection Tag Breakout Vulnerability**: `PromptManager.sanitizeInput()` strips `[INST]` and `<|im_start|>`, but fails to escape closing `<\/untrusted_...>` tags or common instruction-override phrases.
11. **Missing Evidence Verification & Contradiction Detection**: `EvaluationEngine` only runs on `enhanceResume` (checking action verbs + numeric regex). There is no claim-verification pass, contradiction checker (e.g., seniority vs experience years), or deterministic quality gate across other tasks.
12. **Silent Fallback Masking & Validation Defaults**: `ResponseValidator.js` uses permissive `.default(...)` values (`overall_score: 75`, `matchScore: 85`, `confidence: 92`) and `AIOrchestrator` silently discards failed LLM outputs instead of diagnosing/repairing them or flagging lower quality.
13. **Canned Conversational Assistants**: `askHiringAssistant` and `askCandidateAssistant` rely heavily on hardcoded keyword branches (`"Maya Lin"`, `"Nexus Intelligence Labs"`, `"LangGraph/Kubernetes"`, `"$420k"`) when Gemini fails or is unavailable.
14. **Duplicate Scoring Logic in Routes & Frontend Mocks**: `candidateRoutes.js` duplicates broken substring matching on dashboard and application endpoints; `AIJobMatching.jsx` defaults to static `PRESET_REQUISITIONS` instead of live user telemetry.
15. **No AI Feedback Loop, Rich Telemetry, or Benchmark Dataset**: No endpoint/storage exists for user quality feedback (`helpful`, `incorrect`, `too_generic`, `missing_info`), retry/validation-failure rates are untracked, `TokenManager` never reads API `usageMetadata`, and `aiOrchestrator.test.js` only tests one happy-path sample.

---

## 2. Detailed Component-by-Component Audit

### 2.1 Gemini Integration, Model Routing & Performance (`GeminiProvider.js`, `ModelRouter.js`, `RetryManager.js`, `TokenManager.js`, `CacheManager.js`)
- **`backend/src/ai/ModelRouter.js`**:
  - Line 8: `this.defaultModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";`
  - Lines 10–21: Every single task route (`resume_analysis`, `resume_enhance`, `job_match`, `candidate_eval`, `bulk_screening`, `interview_prep`, `evaluate_answer`, `career_roadmap`, `hiring_assistant`, `candidate_assistant`) maps to a single-item array `["gemini-3.5-flash-lite"]`. In `aiOrchestrator.test.js` runs, this model fails with `401 Unauthorized` / API key rejection and immediately aborts without trying fallback models.
  - No task-complexity tiering (`fast_extraction` vs `balanced` vs `deep_reasoning`).
- **`backend/src/ai/GeminiProvider.js`**:
  - `generateStructuredJSON` defines `schema = null`, yet **none of the 8 callers in `AIOrchestrator.js` pass `schema`**. Furthermore, `generateText` lacks `retryManager.executeWithRetry`.
  - No in-flight request deduplication (duplicate concurrent calls hit the upstream API twice).
  - Real `usageMetadata` from Gemini responses (`promptTokenCount`, `candidatesTokenCount`) is ignored.
- **Inconsistent Timeouts**:
  - `AIOrchestrator.generateInterviewPrep`: `timeoutMs: 2200` (line 719)
  - `skillGapAnalyzer.js`: `timeoutMs: 2000` (line 352)
  - These aggressive timeouts abort legitimate reasoning requests prematurely.

### 2.2 Context Intelligence & Security (`ContextBuilder.js`, `candidateRoutes.js`, `hirerRoutes.js`)
- **Unused Context Builder**: `contextBuilder.buildCandidateContext()` is never invoked by `AIOrchestrator` or `candidateRoutes.js`.
- **Under-utilized Semantic Database Collections**: `db.js` exposes rich semantic collections (`candidateSkills` with `verificationStatus` and `evidence[]`, `candidateProjects`, `candidateEducation`, `candidateCertifications`, `jobCompetencies`, `skillRelations`, `interviewEvaluations`, `resumeAnalyses`, `resumeBuilderDrafts`), yet AI endpoints ignore almost all of them.
- **Cross-Tenant Boundary Gaps (Hirer)**:
  - `ContextBuilder.buildHirerContext` line 48 uses fallback `"comp-1"`, whereas `hirerRoutes.js` line 89 uses `"comp_nexus"`.
  - Line 53: `.filter((j) => !j.companyId || j.companyId === companyId || j.company === companyName)` allows jobs missing `companyId` into any hirer's context.
  - `hirerRoutes.js` `/jobs`, `/applications/all`, `/company`, `/pipeline`, `/analytics` read global collections without enforcing `companyId` filtering.
- **Injection Defense Gaps**:
  - `PromptManager.wrapUntrusted("candidate_resume", resumeText)` wraps content in `<untrusted_candidate_resume_data>...</untrusted_candidate_resume_data>`, but `sanitizeInput()` does not strip `<\/?untrusted_` tags, enabling XML delimiter breakout attacks.

### 2.3 Prompt Engineering (`PromptManager.js`, `skillGapAnalyzer.js`, `jobDescriptionGenerator.js`)
- **Missing Tasks**: No centralized prompt templates exist for `career_roadmap`, `skill_gap`, `job_description`, or `hirer_interview_kit`.
- **Missing JSON Field Specifications**: `resume_enhance`, `job_match`, and `bulk_screening` ask the model to *"Return ONLY valid JSON matching the schema"* while omitting the schema itself from both the prompt text and `responseSchema`.
- **Lack of Evidence Grounding Instructions**: Prompts do not ask the model to quote exact resume/profile snippets, classify statements (`explicitly_supported`, `reasonably_inferred`, `not_verified`, `missing_information`), or explicitly distinguish unknown facts from verified ones.
- **Prompt Version & Hardcoded Biases**: Single global `version = "2.4.0"`; `candidate_assistant` injects fallback identity defaults (`atsScore || 95`, `targetRole || "Staff AI Engineer"`) even when unknown.

### 2.4 Resume Analysis & ATS Scoring (`AIOrchestrator.js`, `ExplainabilityEngine.js`, `candidateRoutes.js`)
- **ATS Weights**: Preserves 20% Completeness / 20% Keywords / 20% Skills / 15% Experience / 15% Impact / 10% Readability.
- **Critical Defects Identified**:
  1. **Word-Boundary Bug**: `lower.includes(skill)` and `lower.includes(kw)` generate false positives (`"go"` in `"google"`, `"git"` in `"digital"`, `"rust"` in `"robust"`, `"java"` in `"javascript"`).
  2. **Skill Depth Confusion**: Mentioning `"Python"` once in a footer skill list receives identical skill credit to implementing a backend service in Experience/Projects.
  3. **No Resume Document Classifier**: Non-resume documents (e.g., prose essays or random config files >40 chars) are scored with a clamped floor of `35` without flagging non-resume structure or missing work history.
  4. **Missing Contradiction Detection**: Does not check timeline anomalies, role seniority vs years of dates, or skills claimed in summary vs zero project/experience usage.
  5. **Fabricated Rewrite Metrics**: Fallback rewrites hardcode `"34% efficiency"`, `"99.9% reliability"`, `"40% cycle turnaround"`, `"25% project velocity"`.

### 2.5 Two-Sided Job Matching (`ExplainabilityEngine.js`, `candidateRoutes.js`, `AIJobMatching.jsx`)
- **Dimension Weight Structure**: 35% Required Skills / 25% Relevant Experience / 20% Project Relevance / 10% Education / 10% Certifications.
- **Critical Defects Identified**:
  1. **Hardcoded Sub-scores**: `educationScore = 92` (always), `projectScore = candidateSkills.length >= 6 ? 90 : 80`, `certScore = matchingSkills.length >= 3 ? 88 : 75`.
  2. **Broken Skill Equivalence**: Uses `cs.includes(req) || req.includes(cs)` instead of `db.skills` taxonomy aliases (`js` $\leftrightarrow$ `JavaScript`) and `db.skillRelations` directed weights; treats `"Java"` as matching `"JavaScript"`.
  3. **Missing Per-Requirement Evidence**: Output lacks requirement-level mapping (`requirement`, `candidateEvidence`, `matchLevel`, `explanation`, `missingEvidence`, `confidence`).
  4. **Frontend Presets Mask Real Matching**: `AIJobMatching.jsx` initializes with hardcoded `PRESET_REQUISITIONS` (`eduEarned: 9.2`, `certEarned: 8.8`) instead of computing real candidate matches.

### 2.6 Resume Rewriting (`AIOrchestrator.js`, `EvaluationEngine.js`)
- `enhanceResume` fallback replaces user bullets cleanly structurally but **fabricates unverified percentages** (`32%`, `45%`) even though rule #1 explicitly states not to invent statistics.
- When rewriting fails or runs in heuristic mode, it replaces bullet content completely with generic microservices/Docker boilerplate rather than preserving the factual core of the user's original sentence and flagging missing `[Y]` metrics as `[insert verified metric]`.

### 2.7 Interview Intelligence (`AIOrchestrator.js`, `interviewIntelligence.js`, `sharedRoutes.js`)
- `generateCandidateInterviewPrep`: Receives neither the candidate's `resumeText`, `skills`, nor `projects` from `candidateRoutes.js`, falling back to 3 coarse if/else domain templates (`frontend`, `sre/devops`, `backend/ai`).
- `evaluateInterviewAnswer`: Fallback hardcodes `situation = 80`, `task = 80` regardless of whether Situation or Task actually exist in the answer! And `modelAnswerRefinement` appends fabricated `"99.95% reliability and 30% deployment overhead"` metrics.
- `generateHirerInterviewKit`: Purely static template; ignores job competencies and candidate weaknesses/gaps.
- `sharedRoutes.js` (`POST /assessments/:id/submit`): Uses `Math.random()` for scoring instead of grading answers.

### 2.8 Career Recommendations & Skill Gaps (`skillGapAnalyzer.js`, `roadmapGenerator.js`)
- `skillGapAnalyzer.js` uses `db.skills` and `db.skillRelations` (good start!), but still has naive `.includes()` matching, hardcoded `"6 years"` / static project suggestions for only 4 domains, and lacks explicit explanations tying *what candidate already knows* + *why gap matters* + *expected learning outcomes*.
- `generateCareerRoadmap` is 100% static template text with zero Gemini integration and zero adaptation to `currentSkills` or `candidateProjects`.

### 2.9 Quality Control, Validation, Feedback & Benchmarks
- **Quality Control**: `ResponseValidator.js` relies on Zod defaults that mask incomplete LLM output; no post-generation `QualityEvaluator` checks evidence coverage, specificity, contradiction freedom, or hallucination checks across all pipelines.
- **Feedback & Continuous Improvement**: No mechanism for users to flag AI outputs (`helpful`, `not_helpful`, `incorrect`, `irrelevant`, `missing_information`, `too_generic`), and `UsageTracker` lacks validation failure rates, quality scores, or hallucination reports.
- **Benchmarking**: Existing `aiOrchestrator.test.js` runs only 1 happy-path sample with loose assertions (`atsResult.overallATSScore >= 80`) and zero consistency/precision/recall/injection/hallucination measurements.

---

## 3. Prioritized Remediation Plan

| Phase | Target Area | Key Architectural Improvements |
|---|---|---|
| **Phase 1 (Done)** | Codebase Audit | Complete audit documented in `AI_QUALITY_AUDIT.md`. |
| **Phase 2** | Core Architecture & Context | Upgrade `ModelRouter`, `GeminiProvider` (native `responseSchema`, deduplication, `usageMetadata`), `TokenManager`, `ContextBuilder` (strict tenant isolation + full DB graph retrieval), `RetrievalEngine` (skills/alias/relations taxonomy), and unified pipeline documentation (`AI_ARCHITECTURE.md`). |
| **Phase 3** | Prompts & Anti-Hallucination | Rebuild centralized `PromptManager` v3.0.0 with all specialized prompts, embedded schemas, XML breakout sanitization, and `EvidenceVerificationEngine` (claim classification + contradiction detection + non-resume detection + zero fabricated fallback metrics). |
| **Phase 4** | Core Intelligence Upgrades | Upgrade `ExplainabilityEngine` (word-boundary NLP, skill evidence depth vs mention, real education/project/cert matching, per-requirement evidence), `AIOrchestrator` (factual-preserving XYZ rewriter, resume/job-aware interview prep & STAR scoring, personalized career roadmap, context-grounded conversational assistants, real assessment grading). |
| **Phase 5** | Quality Control & Feedback | Add `ResponseQualityEvaluator` (deterministic multi-criteria scoring + single bounded correction), `FeedbackEngine` + `/api/v1/shared/ai/feedback` endpoint + `UsageTracker` quality/validation metrics + subtle non-intrusive feedback UI controls. |
| **Phase 6** | Benchmark & Verification | Build synthetic evaluation dataset & benchmark runner (`backend/tests/aiQualityBenchmark.js`), `AI_BENCHMARK_REPORT.md`, `PROMPT_ENGINEERING_GUIDE.md`, `AI_EVALUATION_FRAMEWORK.md`, update tests, and run full test + frontend build verification. |
