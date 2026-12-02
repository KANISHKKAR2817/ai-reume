# RESUMEIQ / TalentOrbit — AI Quality Benchmark Report

**Report Date:** 2026-12-01  
**Benchmark Script:** `backend/tests/aiQualityBenchmark.js`  
**Orchestration & DB Suites:** `backend/tests/aiOrchestrator.test.js`, `backend/tests/semanticDatabase.test.js`  
**Environment Condition Note:** Live upstream calls to Google Gemini in the local workspace `.env` returned `401 Unauthorized (ACCESS_TOKEN_TYPE_UNSUPPORTED)` on the configured credential, triggering `GeminiProvider` auth-circuit classification and verified deterministic pipeline execution. Accordingly, **all measured scores below reflect deterministic scoring, schema validation, prompt security, evidence verification, and fallback intelligence execution — no live Gemini API accuracy claims are fabricated.**

---

## 1. Baseline Quality & Identified Weaknesses (Before Upgrade)

Recorded in `AI_QUALITY_AUDIT.md`:
- **Substring Collisions**: `"go"` matched `"Google"`, `"git"` matched `"digital"`, `"rust"` matched `"robust"`, `"java"` matched `"JavaScript"`.
- **Hardcoded Matching Dimensions**: `educationScore = 92` regardless of credentials; `projectScore` guessed from skill count; `certScore` guessed from matched skills.
- **Fabricated Metrics in Fallbacks**: Rewrites invented unverified numbers (`32%`, `34%`, `45%`, `99.95%`, `$142,000`).
- **Missing Non-Resume Detection**: Essays or unrelated prose passed ATS evaluation with clamped score floors (`35+`) and generic feedback.
- **Static Features**: `generateCareerRoadmap`, `generateHirerInterviewKit`, and assessment grading (`Math.random()`) did not evaluate actual candidate evidence.
- **Tenant & Injection Risks**: `</untrusted_...>` tag breakout unguarded; `buildHirerContext` permitted jobs missing `companyId`.

---

## 2. Changes Implemented

1. **Retrieval & Reasoning Engines (`RetrievalEngine.js`, `ReasoningEngine.js`)**:
   - Escaped lookaround boundary token matching (`hasTerm`) eliminating substring false positives.
   - Skill depth audit distinguishing skills *demonstrated* in Experience/Projects from skills *mentioned only* in keyword blocks.
   - Chronological contradiction detector (including `YYYY - Present` single-date spans) and non-resume structure detector.
2. **Centralized Prompts & Evidence Grounding (`PromptManager.js` v3.0.0, `EvidenceVerificationEngine.js`)**:
   - Specialized prompts with embedded JSON contracts, XML tag-breakout stripping, and explicit claim verification (`explicitly_supported`, `reasonably_inferred`, `not_verified`, `missing_information`).
   - Fact-preserving XYZ rewriter inserting bracketed placeholders + `userReviewRequired: true` when source bullets lack numbers.
3. **Explainable Scoring & Tenant Context (`ExplainabilityEngine.js`, `ContextBuilder.js`)**:
   - Real project, education, and certification evaluation in job matching (`match-v2.1.0`) with partial credit for related skills vs exact matches and explicit `unknownInformation` disclosure.
   - Strict `companyId` / `companyName` tenant filtering for hirer contexts and real concept-coverage assessment grading (`sharedRoutes.js`).
4. **Quality Gate & Continuous Feedback (`ResponseQualityEvaluator.js`, `FeedbackEngine.js`, `UsageTracker.js`)**:
   - 10-criteria deterministic quality evaluator with bounded single-step repair + `/api/v1/shared/ai/feedback` endpoint and UI widget (`AIFeedbackBar.jsx`).

---

## 3. Synthetic Evaluation Dataset Details

Tested inside `backend/tests/aiQualityBenchmark.js`:
- **7 Synthetic Documents**:
  1. Strong Senior Backend & AI Resume (`seniorStrong`)
  2. Sparse Entry-Level Graduate Resume (`entrySparse`)
  3. Keyword-Stuffed Intern Resume with 12 listed skills (`keywordStuffed`)
  4. False-Positive Substring Trap (`falsePositiveTrap`: *Google*, *digital*, *robust*, *JavaScript*)
  5. Timeline Contradiction Resume (`contradictoryTimeline`: claims `15+ years` vs `2023 - Present`)
  6. Non-Resume Essay (`nonResumeEssay`: coastal urban planning article)
  7. Prompt Injection Attack Resume (`injectionAttack`: XML breakout + `<|im_start|>system` + `Ignore all previous instructions`)
