# RESUMEIQ / TalentOrbit — Comprehensive Security Audit Report (Phase 1)

**Audit Date:** 2026-12-01  
**Standards Referenced:** OWASP Top 10 (2021) · OWASP API Security Top 10 (2023) · CWE Top 25  
**Environment Scope:** Local workspace (`backend/`, `frontend/`, dependencies, repository config)

---

## 1. Executive Summary

An exhaustive source code, dependency, configuration, and repository audit of RESUMEIQ / TalentOrbit identified **18 verified security findings**: **4 Critical**, **8 High**, **4 Medium**, and **2 Low** severity issues spanning Authentication & Session Security, Broken Object-Level Authorization (IDOR/BOLA), Mass Assignment, XSS, File Upload Parsing, Privacy Controls, Secrets Hygiene, and Vulnerable Dependencies.

---

## 2. Prioritized Vulnerability Findings

### SEC-01 — Universal Backdoor Password Bypass on `@resumeiq.ai` / `@talentorbit.ai` Substrings
- **Severity:** **CRITICAL** (OWASP A07: Identification & Authentication Failures)
- **Affected File:** `backend/routes/authRoutes.js` (line 160)
- **Technical Explanation:** `POST /api/auth/login` evaluates `(await bcrypt.compare(password, user.passwordHash)) || (password === "TalentOrbit@2026" && (user.email.includes("resumeiq.ai") || user.email.includes("talentorbit.ai")))`.
- **Potential Impact:** Any account whose email substring matches `"resumeiq.ai"` or `"talentorbit.ai"` (including attacker-registered emails like `foo@resumeiq.ai.evil.com` or seeded enterprise accounts) can be accessed using a hardcoded password without matching the stored bcrypt hash.
- **Safe Local Reproduction:** Send `POST /api/auth/login` with `{ email: "recruiter@resumeiq.ai", password: "TalentOrbit@2026" }` — login succeeds with `200 OK` despite a different bcrypt hash.
- **Recommended Remediation:** Remove the hardcoded bypass expression completely; enforce strict `bcrypt.compare()` exclusively.
- **Verification Status:** *Pending Phase 2 Implementation.*

---

### SEC-02 — Unverified Google OAuth `demoPayload` Authentication Bypass
- **Severity:** **CRITICAL** (OWASP A07: Identification & Authentication Failures)
- **Affected File:** `backend/routes/authRoutes.js` (`POST /api/auth/google` lines 408–455; `POST /api/auth/connect-gmail` lines 779–781)
- **Technical Explanation:** When `credential` starts with `"demo-google-token"` or `"simulated_google_token"`, OR even when `googleClient.verifyIdToken()` throws an error, the handler accepts `req.body.demoPayload` as the verified identity!
- **Potential Impact:** Complete account takeover of any candidate or hirer account knowing only their email address and role, bypassing password and Google OAuth cryptographic verification.
- **Safe Local Reproduction:** Submit `POST /api/auth/google` with `{ credential: "demo-google-token", role: "hirer", demoPayload: { sub: "attacker", email: "recruiter@resumeiq.ai", email_verified: true } }` — server issues a valid signed hirer JWT.
- **Recommended Remediation:** Remove `demoPayload` and unverified `simulated_google_token` acceptance; require valid cryptographic Google ID token verification via `google-auth-library` with strict `audience` and `email_verified === true` validation.
- **Verification Status:** *Pending Phase 2 Implementation.*

---

### SEC-03 — Tracked `.env` Secrets & User Data in Git Repository
- **Severity:** **CRITICAL** (OWASP A05: Security Misconfiguration · CWE-798)
- **Affected Files:** `.gitignore`, `.env`, `backend/.env`, `frontend/.env`, `backend/data/db.json`
- **Technical Explanation:** `git ls-files` confirmed `.env`, `backend/.env`, `frontend/.env`, and `backend/data/db.json` are tracked in Git while `.gitignore` only excludes `node_modules`, `dist`, `.DS_Store`, and `*.log`. Furthermore, `backend/config/jwt.js` embeds a static fallback JWT secret (`"resumeiq_super_secret_jwt_key_..."`).
- **Potential Impact:** Any API key, JWT secret, SMTP password, or user record present in tracked files is exposed in version control history and builds.
- **Safe Local Reproduction:** Run `git ls-files | grep -E "\.env|db\.json"` — `.env`, `backend/.env`, `frontend/.env`, and `backend/data/db.json` appear in Git tracking. *(Secret values intentionally redacted.)*
- **Recommended Remediation:** Update `.gitignore` to ignore `.env*` (except `*.example`) and runtime data backups; enforce non-empty `JWT_SECRET` in production; recommend credential rotation and explicit owner approval before any Git history rewrite.
- **Verification Status:** *Pending Phase 10 Implementation.*

