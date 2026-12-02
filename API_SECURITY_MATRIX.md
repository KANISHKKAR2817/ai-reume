# RESUMEIQ / TalentOrbit – API Security Authorization Matrix

Every backend route under `backend/routes/` and `backend/server.js` enforces fail-closed authentication (`authenticate`), CSRF verification when authenticated via cookie on state-changing HTTP methods, input validation, and role/ownership boundaries as mapped below.

## 1. Public & Authentication Endpoints (`/api/auth/*`, `/api/v1/auth/*`)

| Method | Endpoint | Auth | Rate Limit | Validation & Ownership Rules |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Global API | Redacted status only (`ok`, `platform`, `status`, `timestamp`); no internal stack/model config |
| `POST` | `/api/v1/auth/register` (`/signup`) | Public | `loginLimiter` | Strong password complexity; email uniqueness (`409`); bcrypt cost 12; new hirers receive isolated companyId |
| `POST` | `/api/v1/auth/login` | Public | `loginLimiter` | Strict `bcrypt.compare`; 5-attempt / 15m lockout; sets `HttpOnly` access + rotating refresh + CSRF cookies |
| `POST` | `/api/v1/auth/google` | Public | `loginLimiter` | Verified Google ID token or Google userinfo (`email_verified === true`); demo tokens & `demoPayload` rejected (`401`) |
| `GET` | `/api/v1/auth/github` | Public | Global | Initiates GitHub OAuth with bounded `githubStates` map (`MAX=500`, 10m TTL) |
| `GET` | `/api/v1/auth/github/callback` | Public | Global | Verifies OAuth `state` one-time match & stores short-lived exchange code (`2m` TTL) |
| `POST` | `/api/v1/auth/github/exchange` | Public | `loginLimiter` | Consumes one-time exchange code; issues session cookies |
| `POST` | `/api/v1/auth/forgot-password` | Public | `loginLimiter` | Generates CSPRNG token, stores SHA-256 `resetTokenHash`; uniform enumeration-safe JSON (zero raw token returned) |
| `POST` | `/api/v1/auth/reset-password` | Public | `loginLimiter` | Validates strong password + non-expired SHA-256 hash; revokes all prior user sessions (`tokenVersion++`) |
| `POST` | `/api/v1/auth/refresh` | Cookie | `loginLimiter` | Verifies & rotates `to_refresh_token`; detects replay reuse & revokes entire token family |
| `POST` | `/api/v1/auth/change-password` | Bearer / Cookie + CSRF | Global | Verifies `currentPassword`; updates hash; revokes old sessions & issues rotated session |
| `POST` | `/api/v1/auth/verify-email` | Bearer / Cookie + CSRF | Global | Marks authenticated user's email verified |
| `POST` | `/api/v1/auth/connect-gmail` | Bearer / Cookie + CSRF | Global | Links verified Google token email or own authenticated primary email only |
| `GET` | `/api/v1/auth/me` | Bearer / Cookie | Global | Returns `db.sanitizeUser(req.user)` after `tokenVersion` & `status` check |
| `POST` | `/api/v1/auth/logout` | Any | Global | Revokes presented refresh token & clears `to_access_token`, `to_refresh_token`, `to_csrf_token` cookies |

---

## 2. Candidate Portal Endpoints (`/api/v1/candidate/*`)
**Base Gate**: `authenticate` + `requireRole("candidate")`

