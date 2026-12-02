/**
 * Request Validation, Input Sanitization, Mass-Assignment & Error Safety Middleware
 */

import { z } from "zod";
import { logSecurityEvent, reqSecurityMeta } from "../services/securityLogger.js";

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype", "$where", "$gt", "$lt", "$ne", "$in", "$nin", "$regex"]);

/**
 * Recursively strips prototype-pollution keys and Mongo/NoSQL-style $ operators from request objects.
 */
function stripDangerousKeys(value, depth = 0) {
  if (depth > 8 || value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => stripDangerousKeys(item, depth + 1));
  }
  if (typeof value === "object") {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (DANGEROUS_KEYS.has(key) || key.startsWith("$")) {
        continue;
      }
      clean[key] = stripDangerousKeys(val, depth + 1);
    }
    return clean;
  }
  return value;
}

/**
 * Middleware normalizing HTTP Parameter Pollution (first/last scalar selection safe bounds)
 * and stripping dangerous prototype/$ keys across req.body & req.query.
 */
export function sanitizeRequestMiddleware(req, res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = stripDangerousKeys(req.body);
  }
  if (req.query && typeof req.query === "object") {
    const cleanQuery = {};
    for (const [k, v] of Object.entries(req.query)) {
      if (DANGEROUS_KEYS.has(k) || k.startsWith("$")) continue;
      // Prevent array parameter pollution attacks by selecting first value as string
      cleanQuery[k] = Array.isArray(v) ? String(v[0] ?? "") : v;
    }
    req.query = cleanQuery;
  }
  next();
}

/**
 * Picks only explicitly allowlisted keys from an object to defeat mass assignment.
 */
export function pickAllowedFields(input = {}, allowedKeys = []) {
  if (!input || typeof input !== "object") return {};
  const result = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(input, key) && input[key] !== undefined) {
      result[key] = input[key];
    }
  }
  return result;
}

/**
 * Strict pagination and allowlisted sort-key validator.
 */
export function parsePagination(query = {}, allowedSortFields = ["createdAt"], defaultSort = "createdAt") {
  const page = Math.max(1, Math.min(500, parseInt(query.page, 10) || 1));
  const limit = Math.max(1, Math.min(50, parseInt(query.limit, 10) || 12));
  const rawSort = typeof query.sort === "string" ? query.sort : defaultSort;
  const sort = allowedSortFields.includes(rawSort) ? rawSort : defaultSort;
  const order = query.order === "asc" ? "asc" : "desc";
  return { page, limit, sort, order };
}

/**
 * Validates req.body against a Zod schema and attaches req.validatedBody.
 */
export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => ({
        path: i.path.join(".") || "body",
        message: i.message,
      }));
      logSecurityEvent({
        ...reqSecurityMeta(req),
        eventType: "VALIDATION_FAILED",
        severity: "low",
        outcome: "denied",
        message: "Request body failed schema validation.",
        details: { issueCount: issues.length, firstField: issues[0]?.path },
      });
      return res.status(400).json({
        error: issues[0]?.message || "Invalid request payload.",
        details: issues,
      });
    }
    req.validatedBody = parsed.data;
    next();
  };
}

/**
 * Validates req.params.id to block path traversal or absurd ID lengths.
 */
export function validateSafeIdParam(paramName = "id") {
  return (req, res, next) => {
    const val = req.params?.[paramName];
    if (!val || typeof val !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(val)) {
      return res.status(400).json({ error: `Invalid ${paramName} identifier format.` });
    }
    next();
  };
}

/**
 * Safe error responder that logs diagnostics internally without leaking stack traces or DB internals.
 */
export function sendSafeError(req, res, statusCode = 500, publicMessage = "An internal error occurred.", internalErr = null) {
  if (internalErr) {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "SERVER_ERROR",
      severity: statusCode >= 500 ? "medium" : "low",
      outcome: "failure",
      message: internalErr.message || publicMessage,
    });
  }
  return res.status(statusCode).json({
    error: publicMessage,
    correlationId: req?.correlationId || undefined,
  });
}

// ==========================================
// REUSABLE ZOD SCHEMAS
// ==========================================
export const schemas = {
  signup: z.object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
    email: z.string().trim().email("Valid email address required.").max(160),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password must be at most 128 characters.")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
      .regex(/[0-9]/, "Password must contain at least one digit."),
    role: z.enum(["candidate", "hirer"]).optional().default("candidate"),
    companyName: z.string().trim().max(120).optional(),
  }),

  login: z.object({
    email: z.string().trim().email("Valid email address required.").max(160),
    password: z.string().min(1, "Password is required.").max(128),
  }),

  changePassword: z.object({
    currentPassword: z.string().min(1, "Current password is required.").max(128),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(128)
      .regex(/[A-Z]/, "New password must include an uppercase letter.")
      .regex(/[a-z]/, "New password must include a lowercase letter.")
      .regex(/[0-9]/, "New password must include a digit."),
  }),

  forgotPassword: z.object({
    email: z.string().trim().email("Valid email address required.").max(160),
  }),

  resetPassword: z.object({
    token: z.string().trim().min(10, "Reset token is required.").max(256),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(128)
      .regex(/[A-Z]/, "New password must include an uppercase letter.")
      .regex(/[a-z]/, "New password must include a lowercase letter.")
      .regex(/[0-9]/, "New password must include a digit."),
  }),

  privacyUpdate: z.object({
    resumeVisibility: z.enum(["private", "applied_only", "recruiters"]).optional(),
    allowAiProcessing: z.boolean().optional(),
    profileSearchable: z.boolean().optional(),
  }),

  applicationCreate: z.object({
    jobId: z.string().trim().min(1).max(80),
    coverNote: z.string().trim().max(2500).optional(),
  }),

  jobCreate: z.object({
    title: z.string().trim().min(2).max(120),
    department: z.string().trim().max(80).optional(),
    location: z.string().trim().max(100).optional(),
    workMode: z.string().trim().max(40).optional(),
    employmentType: z.string().trim().max(40).optional(),
    salaryMin: z.union([z.number(), z.string()]).optional(),
    salaryMax: z.union([z.number(), z.string()]).optional(),
    salaryRange: z.string().trim().max(80).optional(),
    experienceLevel: z.string().trim().max(40).optional(),
    summary: z.string().trim().max(4000).optional(),
    description: z.string().trim().max(10000).optional(),
    requiredSkills: z.union([z.array(z.string().max(60)).max(30), z.string().max(1000)]).optional(),
    status: z.enum(["draft", "published", "paused", "closed"]).optional(),
  }),

  applicationStatus: z.object({
    status: z.enum([
      "Applied",
      "Under Review",
      "Shortlisted",
      "Technical Interview",
      "Interview",
      "Offer",
      "Selected",
      "Rejected",
    ]),
    note: z.string().trim().max(1500).optional(),
  }),

  aiFeedback: z.object({
    feature: z.string().trim().min(1).max(80),
    responseId: z.string().trim().max(100).optional(),
    rating: z.number().int().min(1).max(5).optional(),
    helpful: z.boolean().optional(),
    comment: z.string().trim().max(1000).optional(),
  }),
};
