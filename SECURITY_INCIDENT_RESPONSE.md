# RESUMEIQ / TalentOrbit – Security Incident Response Runbook

## 1. Severity Classification

| Severity | Examples | Target Response SLA |
| :--- | :--- | :--- |
| **SEV-1 (Critical)** | Credential/API key leak (`GEMINI_API_KEY`, `JWT_SECRET`), `REFRESH_TOKEN_REUSE_DETECTED` spike, cross-tenant data exposure, malicious file upload execution | Immediate (< 15 min) |
| **SEV-2 (High)** | Repeated brute-force lockouts (`ACCOUNT_LOCKED`), `CSRF_VALIDATION_FAILED` anomalies, AI abuse / quota exhaustion | < 1 hour |
| **SEV-3 (Medium/Low)** | Single IDOR probe (`IDOR_BLOCKED`), malformed upload rejections, CORS blocks | < 24 hours review |

---

## 2. Containment Playbooks

### A. Compromised JWT Signing Secret or Session Hijacking
1. Rotate `JWT_SECRET` and `JWT_REFRESH_SECRET` in environment/secret manager immediately and restart backend instances (invalidates all active JWTs and refresh tokens globally).
2. Inspect `database.securityLogs` / `GET /api/v1/hirer/security-logs` (as `admin` / `hirer_admin`) filtered by `correlationId` and `userId` for `REFRESH_TOKEN_REUSE_DETECTED` or anomalous IP switches.
3. For a single affected user: run `db.revokeAllUserSessions(userId)` and require password reset via `/api/v1/auth/forgot-password`.

### B. Suspected Exposed API Key or Environment Secret
1. Immediately revoke the compromised `GEMINI_API_KEY`, OAuth secret, or `GMAIL_APP_PASSWORD` at the provider console.
2. Issue replacement credentials into `.env` / secret manager without committing to Git.
3. Audit usage metrics (`usageTracker` / `aiLogs`) for unauthorized spend spikes.

### C. Cross-Tenant Access Anomaly or BOLA Attempt
1. Identify the actor `userId`, `role`, `companyId`, and `correlationId` from `[SECURITY][HIGH][TENANT_ISOLATION_VIOLATION_BLOCKED]` logs.
2. Suspend offending account by setting `user.status = "suspended"` and calling `db.revokeAllUserSessions(userId)` (`authMiddleware.js` denies access immediately with `403`).
3. Verify affected resource integrity via latest backup snapshot in `backend/data/backups/`.

### D. Suspicious Upload or Parser DoS
1. Collect `UPLOAD_MAGIC_BYTE_MISMATCH` / `UPLOAD_REJECTED` log entries (correlated via `correlationId`).
2. Confirm temporary buffers were never written to disk (`multer.memoryStorage()`), and temporarily tighten rate limits if abuse persists from specific accounts/IPs.

---

## 3. Recovery & Post-Incident Actions

1. Create a pre-remediation database snapshot (`POST /api/v1/hirer/admin/backup` as `hirer_admin`/`admin`).
2. Execute full security regression verification:
   ```bash
   node backend/tests/securitySuite.test.js
   ```
3. Notify affected users/data controllers per applicable breach notification timelines if personal candidate PII confidentiality was impacted.
4. Record root cause, affected endpoints, timeline (`X-Correlation-ID` traces), and permanent control updates in `SECURITY_FIXES.md`.
