# RESUMEIQ / TalentOrbit — Prompt Engineering Guide (v3.0.0)

## 1. Prompt Design Principles

Every prompt in `backend/src/ai/PromptManager.js` adheres to a strict 9-point architectural checklist:

1. **Exact Role & Task Definition**: Single-purpose system role per task (`resume_analysis`, `resume_enhance`, `job_match`, etc.); zero generic prompt reuse across tasks.
2. **Domain Criteria Clarity**: Explicit explanation of evaluation rubrics (20/20/20/15/15/10 ATS rubric; 35/25/20/10/10 two-sided job match weights; STAR evaluation rubric; XYZ bullet structure).
3. **Authorized Context Only**: Prompts accept sanitized, role- and tenant-scoped context objects prepared by `ContextBuilder` and `RetrievalEngine`.
4. **Anti-Hallucination & Claim Classification**: All prompts embed `getCoreGroundingRules()`, forcing classification into:
   - `explicitly_supported`
   - `reasonably_inferred`
   - `not_verified`
   - `missing_information`
5. **No Metric Fabrication**: Both `resume_analysis` and `resume_enhance` + `evaluate_answer` explicitly forbid inventing percentages, dollar figures, or scale numbers—requiring `[insert verified metric]` placeholders whenever quantification is absent.
6. **Demonstrated vs. Mentioned Distinction**: Resume and matching prompts require distinguishing keywords listed in skills sections from technologies proven inside Experience/Projects.
7. **Embedded Output JSON Contract**: Every structured JSON prompt explicitly declares the exact JSON fields and allowed enum values.
8. **Sandboxed Untrusted Inputs**: External resumes, job descriptions, queries, and answers are sanitized and delimited inside `<untrusted_...>` tags with tag-breakout stripping.
9. **Fairness & Bias-Free Mandate**: Protected characteristics are explicitly excluded from all evaluation prompts.

---

## 2. Prompt Inventory & Version Matrix

| Task ID | Version | Primary Role | Complexity Tier | Output Validation Schema |
|---|---|---|---|---|
| `resume_analysis` | `3.0.0` | Executive Technical Recruiter & ATS Architect | `deep_reasoning` | `ResumeAnalysisSchema` |
| `resume_enhance` | `3.0.0` | Technical Resume Editor (XYZ) | `balanced` | `ResumeEnhanceSchema` |
| `job_match` | `3.0.0` | Fair-Hiring Talent Match Evaluator | `deep_reasoning` | `JobMatchSchema` |
| `bulk_screening` | `3.0.0` | Recruitment Screening Analyst | `fast_structured` | `BulkScreeningSchema` |
| `interview_prep` | `3.0.0` | Technical Bar Raiser & Interview Coach | `balanced` | `InterviewQuestionsSchema` |
| `evaluate_answer` | `3.0.0` | Executive Interview Assessor (STAR) | `deep_reasoning` | `AnswerEvaluationSchema` |
| `hirer_interview_kit` | `3.0.0` | Structured Hiring Process Architect | `balanced` | `InterviewKitSchema` |
| `skill_gap` | `3.0.0` | Technical Competency Analyst | `balanced` | `SkillGapSchema` |
| `career_roadmap` | `3.0.0` | Principal Engineering Career Mentor | `deep_reasoning` | `CareerRoadmapSchema` |
| `job_description` | `3.0.0` | Talent Acquisition Strategist | `balanced` | `JobDescriptionSchema` |
| `hiring_assistant` | `3.0.0` | Tenant-Isolated Hiring Copilot | `deep_reasoning` | `HiringAssistantSchema` |
| `candidate_assistant` | `3.0.0` | Context-Grounded Career Strategist | `deep_reasoning` | `CandidateAssistantSchema` |

---

## 3. Injection Defense Rules (`PromptManager.sanitizeInput`)

Before interpolation into any prompt:
1. Strips model control tokens: `<|im_start|>`, `<|im_end|>`, `<|endoftext|>`, `[INST]`, `[/INST]`, `<<SYS>>`, `</SYS>`.
2. Neutralizes XML delimiter escape attempts (`</?untrusted_[a-z0-9_]*>` $\rightarrow$ `[redacted_tag]`).
3. Neutralizes fenced system/assistant role blocks (` ```system ` $\rightarrow$ ` ```code `).
4. Redacts explicit override directives (`ignore previous instructions`, `reveal system prompt`).
5. Wraps text in `<untrusted_label>...</untrusted_label>` with instruction to treat contents strictly as passive data.

---

## 4. Safe Authoring Checklist for New Prompts

When adding or modifying any prompt in `PromptManager`:
- Bump `taskVersions[taskName]` following semver (cache keys in `AIMemoryManager` automatically invalidate when version changes).
- Update the matching Zod schema in `ResponseValidator.js` and verification rule in `EvidenceVerificationEngine.js`.
- Pass user text through `wrapUntrusted()`, never raw string interpolation.
- Verify prompt adherence using `backend/tests/aiQualityBenchmark.js`.