| Method | Endpoint | AI Opt-Out Check | Rate Limit | Ownership & Validation Rules |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/dashboard`, `/profile`, `/profile/skills`, `/profile/projects`, `/profile/credentials` | No | Global | Strictly scoped to `req.user.id` |
| `PUT` | `/profile`, `/profile/skills`, `/profile/projects` | No | Global | `pickAllowedFields` whitelist; `atsScore`, `role`, `id` stripped |
| `GET` | `/resume/analysis/latest` | No | Global | Returns latest analysis owned by `req.user.id` |
| `POST` | `/resume/analyze` | **Yes (`403` if off)** | `aiUserLimiter` | `handleSecureResumeUpload` (5MB, ext/MIME + magic bytes) + 10s parser timeout + `PromptManager` boundary sanitization |
| `POST` | `/resume/enhance` | **Yes (`403` if off)** | `aiUserLimiter` | Owner context; factual grounding via `PromptManager` |
| `GET` | `/resume/drafts` | No | Global | Lists drafts where `candidateId === req.user.id` |
| `POST` | `/resume/drafts` | No | Global | `pickAllowedFields`; verifies `existing.candidateId === req.user.id` on updates |
| `DELETE` | `/resume/drafts/:id` | No | Global | `validateSafeIdParam`; verifies `assertCandidateOwnership` (`403` on cross-user) |
| `GET` | `/jobs`, `/jobs/:id`, `/jobs/saved/all` | No | Global | Published job read access |
| `POST/DELETE` | `/jobs/:id/save`, `/jobs/:id/apply` | No | Global | Duplicate-safe scoped to `req.user.id` |
| `GET` | `/applications` | No | Global | Filtered to `candidateId === req.user.id` |
| `POST` | `/applications/:id/withdraw` | No | Global | Ownership check `app.candidateId === req.user.id` |
| `GET` | `/match/:jobId` | No | Global | Match evaluation for `req.user.id` |
| `POST` | `/skill-gap`, `/career-roadmap`, `/interview/prepare`, `/interview/evaluate-answer` | **Yes (`403` if off)** | `aiUserLimiter` (chat) | Scoped to `req.user.id`; input length capped |
| `POST` | `/orbit-ai/chat` (`/assistant/chat`) | **Yes (`403` if off)** | `aiUserLimiter` | Query capped to 4000 chars; history slice capped to 16 turns |
| `GET/PUT` | `/privacy` | No | Global | `schemas.privacyUpdate` (`resumeVisibility`, `allowAiProcessing`, `profileSearchable`) |
| `GET` | `/privacy/export` | No | Global | Portable candidate data bundle (`sanitizeUser` excludes password/reset hashes) |
| `DELETE` | `/resume` | No | Global | Purges stored resume text, analyses, drafts & extracted skills for `req.user.id` |
| `DELETE` | `/account` | No | Global | Requires `confirm: true`; purges account/personal collections, anonymizes applications, revokes sessions & cookies |

---

## 3. Hirer / Recruiter / Interviewer / Admin Endpoints (`/api/v1/hirer/*`)
**Base Gate**: `authenticate` + `requireRole("hirer", "hirer_admin", "recruiter", "interviewer", "admin")`

| Method | Endpoint | Role / Permission Gate | Tenant / Ownership Enforcement |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard`, `/analytics`, `/activities` | Hirer roles | Aggregated exclusively over `getTenantJobs(req)`, `getTenantApplications(req)`, `getTenantInterviews(req)` |
| `GET` | `/company` | Hirer roles | Scoped to `getCompanyScopeId(req.user)` |
| `PUT` | `/company` | `requireRole("hirer", "hirer_admin", "admin")` | Scoped companyId + `pickAllowedFields` (blocks `verified`, `id` tampering) |
| `GET` | `/jobs` | Hirer roles | Filtered to user's `companyId` (`admin` sees all) |
| `GET` | `/jobs/:id` | Hirer roles + `validateSafeIdParam` | `assertCompanyAccess` against `job.companyId` (`403` cross-company) |
| `POST` | `/jobs`, `/jobs/generate-description` | `requirePermission("manage_jobs")` | Stamps `companyId = getCompanyScopeId(req.user)`; `pickAllowedFields` |
| `PUT/DELETE/POST` | `/jobs/:id`, `/jobs/:id/status` | `requirePermission("manage_jobs")` | `assertCompanyAccess` (`403` cross-company) + `pickAllowedFields` |
| `GET` | `/jobs/:id/applications`, `/applications/all`, `/pipeline` | `requirePermission("review_candidates")` | `assertCompanyAccess` / `getTenantApplications(req)` (`403` cross-company) + audit security log |
| `POST` | `/applications/:id/status` | `requirePermission("review_candidates")` | Allowlisted statuses; `assertCompanyAccess` on parent job (`403` cross-company) |
| `POST` | `/screening/:jobId`, `/applications/compare` | `requirePermission("review_candidates")` + `aiUserLimiter` | `assertCompanyAccess` / `retrievalEngine.retrieveHirerTenantEvidence(req.user)` |
| `GET` | `/interviews` | Hirer roles | Filtered to same company; `interviewer` sees only assigned interviews |
| `POST` | `/interviews`, `/interviews/generate-kit` | `requirePermission("schedule_interviews")` | Verifies referenced `jobId` belongs to hirer's company |
| `POST` | `/interviews/:id/scorecard` | Hirer roles | `assertInterviewerOrCompanyAccess(req, interview, true)` (`403` for unassigned interviewers or other companies) |
| `GET/POST` | `/jobs/:id/competencies`, `/jobs/:id/interview-questions` | `manage_jobs` on POST | `assertCompanyAccess` on parent job (`403` cross-company) |
| `POST` | `/assistant/chat` (`/orbit-ai/chat`) | Hirer roles + `aiUserLimiter` | Company-isolated retrieval via `retrieveHirerTenantEvidence` |
| `GET` | `/ai/health` (and `/api/v1/ai/health`) | Hirer/Admin (`hirer`, `hirer_admin`, `admin` on root alias) | Never exposed unauthenticated or to candidates |
| `GET` | `/ai/logs`, `/security-logs` | `requireRole("hirer", "hirer_admin", "admin")` | Scoped to caller's `companyId` (`admin` unrestricted) |
| `POST` | `/admin/backup` | `requireRole("hirer_admin", "admin")` | Creates mode `0o600` backup snapshot in `backend/data/backups` |

---

## 4. Shared & Review Endpoints (`/api/v1/shared/*`, `/api/v1/review`)
**Base Gate**: `authenticate`

| Method | Endpoint | Role Gate | Ownership / Safety Rule |
| :--- | :--- | :--- | :--- |
| `GET/POST` | `/shared/notifications`, `/shared/notifications/read-all` | Authenticated | Scoped to `req.user.id` |
| `PATCH` | `/shared/notifications/:id/read` | Authenticated | `assertCandidateOwnership(req, notif.userId)` (`403` cross-user) |
| `GET` | `/shared/audit-logs` | `requireRole("hirer", "hirer_admin", "admin")` | Candidates denied (`403`); scoped by company/actor |
| `GET/PUT` | `/shared/settings` | Authenticated | User's own settings; `pickAllowedFields` on PUT |
| `GET/POST` | `/shared/gmail/status`, `/test-email`, `/disconnect` | Authenticated | `/test-email` restricted solely to authenticated user's own email on file |
| `GET` | `/shared/skills`, `/shared/skills/:id`, `/assessments`, `/assessments/:id` | Authenticated | Bounded pagination (`limit <= 100`) |
| `POST` | `/shared/assessments/:id/submit` | Authenticated | Graded deterministically and recorded for `req.user.id` |
| `GET/PATCH` | `/shared/recommendations`, `/recommendations/:id/read` | Authenticated | Scoped to `req.user.id`; `PATCH` verifies ownership (`403` cross-user) |
| `POST` | `/shared/ai/feedback` | Authenticated | Validated rating & consent recorded for `req.user.id` |
| `GET` | `/shared/ai/feedback/analytics`, `/database/stats` | `requireRole("hirer", "hirer_admin", "admin")` | Denied to candidate role (`403`) |
| `POST` | `/api/v1/review` | Authenticated + `aiUserLimiter` | `handleSecureResumeUpload` + AI consent check + server ATS computation |
