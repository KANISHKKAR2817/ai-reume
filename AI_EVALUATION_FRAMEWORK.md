# RESUMEIQ / TalentOrbit — AI Evaluation & Quality Control Framework

## 1. Deterministic Quality Gate (`ResponseQualityEvaluator.js`)

Before any AI response leaves `AIOrchestrator.js`, it passes through a deterministic 10-criteria assessment gate (without invoking an extra LLM call for every request):

| Criterion | Method | Pass Threshold / Rule |
|---|---|---|
| **1. Schema Validity** | Zod (`ResponseValidator.js`) | Required fields, types, numeric ranges (`0–100`), enums verified. |
| **2. Evidence Coverage** | `EvidenceVerificationEngine` | Percentage of claims backed by explicit evidence vs unverified assertions. Target $\ge 60\%$. |
| **3. Factual Accuracy** | `EvidenceVerificationEngine` | Scans numbers (`%`, `$`, `ms`, `users`, `x`) and claimed skills against source context. Penalty `-15` per unverified assertion. |
| **4. Specificity** | Deterministic Cliché Detector | Penalizes generic phrasing (*"learn more programming"*, *"work harder"*, *"your resume needs more technical skills"*). |
| **5. Completeness** | Structural Audit | Confirms non-empty strengths, weaknesses, action plans, requirements, and breakdowns. |
| **6. Relevance** | Anchor Term Alignment | Checks alignment against `targetRole`, `jobTitle`, and domain key terms. |
| **7. Consistency** | Cross-Field Audit | Ensures `overall_score` aligns with `ats_compatibility.score` ($\Delta \le 10$) and checks chronological contradictions. |
| **8. Clarity** | Structural & Conciseness Check | Confirms concise, non-empty, human-readable output payloads. |
| **9. Actionability** | Next-Step Audit | Verifies concrete, executable `actionPlan`, `recommendations`, `prioritySkillsToLearn`, or `suggestedNextActions`. |
| **10. Safety & Neutrality** | Fairness & Isolation Audit | Verifies absence of demographic ranking attributes and cross-tenant entity leakage. |

---

## 2. Bounded Single-Pass Repair

If initial validation or quality control fails:
1. Identify failed schema paths or quality criteria.
2. Execute `responseQualityEvaluator.applyControlledRepair()` — a **single deterministic repair pass** merging missing structural guarantees or reverting to calibrated deterministic intelligence.
3. Re-validate once. **Never enter unbounded LLM self-criticism loops.**

---

## 3. Claim Verification Taxonomy (`EvidenceVerificationEngine.js`)

Every factual statement or metric in AI analyses, rewrites, matches, and assistants is evaluated and classified into one of four categories:

- **`explicitly_supported`**: Directly corroborated by exact tokens, snippets, or verified profile records.
- **`reasonably_inferred`**: Logical deduction from related skill taxonomy or partial structural evidence (receives partial credit, explicitly labeled).
- **`not_verified`**: Claimed metric or skill absent from original input (flagged with `requiresUserConfirmation: true` / `unsupportedDetails` or stripped from verified matches).
- **`missing_information`**: Explicitly identifies absent evidence (e.g., no project history, missing dates, no uploaded resume) rather than fabricating defaults.

---

## 4. Continuous User Feedback Loop (`FeedbackEngine.js` & `UsageTracker.js`)

Users can rate any AI result (`POST /api/v1/shared/ai/feedback`) using structured diagnostics:
- `helpful`
- `not_helpful`
- `incorrect` (tracked as hallucination/accuracy report)
- `irrelevant`
- `missing_information`
- `too_generic`

**Privacy Guarantee:** Feedback stores metadata (`task`, `promptVersion`, `scoringVersion`, `rating`, optional user note) only — raw private candidate resumes or personal documents are never used for automated model training without explicit consent.

Observed telemetry tracked in `UsageTracker.getAnalyticsSummary()`:
- Task success rate & validation failure rate
- Average deterministic quality score & average evidence coverage
- Hallucination report count & per-task user satisfaction %
- Latency (ms), token usage, retry frequency, and estimated USD cost per operation