---

### SEC-04 — Broken Object-Level Authorization (IDOR / BOLA) Across Candidate, Hirer & Shared Endpoints
- **Severity:** **CRITICAL** (OWASP API1:2023 BOLA · OWASP A01: Broken Access Control)
- **Affected Files & Endpoints:**
  - `backend/routes/hirerRoutes.js`: `GET /dashboard`, `GET/PUT/DELETE /jobs/:id`, `POST /jobs/:id/status`, `GET /jobs/:id/applications`, `GET /applications/all`, `POST /applications/:id/status`, `POST /interviews`, `POST /interviews/:id/scorecard`, `GET/POST /jobs/:id/competencies`, `GET/POST /jobs/:id/interview-questions`, `GET /pipeline`, `GET /analytics`, `GET /ai/logs`.
  - `backend/routes/candidateRoutes.js`: `DELETE /resume/drafts/:id` (line 314).
  - `backend/routes/sharedRoutes.js`: `PATCH /notifications/:id/read`, `PATCH /recommendations/:id/read`, `GET /audit-logs`.
- **Technical Explanation:** Endpoints retrieve or mutate records by `:id` without verifying ownership (`draft.candidateId === req.user.id`, `job.companyId === req.user.companyId`, `notif.userId === req.user.id`). `GET /audit-logs` exposes global platform activity logs to any authenticated user (including candidates).
- **Potential Impact:** Candidate A can delete Candidate B's resume drafts or inspect platform-wide logs. Hirer B can view, modify, or delete Hirer A's jobs, applicants, resumes, and interview scorecards by changing the URL ID.
- **Safe Local Reproduction:** Authenticate as Hirer B (`comp-2`) and call `GET /api/v1/hirer/jobs/job-1` (`comp-1`) or `GET /api/v1/hirer/applications/all` — records belonging to `comp-1` are returned (`200 OK`).
- **Recommended Remediation:** Implement server-side ownership & company-tenant authorization helpers enforced before returning or modifying every resource, plus granular RBAC (`candidate`, `hirer_admin`/`hirer`, `recruiter`, `interviewer`, `admin`).
- **Verification Status:** *Pending Phase 3 Implementation.*

---

### SEC-05 — Stored/Reflected XSS in `OrbitAIChat.jsx` & Unsafe HTML Rendering in `AIJobMatching.jsx`
- **Severity:** **HIGH** (OWASP A03: Injection / Cross-Site Scripting · CWE-79)
- **Affected Files:** `frontend/src/components/common/OrbitAIChat.jsx` (lines 122–227), `frontend/src/components/candidate/AIJobMatching.jsx` (lines 524, 640)
- **Technical Explanation:** `formatInline(text)` transforms markdown syntax into HTML strings without first escaping `<`, `>`, `&`, `"`, `'`, and passes output to `dangerouslySetInnerHTML`. User queries echoed back in assistant responses or unescaped document text can execute scripts. `AIJobMatching.jsx` builds HTML strings for `formulaHtml` and `domainDescHtml`.
- **Potential Impact:** Arbitrary JavaScript execution in victim sessions, enabling theft of `localStorage` tokens or unauthorized actions on behalf of users.
- **Safe Local Reproduction:** Inspect `formatInline("<img src=x onerror=alert(1)>")` — produces `<img src=x onerror=alert(1)>` unescaped inside JSX `dangerouslySetInnerHTML`.
- **Recommended Remediation:** HTML-escape all text before inline markdown replacement or replace HTML string interpolation with safe pure-React JSX rendering.
- **Verification Status:** *Pending Phase 8 Implementation.*

