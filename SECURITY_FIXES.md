# RESUMEIQ / TalentOrbit – Security Fixes & Remediation Log

This document records every vulnerability identified in `SECURITY_AUDIT_REPORT.md` (`SEC-01` through `SEC-18`) alongside the exact code changes implemented and verified against `securitySuite.test.js` (`16/16` passed).

---

## Summary Table

| ID | Severity | Status | Primary Modified Files | Verification |
| :--- | :--- | :--- | :--- | :--- |
| `SEC-01` | Critical | **Fixed & Verified** | `backend/routes/authRoutes.js` | Test `2.1`, `2.2` |
| `SEC-02` | Critical | **Fixed & Verified** | `backend/routes/authRoutes.js`, `frontend/src/context/AuthContext.jsx` | Test `2.3` |
| `SEC-03` | Critical | **Fixed & Verified** | `backend/routes/hirerRoutes.js`, `backend/middleware/authMiddleware.js`, `backend/routes/authRoutes.js` | Test `7.2` |
| `SEC-04` | Critical | **Fixed & Verified** | `backend/config/jwt.js` | Test `2.2`, `4.2` |
| `SEC-05` | High | **Fixed & Verified** | `backend/routes/candidateRoutes.js`, `backend/routes/sharedRoutes.js`, `backend/middleware/authMiddleware.js` | Test `6.1`, `7.1` |
| `SEC-06` | High | **Fixed & Verified** | `backend/routes/authRoutes.js`, `backend/services/db.js`, `backend/config/jwt.js`, `frontend/src/components/auth/ForgotPassword.jsx` | Test `4.1` |
| `SEC-07` | High | **Fixed & Verified** | `backend/middleware/uploadSecurity.js`, `backend/routes/candidateRoutes.js`, `backend/server.js` | Test `9.1` |
| `SEC-08` | High | **Fixed & Verified** | `frontend/src/components/common/OrbitAIChat.jsx`, `frontend/src/components/candidate/AIJobMatching.jsx` | Build + Inspection |
| `SEC-09` | High | **Fixed & Verified** | `backend/config/jwt.js`, `backend/services/authSessionService.js`, `backend/routes/authRoutes.js`, `backend/middleware/authMiddleware.js`, `frontend/src/context/AuthContext.jsx`, `InterviewIntelligence.jsx`, `HiringAnalytics.jsx`, `HirerSettings.jsx` | Test `2.2`, `4.2`, `5.1` |
| `SEC-10` | High | **Fixed & Verified** | `backend/routes/candidateRoutes.js`, `backend/routes/hirerRoutes.js`, `backend/routes/sharedRoutes.js`, `backend/middleware/validationMiddleware.js` | Test `8.1` |
| `SEC-11` | High | **Fixed & Verified** | `backend/server.js` | Test `1.1`, `11.1` |
| `SEC-12` | High | **Fixed & Verified** | `backend/package.json`, `backend/package-lock.json` (`npm audit fix`) | `npm audit` -> `0 critical, 0 high` |
| `SEC-13` | Medium | **Partially Addressed (Action Required)** | `.gitignore`, `backend/.env.example` | Tracked files noted in Checklist for repo owner Git history decision |
| `SEC-14` | Medium | **Fixed & Verified** | `backend/routes/sharedRoutes.js`, `backend/routes/authRoutes.js` | Code + Route Authz |
| `SEC-15` | Medium | **Fixed & Verified** | `backend/services/emailService.js` | HTML escaping + header newline strip |
| `SEC-16` | Medium | **Fixed & Verified** | `backend/server.js`, `backend/routes/hirerRoutes.js`, `backend/routes/candidateRoutes.js` | Test `11.1` |
| `SEC-17` | Low | **Fixed & Verified** | `backend/routes/authRoutes.js` | `cleanupTransientAuthMaps()` bounded to `500` entries |
| `SEC-18` | Low | **Fixed & Verified** | `backend/routes/candidateRoutes.js` | Removed client trust for `atsScore`; fixed server computation |

---

## Detailed Engineering Changes

