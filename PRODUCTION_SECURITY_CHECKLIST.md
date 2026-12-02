# RESUMEIQ / TalentOrbit – Production Security Deployment Checklist

Use this verification gate before deploying to staging or production environments. Items marked **[Code Hardened]** are implemented in the repository; items marked **[Ops Action Required]** require environment/infrastructure configuration at deployment time.

---

## 1. Secrets, Git History & Environment Hygiene
- [ ] **[Ops Action Required]** Rotate `GEMINI_API_KEY`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `GITHUB_CLIENT_SECRET`, and `GMAIL_APP_PASSWORD` before production launch.
- [ ] **[Ops Action Required]** Decide whether to purge `.env`, `backend/.env`, `frontend/.env`, and `backend/data/db.json` from historical Git commits via `git filter-repo` / BFG (requires explicit team coordination and force-push; do not keep active secrets in Git history).
- [x] **[Code Hardened]** `.gitignore` excludes `.env`, `.env.*`, `backend/data/db.json`, `backend/data/backups/`, and temporary files while preserving `.env.example`.
- [x] **[Code Hardened]** `backend/config/jwt.js` throws a startup error in `NODE_ENV=production` if `JWT_SECRET` is unset or shorter than 32 characters.
- [ ] **[Ops Action Required]** Set `JWT_SECRET` and a distinct `JWT_REFRESH_SECRET` (>= 32 CSPRNG bytes each) in the production secret manager (GCP Secret Manager / AWS Secrets Manager / Vault).

## 2. Transport, Edge & HTTP Hardening
- [ ] **[Ops Action Required]** Terminate TLS 1.2+ / 1.3 at the reverse proxy or load balancer (Nginx, Cloudflare, Cloud Run, ALB) and enforce HTTPS redirects (`X-Forwarded-Proto`).
- [x] **[Code Hardened]** Production HSTS (`maxAge: 31536000`, `includeSubDomains: true`, `preload: true`) enabled automatically in `backend/server.js` when `NODE_ENV=production`.
- [x] **[Code Hardened]** Helmet CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `X-Powered-By` removal enabled.
- [ ] **[Ops Action Required]** Set `CORS_ORIGINS` strictly to production frontend HTTPS origins (never localhost in production).
- [x] **[Code Hardened]** Global API (`300 / 15m` in prod) and per-user AI (`25 / 1m` in prod) rate limiters active; tune proxy `app.set('trust proxy', 1)` if behind a single ingress reverse proxy.

## 3. Authentication, Sessions & Access Control
- [x] **[Code Hardened]** `TalentOrbit@2026` password backdoor and Google `demoPayload` bypass removed.
- [x] **[Code Hardened]** Access JWT (`15m`), rotating refresh token (`7d`, reuse family revocation), `HttpOnly; SameSite=Lax` cookies, `Secure` flag enabled in production, and CSRF double-submit verification enforced.
- [x] **[Code Hardened]** Strict RBAC, multi-tenant company isolation, and interviewer-assignment gates enforced across candidate, hirer, shared, and review APIs.

## 4. Database, File Uploads & Malware Defense
- [ ] **[Ops Action Required]** Migrate `backend/services/db.js` from local file-backed `db.json` to managed PostgreSQL / Cloud SQL with TLS, KMS encryption-at-rest, automated daily encrypted snapshots, and parameterized queries.
- [x] **[Code Hardened]** `backend/middleware/uploadSecurity.js` enforces 5MB file cap, extension/MIME checks, magic-byte inspection, HTML/PE/ELF rejection, safe reference IDs, and 10s extraction timeout.
- [ ] **[Ops Action Required]** Add async AV/malware scanning (e.g., ClamAV sidecar or Cloud Storage Malware Scanner) on uploaded document buffers before long-term object storage.

## 5. Observability, Auditing & Dependency Maintenance
- [x] **[Code Hardened]** `backend/services/securityLogger.js` emits structured JSON security events with `X-Correlation-ID` and automatic key/token/email redaction.
- [ ] **[Ops Action Required]** Forward stdout JSON `[SECURITY]` events to centralized SIEM/logging (Cloud Logging, Datadog, Splunk) with alerting on `REFRESH_TOKEN_REUSE_DETECTED`, `TENANT_ISOLATION_VIOLATION_BLOCKED`, and repeated `ACCOUNT_LOCKED`.
- [ ] **[Ops Action Required]** Schedule periodic `npm audit` checks in CI and plan Vite upgrade path for dev dependency advisories (`esbuild`).
