/**
 * Structured Security Logger & Redaction Service
 * Logs security events with correlation IDs and strict sensitive-field redaction.
 * Never logs passwords, raw JWTs, refresh tokens, reset tokens, API keys, or full resume text.
 */

import crypto from "crypto";

const SENSITIVE_KEY_PATTERN =
  /^(password|passwordHash|currentPassword|newPassword|token|accessToken|refreshToken|resetToken|resetTokenHash|demoResetToken|demoResetUrl|authorization|cookie|set-cookie|apiKey|secret|jwt|jwtSecret|credential|privateKey|ssn|dob|phone|rawText|extractedText|resumeText)$/i;

const TOKEN_VALUE_PATTERNS = [
  /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
  /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g,
  /AIza[0-9A-Za-z\-_]{20,}/g,
  /sk-[A-Za-z0-9]{16,}/g,
];

const SECURITY_EVENT_LIMIT = 2000;
const inMemorySecurityEvents = [];
let persistedLogWriter = null;

/**
 * Allows db.js to register a persistence sink without introducing circular imports.
 */
export function registerSecurityLogSink(writerFn) {
  persistedLogWriter = typeof writerFn === "function" ? writerFn : null;
}

/**
 * Generate a correlation / request ID cleanly.
 */
export function generateCorrelationId() {
  return crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex");
}

/**
 * Redacts sensitive strings (JWTs, Bearer headers, Gemini/OpenAI-style keys).
 */
export function redactString(value) {
  if (typeof value !== "string") return value;
  let result = value;
  for (const pattern of TOKEN_VALUE_PATTERNS) {
    result = result.replace(pattern, "[REDACTED]");
  }
  if (result.length > 500) {
    return `${result.slice(0, 500)}...[TRUNCATED]`;
  }
  return result;
}

/**
 * Masks email for logs while keeping domain debuggable (e.g. a***@resumeiq.ai).
 */
export function maskEmail(email) {
  if (!email || typeof email !== "string" || !email.includes("@")) return "[unknown]";
  const [local, domain] = email.split("@");
  if (!local) return `***@${domain}`;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

/**
 * Deeply redacts objects before writing to stdout or database.securityLogs.
 */
export function redactObject(input, depth = 0) {
  if (input === null || input === undefined) return input;
  if (depth > 4) return "[MAX_DEPTH]";
  if (typeof input === "string") return redactString(input);
  if (typeof input !== "object") return input;
  if (Array.isArray(input)) {
    return input.slice(0, 25).map((item) => redactObject(item, depth + 1));
  }

  const out = {};
  for (const [key, val] of Object.entries(input)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      out[key] = "[REDACTED]";
    } else if (/email/i.test(key) && typeof val === "string") {
      out[key] = maskEmail(val);
    } else {
      out[key] = redactObject(val, depth + 1);
    }
  }
  return out;
}

/**
 * Middleware that ensures every request has req.correlationId and x-correlation-id header.
 */
export function correlationIdMiddleware(req, res, next) {
  const incoming = req.headers["x-correlation-id"] || req.headers["x-request-id"];
  const safeIncoming =
    typeof incoming === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(incoming)
      ? incoming
      : null;
  const correlationId = safeIncoming || generateCorrelationId();
  req.correlationId = correlationId;
  res.setHeader("X-Correlation-ID", correlationId);
  next();
}

/**
 * Emits a structured security event into memory ring buffer, optional DB sink, and sanitized stdout.
 */
export function logSecurityEvent({
  eventType,
  severity = "info",
  outcome = "success",
  userId = null,
  role = null,
  companyId = null,
  ip = null,
  correlationId = null,
  resourceType = null,
  resourceId = null,
  method = null,
  path = null,
  message = "",
  details = {},
}) {
  const entry = {
    id: `sec_${crypto.randomBytes(8).toString("hex")}`,
    timestamp: new Date().toISOString(),
    eventType: String(eventType || "SECURITY_EVENT"),
    severity: ["info", "low", "medium", "high", "critical"].includes(severity) ? severity : "info",
    outcome: String(outcome || "info"),
    correlationId: correlationId || null,
    userId: userId || null,
    role: role || null,
    companyId: companyId || null,
    ip: ip ? String(ip).slice(0, 64) : null,
    resourceType: resourceType || null,
    resourceId: resourceId || null,
    method: method || null,
    path: path ? redactString(String(path)) : null,
    message: redactString(String(message || "")),
    details: redactObject(details || {}),
  };

  inMemorySecurityEvents.unshift(entry);
  if (inMemorySecurityEvents.length > SECURITY_EVENT_LIMIT) {
    inMemorySecurityEvents.length = SECURITY_EVENT_LIMIT;
  }

  if (persistedLogWriter) {
    try {
      persistedLogWriter(entry);
    } catch {
      // Never crash request flow on secondary security log sink failure
    }
  }

  if (["medium", "high", "critical"].includes(entry.severity) || outcome === "failure" || outcome === "denied") {
    console.warn(`[SECURITY][${entry.severity.toUpperCase()}][${entry.eventType}]`, JSON.stringify(entry));
  }

  return entry;
}

/**
 * Extract normalized security metadata from an Express request.
 */
export function reqSecurityMeta(req) {
  return {
    correlationId: req?.correlationId || null,
    userId: req?.user?.id || null,
    role: req?.user?.role || null,
    companyId: req?.user?.companyId || null,
    ip: req?.ip || req?.socket?.remoteAddress || null,
    method: req?.method || null,
    path: req?.originalUrl || req?.path || null,
  };
}

export function getRecentSecurityEvents({ limit = 100, companyId = null, severity = null } = {}) {
  let list = inMemorySecurityEvents;
  if (companyId) {
    list = list.filter((e) => e.companyId === companyId);
  }
  if (severity) {
    list = list.filter((e) => e.severity === severity);
  }
  return list.slice(0, Math.min(Math.max(Number(limit) || 100, 1), 500));
}