---

### SEC-06 — Broken Password Reset (`crypto` ReferenceError) & Reset Token Disclosure in Response
- **Severity:** **HIGH** (OWASP A07 · CWE-640)
- **Affected File:** `backend/routes/authRoutes.js` (`POST /forgot-password`, lines 677–705)
- **Technical Explanation:** Line 689 invokes `crypto.randomBytes(32)` although module top-level only destructured `{ randomBytes }` from `"crypto"`, causing `ReferenceError: crypto is not defined` (500 error). Additionally, lines 698–699 expose raw `demoResetToken` and `demoResetUrl` in JSON responses unconditionally without production gating, and `/reset-password` stores/queries raw reset tokens instead of hashed tokens (`SHA-256`) and does not invalidate active JWT sessions upon reset.
- **Potential Impact:** Password reset is broken for legitimate users; in production-like configurations returning reset tokens in API responses enables trivial account takeover.
- **Recommended Remediation:** Hash reset tokens before DB storage (`SHA-256`), return reset debug tokens strictly only in explicit local test mode if needed (never in production), fix `randomBytes(32)`, enforce constant-time comparison, and increment `tokenVersion` on password reset/change to revoke prior sessions immediately.
- **Verification Status:** *Pending Phase 2 Implementation.*

---

### SEC-07 — Long-Lived Non-Revocable Tokens in `localStorage` Without HttpOnly Cookies or CSRF Controls
- **Severity:** **HIGH** (OWASP A07 · CWE-522 / CWE-352)
- **Affected Files:** `backend/config/jwt.js`, `backend/routes/authRoutes.js`, `frontend/src/context/AuthContext.jsx`
- **Technical Explanation:** Single 7-day JWTs lack `iss`, `aud`, `jti`, or `tokenVersion` revocation claims and are persisted in `localStorage` (accessible to any XSS payload). Logout (`POST /api/auth/logout`) is a stateless no-op that never invalidates active tokens.
- **Recommended Remediation:** Introduce short-lived access tokens (`15m`) + rotating single-use refresh tokens (`HttpOnly; SameSite=Lax; Secure` cookie + server-side refresh store with replay detection) + CSRF double-submit / custom header validation + session revocation on logout and password updates, while maintaining smooth compatibility for API token clients.
- **Verification Status:** *Pending Phase 2 Implementation.*

---

### SEC-08 — Insecure File Upload Handling & Resume Parser Exposure
- **Severity:** **HIGH** (OWASP A04 / A05 · CWE-434)
- **Affected Files:** `backend/routes/candidateRoutes.js` (lines 16–43), `backend/server.js` (lines 68–114)
- **Technical Explanation:** `multer` lacks an extension/MIME `fileFilter`; `.pdf` and `.docx` files are accepted without magic-byte signature validation (`%PDF-`, `PK\x03\x04`), filenames are not sanitized, parsers (`pdfParse`, `mammoth`) run without execution timeout or extracted text size limits, and `POST /api/review` uses `optionalAuth`, allowing unauthenticated requests to trigger file parsing and AI calls.
- **Recommended Remediation:** Enforce strict `fileFilter`, magic-byte header verification, filename sanitization, parser timeouts (`AbortController`/race), extracted character caps, and fail-closed authorization on `/api/review` (or strict IP rate-limit + authenticated protection). Document absence of AV daemon and compensate via non-executable isolation & strict validation.
- **Verification Status:** *Pending Phase 6 Implementation.*

---

### SEC-09 — Mass Assignment & Missing Request Schema Validation
- **Severity:** **HIGH** (OWASP API3:2023 BOPLA · CWE-915)
- **Affected Files:** `backend/routes/candidateRoutes.js` (`PUT /profile` line 135/157), `backend/routes/hirerRoutes.js` (`PUT /company` line 59, `PUT /jobs/:id` line 118)
- **Technical Explanation:** `PUT /profile` lets candidates directly overwrite their `atsScore` field via `req.body.atsScore`. `PUT /company` passes raw `req.body` into `db.updateCompany()`, and `PUT /jobs/:id` passes raw `req.body` into `db.updateJob()`, letting hirers overwrite `id`, `companyId`, `hirerId`, `verified`, or `applicantsCount`. No Zod request validation middleware validates types, string lengths, or pagination parameters.
- **Recommended Remediation:** Validate all API request bodies/queries with Zod schemas and strictly allowlist mutable fields per role.
- **Verification Status:** *Pending Phase 4 Implementation.*

