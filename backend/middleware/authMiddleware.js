import crypto from "crypto";
import { verifyToken } from "../config/jwt.js";
import { db } from "../services/db.js";
import { logSecurityEvent, reqSecurityMeta } from "../services/securityLogger.js";

export const AUTH_COOKIE_NAMES = {
  ACCESS: "to_access_token",
  REFRESH: "to_refresh_token",
  CSRF: "to_csrf_token",
};

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const HIRER_ROLES = new Set(["hirer", "hirer_admin", "recruiter", "interviewer", "admin"]);

export function getCompanyScopeId(user) {
  if (!user) return null;
  if (user.companyId) return user.companyId;
  if (HIRER_ROLES.has(user.role)) return "comp-1";
  return null;
}

export function isHirerRole(role) {
  return HIRER_ROLES.has(role);
}

/**
 * Constant-time string comparison for CSRF tokens.
 */
export function safeEqualStrings(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Extracts access token from Bearer header OR HttpOnly cookie, tracking transport mechanism.
 */
function extractAccessToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return { token, viaCookie: false };
  }
  if (req.cookies && req.cookies[AUTH_COOKIE_NAMES.ACCESS]) {
    return { token: String(req.cookies[AUTH_COOKIE_NAMES.ACCESS]), viaCookie: true };
  }
  return { token: null, viaCookie: false };
}

/**
 * Double-submit CSRF check for state-changing requests authenticated solely via cookie.
 */
export function verifyCsrfIfCookieAuth(req, viaCookie) {
  if (!viaCookie) return true;
  if (!STATE_CHANGING_METHODS.has(req.method)) return true;
  const cookieCsrf = req.cookies?.[AUTH_COOKIE_NAMES.CSRF];
  const headerCsrf = req.headers["x-csrf-token"];
  return safeEqualStrings(cookieCsrf, headerCsrf);
}

/**
 * Mandatory authentication middleware:
 * - Verifies JWT signature, iss, aud, type, and active user status
 * - Validates tokenVersion against DB to enforce server-side session revocation
 * - Enforces CSRF double-submit token on cookie-based state changes
 */
export function authenticate(req, res, next) {
  const { token, viaCookie } = extractAccessToken(req);
  if (!token) {
    return res.status(401).json({ error: "Authentication required. Please sign in." });
  }

  if (!verifyCsrfIfCookieAuth(req, viaCookie)) {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "CSRF_VALIDATION_FAILED",
      severity: "high",
      outcome: "denied",
      message: "State-changing cookie-authenticated request rejected due to missing or mismatched CSRF token.",
    });
    return res.status(403).json({ error: "CSRF validation failed. Please refresh and try again." });
  }

  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) {
    return res.status(401).json({ error: "Invalid or expired session. Please sign in again." });
  }

  const user = db.findUserById(decoded.id);
  if (!user) {
    return res.status(401).json({ error: "User account no longer exists." });
  }

  if (user.status && user.status !== "active") {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      userId: user.id,
      role: user.role,
      eventType: "SUSPENDED_ACCOUNT_ACCESS_ATTEMPT",
      severity: "high",
      outcome: "denied",
      message: "Non-active user attempted authenticated access.",
    });
    return res.status(403).json({ error: "Account is inactive or suspended." });
  }

  const currentVersion = user.tokenVersion || 1;
  const tokenVersion = decoded.tokenVersion || 1;
  if (tokenVersion !== currentVersion) {
    return res.status(401).json({ error: "Session has been revoked. Please sign in again." });
  }

  req.user = db.sanitizeUser(user);
  req.authContext = { viaCookie, tokenId: decoded.jti || null };
  next();
}

/**
 * Optional authentication (attaches req.user when a valid access token is provided).
 */
export function optionalAuth(req, res, next) {
  const { token, viaCookie } = extractAccessToken(req);
  if (token) {
    if (!verifyCsrfIfCookieAuth(req, viaCookie)) {
      return res.status(403).json({ error: "CSRF validation failed." });
    }
    const decoded = verifyToken(token);
    if (decoded && decoded.id) {
      const user = db.findUserById(decoded.id);
      const currentVersion = user?.tokenVersion || 1;
      const tokenVersion = decoded.tokenVersion || 1;
      if (user && (!user.status || user.status === "active") && tokenVersion === currentVersion) {
        req.user = db.sanitizeUser(user);
      }
    }
  }
  next();
}