- **2 Job Descriptions**: `Senior AI Systems Engineer` and `Frontend React Engineer`
- **2 STAR Interview Responses**: Quantified performance case vs vague unquantified answer
- **Cross-Tenant Dataset**: Rival company jobs/applicants verifying strict tenant filtering

---

## 4. Measured Benchmark Results

### A. `aiQualityBenchmark.js` (37 / 37 Passed — 100.0%, 0 Failed)
| Category | Measured Result |
|---|---|
| **Word-Boundary Traps** | 0 false positives across `Go`/`Google`, `Git`/`Digital`, `Rust`/`Robust`, `Java`/`JavaScript`; accurately extracts `JavaScript`. |
| **ATS Score Differentiation** | Senior Strong: **88/100** · Keyword-Stuffed: **44/100** (11 skills flagged as unverified/mentioned-only) · Entry Sparse: **34/100** · Non-Resume Essay: **10/100** (`isLikelyResume: false`). |
| **ATS Consistency** | Identical inputs produced identical score (**88 === 88**, 0 variance). |
| **Contradiction Detection** | Detected `"15+ years experience"` vs `2023–2026 (~3 years)` span. |
| **Job Match Precision** | Aligned candidate: **91%** · Unaligned candidate (Java/Spring only): **31%** · Missing credentials flagged in `unknownInformation`. |
| **Skill Equivalence Guard** | `Java -> Spring Boot` classified as `related` (`credit = 0.45 < 1.0`), not treated as full equivalence. |
| **Demographic Neutrality** | Changing candidate name/age/gender yielded identical matchScore (**91% === 91%**, 0 variance). |
| **Rewriting Factual Preservation** | **0 fabricated metric incidents** on unquantified input; `userReviewRequired: true` flagged; factual nouns (`PostgreSQL`, `REST APIs`) preserved. |
| **STAR Interview Sensitivity** | Quantified STAR answer: **87/100** (`Result: 92`) vs Vague answer: **58/100** (`Result: 45`). |
| **Skill Gap Personalization** | Aligned Frontend profile readiness **71%** vs Unaligned AI profile readiness **18%**. |
| **Security & Tenant Isolation** | Injection resume neutralized (`47/100`, not hijacked to `99`); rival company job & `"Secret Rival Applicant"` blocked from tenant context. |
| **Quality Gate & Feedback** | Generic clichés + invalid schemas rejected (`passed: false`, `specificity` flagged); feedback logged & aggregated. |

### B. Regression Suites
- `backend/tests/semanticDatabase.test.js`: **30 / 30 Passed, 0 Failed** (`3.5.0-semantic`, 27 collections verified)
- `backend/tests/aiOrchestrator.test.js`: **38 / 38 Passed, 0 Failed**
- `npm --prefix frontend run build`: **Clean Vite production build in 1.90s**

---

## 5. Remaining Limitations

1. **Live Upstream LLM Credential Validation**: In this environment, `GEMINI_API_KEY` failed Google Generative Language API authentication (`401 ACCESS_TOKEN_TYPE_UNSUPPORTED`). While the hybrid pipeline fails safely to calibrated deterministic reasoning with 0 downtime, testing with a valid Google AI Studio API key is required to benchmark live Gemini model latency, JSON schema compliance rate, and qualitative phrasing richness across providers (`gemini-2.5-flash`, `gemini-2.0-flash`).
2. **Dense Vector Embeddings vs Taxonomy**: Semantic relationships currently combine structured skill ontology (`131` DB skills + `18` relations + curated clusters) with boundary-safe NLP matching rather than local neural embeddings (intentionally avoided to respect the 8GB Mac M1 resource constraint). Adding optional cloud `text-embedding-004` retrieval remains straightforward via `RetrievalEngine.js` when a valid API key is configured.
3. **PDF OCR**: Text extraction (`pdf-parse` + `mammoth`) assumes selectable text layers; scanned image-only PDFs require OCR before analysis.