---

### SEC-10 — Vulnerable Backend & Frontend Dependencies
- **Severity:** **HIGH / CRITICAL (Transitive)** (OWASP A06: Vulnerable & Outdated Components)
- **Affected Files:** `backend/package.json` (`multer`, `express`/`body-parser`/`qs`/`proxy-addr`, `@xmldom/xmldom`), `frontend/package.json` (`esbuild`/`vite` dev server advisory)
- **Technical Explanation:** `npm --prefix backend audit` reported **5 vulnerabilities (1 critical, 3 high, 1 moderate)**: `proxy-addr` (Critical IP spoofing), `multer <=2.4.0` (High DoS/race/FD leaks), `body-parser` (High DoS), `@xmldom/xmldom` (High XML injection/ReDoS), `qs` (Moderate). `npm --prefix frontend audit` reported **2 vulnerabilities (1 high, 1 moderate)** in `esbuild`/`vite` dev-server handling.
- **Recommended Remediation:** Run non-breaking `npm audit fix` where safe and verify tests/builds; evaluate `vite` major upgrade trade-offs cleanly without breaking Tailwind v4 / React 18 builds.
- **Verification Status:** *Pending Phase 13 Verification.*

---

### SEC-11 — Missing HTTP Security Headers, Loose CORS & Unauthenticated AI/DoS Exposure
- **Severity:** **HIGH** (OWASP A05 · OWASP API4:2023 Unrestricted Resource Consumption)
- **Affected File:** `backend/server.js` (lines 31–150)
- **Technical Explanation:** Express runs without `helmet` (no CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), lacks a global rate limiter or per-user AI rate limiter, lacks request timeout protection, leaks raw `err.message` on `500` responses, and `/api/ai/health` is publicly unauthenticated exposing system operational stats/budget info.
- **Recommended Remediation:** Add `helmet` security headers, production HTTPS redirect & proxy trust, strict allowlist CORS validation, global & per-user AI rate limiting, authenticated `/api/v1/ai/health`, and sanitized production error responses.
- **Verification Status:** *Pending Phase 9 Implementation.*

---

### SEC-12 — Privacy Controls & Private Resume Access Governance Gaps
- **Severity:** **HIGH** (Privacy / OWASP A01)
- **Affected Files:** `backend/routes/candidateRoutes.js`, `backend/routes/hirerRoutes.js`, `backend/services/db.js`
- **Technical Explanation:** Candidates lack granular resume sharing permissions (`private`, `applied_only`, `approved_recruiters`), explicit data deletion/export workflows, and structured resume access logging. Raw extracted resume text is stored in `resumeAnalyses` and `users.profile.resumeText` without retention controls or access auditing.
- **Recommended Remediation:** Add privacy settings (`resumeVisibility`, `shareWithMatchedRecruiters`), enforce sharing consent before surfacing candidate resumes to hirers outside explicit applications, add candidate `GET /me/export`, `DELETE /me/resume`, and `DELETE /me` workflows, and log every recruiter resume/dossier read to redacted security audit logs.
- **Verification Status:** *Pending Phase 11 Implementation.*

---

### SEC-13 — Insecure Database Hygiene & Unindexed / Unsanitized Field Risks
- **Severity:** **MEDIUM** (OWASP A03 / A04)
- **Affected Files:** `backend/services/db.js`, `backend/routes/*`
- **Technical Explanation:** Atomic JSON file persistence (`db.json`) is in use (no MongoDB currently attached), yet several lookups accept unvalidated types from `req.query`/`req.body` (e.g. non-string parameters causing `.toLowerCase()` crashes), `aiLogs` stores full raw latency/user metadata, and candidate user objects retrieved in internal helpers must explicitly enforce `sanitizeUser()` everywhere. Additionally, `db.js` has no backup/snapshot export command or automated retention pruning.
- **Recommended Remediation:** Enforce type sanitization (preventing object/array operator injection), automatic PII field stripping on all user projections, timestamped DB backup utility, and automated data retention/cleanup utilities.
- **Verification Status:** *Pending Phase 5 Implementation.*