### 1. Authentication & Session Lifecycle (`SEC-01`, `SEC-02`, `SEC-04`, `SEC-06`, `SEC-09`)
- **Removed hardcoded password bypass**: Deleted `|| (password === "TalentOrbit@2026" && ...)` in `backend/routes/authRoutes.js`. All password logins now compare strictly against `user.passwordHash` via `bcryptjs.compare`.
- **Removed forged OAuth fallback**: Stripped `demo-google-token`, `simulated_google_token`, and `req.body.demoPayload` bypass logic from `/api/auth/google` and `/api/auth/connect-gmail`. Requires verified `google-auth-library` `verifyIdToken` (with `GOOGLE_CLIENT_ID`) or Google `userinfo` verification (`email_verified === true`).
- **Removed static JWT secret fallback**: Updated `backend/config/jwt.js` to fail closed in `NODE_ENV=production` if `JWT_SECRET` is missing or shorter than 32 characters, and generate a CSPRNG ephemeral per-process secret in non-production when `.env` is absent. Added `HS256` algorithm pinning, `iss` (`talentorbit-api`), `aud` (`talentorbit-client`), `jti`, and `tokenVersion`.
- **Short-lived Access + Rotating Refresh Tokens**:
  - Access JWT TTL reduced from `7d` to `15m`.
  - `backend/services/authSessionService.js` issues `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies (`to_access_token`, `to_refresh_token`) plus double-submit CSRF cookie (`to_csrf_token`).
  - `POST /api/v1/auth/refresh` rotates refresh tokens stored as SHA-256 hashes in `database.refreshTokens`; replay of an already-rotated token triggers `REFRESH_TOKEN_REUSE_DETECTED` and revokes the entire session family and `tokenVersion`.
- **Hardened Password Reset & Change**:
  - Fixed `randomBytes` reference in `/forgot-password`, stored SHA-256 `resetTokenHash` with 1-hour expiry, removed `demoResetToken` / `demoResetUrl` from API responses and `ForgotPassword.jsx`, and revoked all active sessions on `/reset-password` and `/change-password`.
- **Removed Browser `localStorage` Token Persistence**:
  - Updated `frontend/src/context/AuthContext.jsx` to hold short-lived `token` exclusively in React memory state, restore sessions on reload via `POST /api/auth/refresh` (`credentials: "include"`), purge legacy `talentorbit_token`/`resumeiq_token` keys, and updated `InterviewIntelligence.jsx`, `HiringAnalytics.jsx`, and `HirerSettings.jsx` to read `token` via `useAuth()`.

### 2. RBAC, BOLA / IDOR & Multi-Tenant Isolation (`SEC-03`, `SEC-05`)
- **Company-Scoped Tenant Isolation**: Updated `backend/middleware/authMiddleware.js` and `backend/routes/hirerRoutes.js` (`getTenantJobs`, `getTenantApplications`, `getTenantInterviews`, `assertCompanyAccess`, `assertInterviewerOrCompanyAccess`, `requirePermission`) so hirers, recruiters, and interviewers can only view or modify jobs, applications, screenings, analytics, AI logs, and interviews belonging to their assigned `companyId` (and newly registered hirers receive an isolated created company instead of silently inheriting `comp-1`).
- **Interviewer Assignment Enforcement**: Assigned interviewer checks gate `GET /interviews` visibility and `POST /interviews/:id/scorecard` writes; interviewers are blocked from `PUT /hirer/company`.
- **Cross-User Ownership Enforcement**:
  - `DELETE /api/v1/candidate/resume/drafts/:id` and `POST /api/v1/candidate/resume/drafts` now enforce `assertCandidateOwnership`.
  - `PATCH /api/v1/shared/notifications/:id/read` and `PATCH /api/v1/shared/recommendations/:id/read` verify record `userId === req.user.id`.
  - `GET /api/v1/shared/audit-logs`, `GET /api/v1/shared/database/stats`, and `GET /api/v1/shared/ai/feedback/analytics` now require `hirer`, `hirer_admin`, or `admin` role (`audit-logs` further scoped by company).

### 3. Input Validation, Mass Assignment & Error Safety (`SEC-10`, `SEC-14`, `SEC-16`)
- Created `backend/middleware/validationMiddleware.js` with recursive prototype-pollution (`__proto__`, `constructor`, `prototype`) and `$`-operator stripping (`sanitizeRequestMiddleware`), Zod schemas (`schemas.*`), `pickAllowedFields`, `validateSafeIdParam`, bounded `parsePagination`, and sanitized `sendSafeError`.
- Removed `atsScore` acceptance from `PUT /api/v1/candidate/profile`, allowlisted fields on `PUT /hirer/company`, `PUT /hirer/jobs/:id`, and `PUT /shared/settings`, and locked `/shared/gmail/test-email` to the authenticated user's own email on file.

### 4. Secure File Uploads & Document Extraction (`SEC-07`)
- Created `backend/middleware/uploadSecurity.js` enforcing `5MB` max payload size, strict `.pdf`/`.docx`/`.doc`/`.txt` extension and MIME allowlists, magic-byte inspection (`%PDF-`, ZIP `PK\x03\x04`, OLE2 `D0 CF 11 E0`, binary null rejection for `.txt`, and explicit rejection of `<html`/`<script`/`<svg`/PE `MZ`/ELF binaries), safe basename normalization, opaque `doc_*` reference IDs, `10s` extraction timeout, and `100,000`-char text limit.
- Protected `/api/v1/review` in `backend/server.js` with mandatory `authenticate`, `aiUserLimiter`, and `handleSecureResumeUpload`.

### 5. XSS, Email Injection, HTTP Security Headers & Dependencies (`SEC-08`, `SEC-11`, `SEC-12`, `SEC-15`)
- Added `escapeHtmlEntity` before markdown substitution in `frontend/src/components/common/OrbitAIChat.jsx` and replaced `dangerouslySetInnerHTML` HTML strings (`formulaHtml`, `domainDescHtml`) with native JSX in `frontend/src/components/candidate/AIJobMatching.jsx`.
- Escaped HTML variables and stripped CR/LF email header newlines in `backend/services/emailService.js`.
- Added `helmet` (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, production `HSTS`), disabled `x-powered-by`, added `cookie-parser`, explicit `CORS` allowlist, request timeout (`35s`), global rate limiter, per-user AI rate limiter, and restricted `/api/ai/health` to authenticated non-candidate roles.
- Installed `helmet` + `cookie-parser` and executed `npm --prefix backend audit fix`, eliminating 100% of Critical (`proxy-addr`) and High (`multer`, `body-parser`, `@xmldom/xmldom`) vulnerabilities in `backend/` (leaving 2 moderate `qs` advisories pinned under Express 4.x).
