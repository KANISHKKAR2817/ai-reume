import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";

import authRoutes from "./routes/authRoutes.js";
import candidateRoutes from "./routes/candidateRoutes.js";
import hirerRoutes from "./routes/hirerRoutes.js";
import sharedRoutes from "./routes/sharedRoutes.js";
import { authenticate, requireRole } from "./middleware/authMiddleware.js";
import {
  sanitizeRequestMiddleware,
  sendSafeError,
} from "./middleware/validationMiddleware.js";
import {
  handleSecureResumeUpload,
  parseWithTimeoutAndBounds,
  sanitizeOriginalFilename,
} from "./middleware/uploadSecurity.js";
import {
  correlationIdMiddleware,
  logSecurityEvent,
  reqSecurityMeta,
} from "./services/securityLogger.js";
import { db } from "./services/db.js";
import { aiOrchestrator, usageTracker } from "./src/ai/index.js";

// Initialize AI usage tracking & cleanup expired persisted tokens at startup
usageTracker.setDbService(db);
db.cleanupExpiredRecords();

const app = express();
const PORT = process.env.PORT || 5001;
const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-flash-latest";
const isProd = process.env.NODE_ENV === "production";

// Disable framework fingerprinting
app.disable("x-powered-by");

// Correlation IDs for all requests
app.use(correlationIdMiddleware);

// Security HTTP Headers via Helmet (CSP, nosniff, Referrer-Policy, Frameguard, HSTS)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https://api.dicebear.com", "https://lh3.googleusercontent.com", "https://avatars.githubusercontent.com"],
        connectSrc: ["'self'", "https://accounts.google.com", "https://www.googleapis.com"],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    frameguard: { action: "deny" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    hsts: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
  })
);

// Explicit CORS Allowlist (never wildcard with credentials)
const configuredOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const ALLOWED_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5001",
  ...configuredOrigins,
]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / non-browser requests (curl, server-to-server, test harness)
      if (!origin) return callback(null, true);
      if (ALLOWED_ORIGINS.has(origin)) return callback(null, true);
      return callback(new Error("CORS_ORIGIN_DENIED"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token", "X-Correlation-ID"],
    exposedHeaders: ["X-Correlation-ID"],
  })
);

// Cookie & bounded body parsing + input prototype/$ sanitization
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(sanitizeRequestMiddleware);

// Enforce socket request timeout (35 seconds)
app.use((req, res, next) => {
  res.setTimeout(35_000, () => {
    if (!res.headersSent) {
      res.status(408).json({ error: "Request timed out.", correlationId: req.correlationId });
    }
  });
  next();
});

// Global API Rate Limiter
const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProd ? 300 : 2000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Rate limit exceeded. Please slow down requests." },
});
app.use("/api", globalApiLimiter);

// Per-user AI endpoint rate limiter (mitigates Gemini cost exhaustion)
const aiUserLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isProd ? 25 : 60,
  keyGenerator: (req) => (req.user?.id ? `usr_${req.user.id}` : ipKeyGenerator(req.ip)),
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "AI_RATE_LIMIT_EXCEEDED",
      severity: "medium",
      outcome: "denied",
      message: "Per-user AI request burst threshold exceeded.",
    });
    res.status(429).json({ error: "AI request quota exceeded for this minute. Please try again shortly." });
  },
});

app.use(
  [
    "/api/candidate/resume/analyze",
    "/api/v1/candidate/resume/analyze",
    "/api/candidate/resume/enhance",
    "/api/v1/candidate/resume/enhance",
    "/api/candidate/orbit-ai/chat",
    "/api/v1/candidate/orbit-ai/chat",
    "/api/candidate/orbit-ai/chat/stream",
    "/api/v1/candidate/orbit-ai/chat/stream",
    "/api/candidate/assistant/chat",
    "/api/v1/candidate/assistant/chat",
    "/api/hirer/screening",
    "/api/v1/hirer/screening",
    "/api/hirer/assistant/chat",
    "/api/v1/hirer/assistant/chat",
    "/api/hirer/orbit-ai/chat",
    "/api/v1/hirer/orbit-ai/chat",
    "/api/hirer/orbit-ai/chat/stream",
    "/api/v1/hirer/orbit-ai/chat/stream",
  ],
  aiUserLimiter
);

// Versioned & Root API Routes
app.use("/api/auth", authRoutes);
app.use("/api/v1/auth", authRoutes);

app.use("/api/candidate", candidateRoutes);
app.use("/api/v1/candidate", candidateRoutes);

app.use("/api/hirer", hirerRoutes);
app.use("/api/v1/hirer", hirerRoutes);