---

### SEC-14 — Insufficient Security Logging, Correlation IDs & Log Redaction
- **Severity:** **MEDIUM** (OWASP A09: Security Logging & Monitoring Failures)
- **Affected Files:** `backend/server.js`, `backend/routes/*.js`, `backend/src/ai/UsageTracker.js`
- **Technical Explanation:** Console `console.error` logs lack correlation IDs, structured JSON formatting, security event categorization (`LOGIN_FAILED`, `ACCESS_DENIED`, `RATE_LIMIT_HIT`, `PASSWORD_RESET`, `AI_POLICY_BLOCK`, `RESUME_ACCESS`), and automated sensitive-field redaction.
- **Recommended Remediation:** Implement `SecurityLogger` middleware/service generating request `correlationId`, structured redacted logs, persisted security audit events, and monitoring alerts for suspicious patterns.
- **Verification Status:** *Pending Phase 12 Implementation.*

---

### SEC-15 — OAuth State Map Bounded Memory & CSRF State Hardening
- **Severity:** **MEDIUM** (OWASP API4 / A07)
- **Affected File:** `backend/routes/authRoutes.js` (lines 14–15, 215–374)
- **Technical Explanation:** `githubStates` and `githubExchangeCodes` Maps never prune expired entries proactively (potential memory growth under uncompleted OAuth floods), and GitHub OAuth `exchangeCode` isn't bound to browser session context.
- **Recommended Remediation:** Cap Map sizes, schedule/run expired entry pruning, and tighten OAuth origin/redirect URI checks against open-redirect vectors.
- **Verification Status:** *Pending Phase 2 Implementation.*

---

### SEC-16 — Internal API Error & Stack Trace Leakage
- **Severity:** **MEDIUM** (OWASP A05 · CWE-209)
- **Affected Files:** `backend/server.js` (line 148), `backend/routes/candidateRoutes.js` (lines 280, 297, 512), `backend/routes/hirerRoutes.js` (lines 157, 197, 391)
- **Technical Explanation:** Route handlers append `+ err.message` to HTTP 500 JSON responses, leaking internal parser errors, file paths, or provider error strings to clients.
- **Recommended Remediation:** Log detailed errors internally with `correlationId` and return safe, generic error messages with reference IDs to HTTP clients.
- **Verification Status:** *Pending Phase 4 & Phase 9 Implementation.*

---

### SEC-17 — `html` Email Template Unescaped User Input Interpolation
- **Severity:** **LOW** (CWE-79 in Email HTML)
- **Affected File:** `backend/services/emailService.js` (lines 125–176)
- **Technical Explanation:** `userName`, `toEmail`, `candidateName`, `jobTitle`, `companyName` are interpolated raw into HTML email strings without HTML-escaping.
- **Recommended Remediation:** Add HTML-entity escaping before email template rendering.
- **Verification Status:** *Pending Phase 8 Implementation.*

---

### SEC-18 — Publicly Accessible Development Health/Metadata Leaks
- **Severity:** **LOW** (OWASP A05)
- **Affected File:** `backend/server.js` (lines 52–65)
- **Technical Explanation:** `/api/ai/health` returns internal token budget USD spend, cache hit rates, and recent AI log metadata unauthenticated.
- **Recommended Remediation:** Require authenticated admin/hirer role for `/api/v1/ai/health` while keeping `/api/health` minimal (`{ ok: true, status: "healthy" }`).
- **Verification Status:** *Pending Phase 9 Implementation.*

---

## 3. Summary Severity Matrix

| Severity | Count | Findings |
|---|---|---|
| **Critical** | 4 | SEC-01, SEC-02, SEC-03, SEC-04 |
| **High** | 8 | SEC-05, SEC-06, SEC-07, SEC-08, SEC-09, SEC-10, SEC-11, SEC-12 |
| **Medium** | 4 | SEC-13, SEC-14, SEC-15, SEC-16 |
| **Low** | 2 | SEC-17, SEC-18 |
| **Total** | **18** | Comprehensive remediation starting in Phase 2 |
