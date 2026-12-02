# RESUMEIQ / TalentOrbit – Technical Data Privacy & Governance Policy

This document specifies how personal data, candidate resumes, recruiter decisions, and AI telemetry are handled, minimized, protected, and deleted in technical code paths.

---

## 1. Sensitive Data Inventory & Classification

| Data Category | Classification | Storage Location (`db.json`) | Protection Controls |
| :--- | :--- | :--- | :--- |
| Passwords & Reset Tokens | **Restricted Credential** | `users[].passwordHash`, `users[].resetTokenHash` | `bcryptjs` hash (cost 10–12); SHA-256 reset hash only; stripped by `sanitizeUser()` |
| Session Refresh Tokens | **Restricted Credential** | `refreshTokens[].tokenHash` | Stored exclusively as SHA-256 hash + family ID; never serialized to client JSON; transmitted via `HttpOnly` cookie |
| Candidate Profiles & Resumes | **PII / Confidential** | `users[].profile`, `resumeAnalyses[]`, `resumeBuilderDrafts[]` | Owner-scoped REST routes; AI consent check (`privacySettings.allowAiProcessing`); visibility controls |
| Applications & Evaluations | **Confidential HR Data** | `applications[]`, `interviews[]`, `assessmentResults[]` | Company-tenant isolated (`assertCompanyAccess`); interviewer-assignment enforcement (`assertInterviewerOrCompanyAccess`) |
| Security & AI Audit Logs | **Internal Telemetry** | `securityLogs[]`, `aiLogs[]`, `auditLogs[]` | Sensitive keys & tokens auto-redacted by `securityLogger.js`; emails masked (`ca***@domain`); access gated by role |

---

## 2. Candidate Privacy Controls & Data Rights

Implemented in `backend/services/db.js` and exposed via `/api/v1/candidate/privacy*`:

1. **Visibility & Processing Preferences (`GET/PUT /api/v1/candidate/privacy`)**:
   - `resumeVisibility`: `"private" | "applied_only" | "recruiters"` (defaults to `"applied_only"` on account creation).
   - `allowAiProcessing`: boolean (defaults to `true`). Setting `false` enforces a server-side `403` guard on all candidate AI features (`/resume/analyze`, `/resume/enhance`, `/skill-gap`, `/career-roadmap`, `/interview/prepare`, `/interview/evaluate-answer`, `/orbit-ai/chat`, `/api/v1/review`).
   - `profileSearchable`: boolean (defaults to `false`).

2. **Right of Access / Portable Export (`GET /api/v1/candidate/privacy/export`)**:
   - Aggregates sanitized user profile (`sanitizeUser`), privacy settings, verified skills, projects, education, certifications, resume analyses, resume drafts, applications, saved jobs, interviews, assessment results, and notifications into downloadable JSON.
   - Excludes internal security tokens (`passwordHash`, `resetTokenHash`, `lockUntil`, `refreshTokens`).
   - Emits `CANDIDATE_DATA_EXPORTED` audit log entry.

3. **Targeted Resume Erasure (`DELETE /api/v1/candidate/resume`)**:
   - Deletes stored `profile.resumeText`, `profile.parsedResume`, resets `atsScore` to `0`, and purges all records owned by the user from `resumeAnalyses`, `resumeBuilderDrafts`, `candidateSkills`, and `matchAnalyses`.
   - Emits `CANDIDATE_RESUME_DATA_DELETED` security log entry.

4. **Account Deletion Workflow (`DELETE /api/v1/candidate/account`)**:
   - Requires explicit `{ confirm: true }`.
   - Calls `db.revokeAllUserSessions(candidateId)` (bumps `tokenVersion` and revokes refresh tokens) and clears browser cookies.
   - Deletes user account, drafts, analyses, skills, projects, education, certifications, saved jobs, notifications, match analyses, recommendations, and assessment results.
   - Pseudonymizes historical `applications` entries (`candidateName: "Deleted Candidate"`, `candidateEmail: "[REDACTED]"`, `anonymized: true`) to preserve multi-tenant recruitment integrity without retaining candidate PII.

---

## 3. Data Minimization & Log Redaction Rules

- **No Raw Secrets in Logs**: `backend/services/securityLogger.js` strips keys matching password, token, resetTokenHash, authorization, cookie, apiKey, secret, ssn, phone, rawText, and resumeText before persisting or logging.
- **Email Masking**: Security events transform email addresses with `maskEmail()` (e.g., `ca***@resumeiq.ai`).
- **Automated Retention Cleanup**:
  - `db.cleanupExpiredRecords()` runs on server startup and purges expired `refreshTokens` and expired `resetTokenHash` entries.
  - Database backups (`backend/data/backups/`) are written with owner-only permissions (`0o600`) and capped at the 10 most recent snapshots.

---

## 4. AI Processing Ethics & Advisory Boundary

- All AI outputs remain **advisory human-decision support**. Final shortlisting, interview outcomes, and hiring offers remain under human control (`requirePermission` + human review fields).
- Resume inputs and job descriptions submitted to Gemini are enclosed in `<untrusted_*>` delimiters (`PromptManager.js`) and checked against deterministic rubrics (`ExplainabilityEngine.js`) to mitigate hallucination and prompt-injection manipulation.
- **Current Architectural Limitation**: Persistence currently uses an atomic file-backed JSON store (`backend/data/db.json`) suitable for local/prototype deployment; production multi-node deployment should migrate to encrypted PostgreSQL/Firestore with KMS envelope encryption (see `PRODUCTION_SECURITY_CHECKLIST.md`).