app.use("/api/shared", sharedRoutes);
app.use("/api/v1/shared", sharedRoutes);

// Minimal unauthenticated liveness health check (redacted: no model internals or env diagnostics)
app.get(["/api/health", "/api/v1/health"], (req, res) => {
  res.json({
    ok: true,
    platform: "TalentOrbit",
    status: "operational",
    timestamp: new Date().toISOString(),
  });
});

// Internal AI Health Diagnostics restricted to authenticated Hirer/Admin roles
app.get(
  ["/api/ai/health", "/api/v1/ai/health"],
  authenticate,
  requireRole("hirer", "hirer_admin", "admin"),
  (req, res) => {
    res.json({
      ...aiOrchestrator.getSystemHealth(),
      model: MODEL_NAME,
    });
  }
);

async function extractTextFromFile(file) {
  const safeName = sanitizeOriginalFilename(file.originalname);
  const ext = path.extname(safeName).toLowerCase();

  if (ext === ".pdf" || file.mimetype === "application/pdf") {
    return parseWithTimeoutAndBounds(async () => {
      const data = await pdfParse(file.buffer);
      return data.text;
    });
  }

  if (ext === ".docx" || ext === ".doc") {
    return parseWithTimeoutAndBounds(async () => {
      try {
        const mdResult = await mammoth.convertToMarkdown({ buffer: file.buffer });
        if (mdResult.value && mdResult.value.trim().length > 30) {
          return mdResult.value;
        }
      } catch (_) {}
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      return result.value;
    });
  }

  if (ext === ".txt" || file.mimetype === "text/plain") {
    return parseWithTimeoutAndBounds(async () => file.buffer.toString("utf-8"));
  }

  throw new Error("Unsupported file type. Only PDF, DOCX, DOC, and TXT files are permitted.");
}

// Authenticated, rate-limited, magic-byte-validated /api/review endpoint
app.post(
  ["/api/review", "/api/v1/review"],
  authenticate,
  aiUserLimiter,
  handleSecureResumeUpload("resume"),
  async (req, res) => {
    try {
      let resumeText = req.body.resumeText?.trim() || "";
      const jobDescription = req.body.jobDescription?.trim() || "";

      if (req.file) {
        resumeText = await extractTextFromFile(req.file);
      }

      if (!resumeText || resumeText.length < 50) {
        return res.status(400).json({
          error: "Couldn't find enough resume text. Upload a valid PDF/DOCX/TXT file or paste resume text.",
        });
      }

      if (req.user.role === "candidate") {
        const privacy = db.getUserPrivacy(req.user.id);
        if (privacy && privacy.allowAiProcessing === false) {
          return res.status(403).json({
            error: "AI processing is disabled in your privacy settings.",
          });
        }
      }

      const parsed = await aiOrchestrator.analyzeResume(
        resumeText,
        jobDescription,
        req.user?.profile?.targetRole || "Software Engineer",
        { userId: req.user?.id }
      );

      if (req.user && req.user.role === "candidate" && parsed.overall_score && parsed.documentClassification?.isLikelyResume !== false) {
        const currentProfile = req.user.profile || {};
        db.updateUser(req.user.id, {
          profile: {
            ...currentProfile,
            atsScore: parsed.ats_compatibility?.score || parsed.overall_score,
            lastReviewDate: new Date().toISOString(),
          },
        });
      }

      res.json(parsed);
    } catch (err) {
      return sendSafeError(req, res, 500, "Unable to process resume review request safely.", err);
    }
  }
);

// 404 API fallback
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API endpoint not found.", correlationId: req.correlationId });
});

// Sanitized Error Handling Middleware (CORS, malformed JSON, unexpected errors)
app.use((err, req, res, _next) => {
  if (err?.message === "CORS_ORIGIN_DENIED") {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "CORS_ORIGIN_BLOCKED",
      severity: "medium",
      outcome: "denied",
      message: "Blocked cross-origin request from unauthorized Origin header.",
    });
    return res.status(403).json({ error: "Cross-origin access denied by CORS policy." });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Malformed JSON request payload." });
  }
  return sendSafeError(req, res, err.status || 500, "Internal server error.", err);
});

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMainModule) {
  app.listen(PORT, () => {
    console.log(`✨ TalentOrbit Platform running on http://localhost:${PORT}`);
    console.log(`🔒 Authentication APIs: http://localhost:${PORT}/api/v1/auth`);
    console.log(`💼 Candidate APIs: http://localhost:${PORT}/api/v1/candidate`);
    console.log(`🏢 Hirer APIs: http://localhost:${PORT}/api/v1/hirer`);
  });
}

export { app };