/**
 * Role-based access control middleware (fails closed).
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }
    if (!roles.includes(req.user.role)) {
      logSecurityEvent({
        ...reqSecurityMeta(req),
        eventType: "RBAC_ACCESS_DENIED",
        severity: "medium",
        outcome: "denied",
        message: `Role '${req.user.role}' denied access; required one of [${roles.join(", ")}].`,
      });
      return res.status(403).json({ error: "Forbidden: You do not have permission for this portal." });
    }
    next();
  };
}

/**
 * Fine-grained permission check for hirer sub-permissions.
 */
export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }
    if (req.user.role === "admin" || req.user.role === "hirer_admin") {
      return next();
    }
    const perms = Array.isArray(req.user.permissions) ? req.user.permissions : [];
    // Backward compatibility: legacy seeded 'hirer' accounts without explicit permissions retain default hirer permissions
    const effectivePerms =
      req.user.role === "hirer" && perms.length === 0
        ? ["manage_jobs", "review_candidates", "schedule_interviews", "make_offers"]
        : perms;
    if (!effectivePerms.includes(permission)) {
      logSecurityEvent({
        ...reqSecurityMeta(req),
        eventType: "PERMISSION_DENIED",
        severity: "medium",
        outcome: "denied",
        message: `Missing required permission '${permission}'.`,
      });
      return res.status(403).json({ error: `Forbidden: Missing required permission '${permission}'.` });
    }
    next();
  };
}

/**
 * Asserts candidate resource ownership (allows admin override).
 */
export function assertCandidateOwnership(req, ownerCandidateId, resourceType = "resource", resourceId = null) {
  if (!req.user) return false;
  if (req.user.role === "admin") return true;
  const isOwner = req.user.id === ownerCandidateId;
  if (!isOwner) {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "IDOR_BLOCKED",
      severity: "high",
      outcome: "denied",
      resourceType,
      resourceId,
      message: `Cross-user ownership check failed for ${resourceType}.`,
    });
  }
  return isOwner;
}

/**
 * Asserts company-tenant isolation for jobs, applications, analytics, and company settings.
 */
export function assertCompanyAccess(req, targetCompanyId, targetHirerId = null, resourceType = "company_resource", resourceId = null) {
  if (!req.user) return false;
  if (req.user.role === "admin") return true;
  if (!isHirerRole(req.user.role)) return false;

  const userCompanyId = getCompanyScopeId(req.user);
  const companyMatches = Boolean(targetCompanyId && userCompanyId && targetCompanyId === userCompanyId);
  const ownerMatches = Boolean(targetHirerId && targetHirerId === req.user.id);

  // Strict check: when targetCompanyId exists, user's company MUST match (unless admin)
  const allowed = targetCompanyId ? companyMatches : ownerMatches;
  if (!allowed) {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "TENANT_ISOLATION_VIOLATION_BLOCKED",
      severity: "high",
      outcome: "denied",
      resourceType,
      resourceId,
      message: `Cross-company tenant access blocked for ${resourceType} (target company mismatch).`,
    });
  }
  return allowed;
}

/**
 * Asserts interview visibility & scorecard write authorization:
 * interviewer assigned to interview OR hiring team of the same company.
 */
export function assertInterviewerOrCompanyAccess(req, interview, requireWrite = false) {
  if (!req.user || !interview) return false;
  if (req.user.role === "admin") return true;

  if (req.user.role === "candidate") {
    return !requireWrite && interview.candidateId === req.user.id;
  }

  const job = interview.jobId ? db.getJobById(interview.jobId) : null;
  const userCompanyId = getCompanyScopeId(req.user);
  const sameCompany = job
    ? job.companyId === userCompanyId
    : interview.companyId
      ? interview.companyId === userCompanyId
      : interview.hirerId === req.user.id;

  if (!sameCompany) {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "INTERVIEW_TENANT_BLOCKED",
      severity: "high",
      outcome: "denied",
      resourceType: "interview",
      resourceId: interview.id,
      message: "Cross-company interview access denied.",
    });
    return false;
  }

  if (req.user.role === "interviewer") {
    const assignedIds = Array.isArray(interview.interviewerIds) ? interview.interviewerIds : [];
    const isAssigned =
      interview.hirerId === req.user.id ||
      assignedIds.includes(req.user.id) ||
      (interview.interviewerName &&
        req.user.fullName &&
        interview.interviewerName.toLowerCase() === req.user.fullName.toLowerCase());
    if (!isAssigned) {
      logSecurityEvent({
        ...reqSecurityMeta(req),
        eventType: "UNASSIGNED_INTERVIEW_BLOCKED",
        severity: "high",
        outcome: "denied",
        resourceType: "interview",
        resourceId: interview.id,
        message: "Interviewer denied access to unassigned interview.",
      });
      return false;
    }
  }

  return true;
}
