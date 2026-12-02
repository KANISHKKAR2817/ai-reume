# RESUMEIQ / TalentOrbit – Security Test Report

**Test Date**: 2026-12-01  
**Target Environment**: Local Express application (`backend/server.js`, ephemeral port) + Vite production bundle (`frontend/`) + live server header verification (`http://127.0.0.1:5001/api/v1/health`)  
**Test Accounts & Fixtures**: Synthetic users created during test execution and deleted in cleanup (`sec_cand_a_*@example.test`, `sec_cand_b_*@example.test`, `sec_hirer_a_*@example.test`, `sec_hirer_b_*@example.test`, `int_*@example.test`), plus negative checks on seeded demo accounts (`candidate@resumeiq.ai`) without altering production/demo secrets.

---

## 1. Automated Verification Summary

| Suite / Verification Command | Executed Scope | Observed Result |
| :--- | :--- | :--- |
| `node backend/tests/securitySuite.test.js` | Auth bypasses, CSRF, rotating refresh reuse, RBAC, IDOR/BOLA, mass assignment, file magic-byte rejection, prompt injection, privacy/deletion, Helmet/CORS/error safety | **16 / 16 PASSED (0 failed)** |
| `node backend/tests/semanticDatabase.test.js` | Semantic DB 27-collection schema (`3.5.0-semantic`), sanitization, duplicate guards, search/pagination, aliases | **30 / 30 PASSED (0 failed)** |
| `node backend/tests/aiOrchestrator.test.js` | AI Orchestrator routing, cache, prompt boundary guards, JSON schema validation, usage logs | **38 / 38 PASSED (0 failed)** |
| `node backend/tests/aiQualityBenchmark.js` | Rubric scoring sensitivity, zero metric hallucination, anti-injection, tenant filtering, feedback loop | **37 / 37 PASSED (0 failed)** |
| `npm --prefix frontend run build` | Vite production bundling across all hardened frontend components (`OrbitAIChat`, `AIJobMatching`, `AuthContext`, `ForgotPassword`, Hirer components) | **Succeeded (`✓ built in 2.03s`, exit 0)** |
| `npm --prefix backend audit` | Node backend dependency security audit | **0 Critical, 0 High, 2 Moderate (`qs` transitive under Express 4.x)** |
| `curl -si http://127.0.0.1:5001/api/v1/health` | Live server HTTP response headers check | **200 OK**, verified `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Correlation-ID`, no `X-Powered-By` |

---

## 2. Detailed Security Test Case Matrix (`backend/tests/securitySuite.test.js`)

| Test ID | Attack / Control Scenario | Expected Result | Observed Result |
| :--- | :--- | :--- | :--- |
| `1.1` | Unauthenticated GET/POST to candidate, hirer, shared audit/db stats, AI health, and `/api/v1/review` | `401 Unauthorized` across all endpoints | **PASS (`401`)** |
| `2.1` | Login attempt using removed `"TalentOrbit@2026"` backdoor on `candidate@resumeiq.ai` | `401 Unauthorized` + security failure log | **PASS (`401`)** |
| `2.2` | Login with verified seeded password (`ResumeIQ@2026`) | `200 OK`, short-lived JWT, `passwordHash` & `resetTokenHash` omitted, `HttpOnly; SameSite=Lax` cookies issued | **PASS** |
| `2.3` | Forged `demo-google-token` + `demoPayload` POST to `/api/v1/auth/google` | `401` / `503` rejection, no token returned | **PASS** |
| `3.1` | Weak password (`"123"`) registration + synthetic tenant registration | Weak rejected (`400`); hirers assigned isolated companies (`201`) | **PASS** |
| `4.1` | `/forgot-password` response and DB storage inspection | No `demoResetToken` / `demoResetUrl` in body; 64-char SHA-256 `resetTokenHash` in DB | **PASS** |
| `4.2` | Refresh token rotation (`to_refresh_token`) + replay of already-rotated token | First refresh `200`; stale token replay triggers `REFRESH_TOKEN_REUSE_DETECTED` and revokes entire family (`401`) | **PASS** |
| `5.1` | State-changing `PUT /api/v1/candidate/profile` using cookies only without `X-CSRF-Token` vs with valid `X-CSRF-Token` | Rejected without header (`403`); succeeds with matching double-submit header (`200`) | **PASS** |
| `6.1` | Candidate accessing hirer dashboard, audit logs, DB stats; Hirer accessing candidate profile | Strictly blocked (`403 Forbidden`) | **PASS** |
| `7.1` | Candidate B deleting Candidate A draft and marking Candidate A notification read | Strictly blocked (`403 Forbidden`) | **PASS** |
| `7.2` | Company B hirer accessing/deleting/screening/updating Company A job, application, or interview; unassigned interviewer writing scorecard or editing company | All cross-tenant and unassigned actions blocked (`403 Forbidden`) | **PASS** |
| `8.1` | Mass assignment attempt (`atsScore: 100`, `role: "admin"`, `__proto__`) on `PUT /candidate/profile`; invalid path param `invalid..id!` | `atsScore` & `role` unchanged; malformed ID blocked (`400`) | **PASS** |
| `9.1` | Uploading HTML `<script>` disguised as `.pdf`, Windows `MZ` executable disguised as `.pdf`, and `.html` file extension | All rejected (`400 Bad Request`) via magic-byte & extension checks | **PASS** |
| `10.1` | `PromptManager.sanitizeInput` against XML breakout + control token + override directives | Tags/tokens stripped; override replaced with `[filtered_directive]` | **PASS** |
| `10.2` | Candidate AI opt-out (`allowAiProcessing: false`), portable data export, resume wipe, and account deletion | AI blocked (`403`), export strips hashes, wipe empties drafts, post-delete token rejected (`401`) | **PASS** |
| `11.1` | Security headers inspection (`helmet`), unauthorized CORS `Origin`, malformed JSON error handling | Required headers present, `X-Powered-By` absent, rogue CORS blocked (`403`), stack traces suppressed | **PASS** |

---

## 3. Known Limitations & Items Outside Test Scope

- **Live Google OAuth ID token cryptography**: Tested rejection of forged/demo tokens cleanly; live `verifyIdToken` signature validation requires a live signed Google OAuth credential and `GOOGLE_CLIENT_ID`.
- **Antivirus engine**: Malware detection relies on strict extension, MIME, and magic-byte header validation plus script/PE/ELF rejection; an external AV scanner (e.g., ClamAV) is not installed locally.
- **Dev bundler audit (`frontend/`)**: Root/frontend `npm audit` retains 2 moderate advisories on `esbuild`/`vite` (development server only, not present in `dist/` static build bundle); remediation requires major upgrade to Vite v8.
