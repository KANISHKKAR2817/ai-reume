/**
 * Secure File Upload & Document Parsing Validation Middleware
 * - Strict size cap (5MB)
 * - Extension & MIME allowlist (.pdf, .docx, .doc, .txt)
 * - Magic-byte signature verification (prevents spoofed executables / HTML uploads)
 * - Filename sanitization & path traversal defense
 * - Opaque internal file reference IDs (never exposes raw server paths)
 * - Timeout & text-length bounds for PDF/DOCX extraction
 */

import multer from "multer";
import path from "path";
import crypto from "crypto";
import { logSecurityEvent, reqSecurityMeta } from "../services/securityLogger.js";

export const UPLOAD_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_EXTRACTED_TEXT_CHARS = 100_000;
export const PARSE_TIMEOUT_MS = 10_000;

const ALLOWED_EXTENSIONS = new Set([".pdf", ".docx", ".doc", ".txt"]);
const ALLOWED_MIMES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "text/plain",
  "application/octet-stream", // fallback some OS browsers emit; verified strictly by magic bytes + extension
]);

/**
 * Sanitizes original filename to a safe basename (never used directly for filesystem paths).
 */
export function sanitizeOriginalFilename(filename = "resume.pdf") {
  const base = path.basename(String(filename || "resume.pdf"))
    .replace(/[\0<>:"/\\|?*\x00-\x1F]/g, "_")
    .trim();
  if (!base || base === "." || base === "..") return "resume.pdf";
  return base.slice(0, 120);
}

/**
 * Verifies magic-byte signatures against declared extension.
 */
export function verifyFileMagicBytes(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return { valid: false, reason: "Empty file buffer." };
  }

  // Reject HTML/script payloads masquerading as documents
  const headText = buffer.subarray(0, Math.min(512, buffer.length)).toString("utf8").trimStart().toLowerCase();
  if (
    headText.startsWith("<!doctype html") ||
    headText.startsWith("<html") ||
    headText.startsWith("<script") ||
    headText.startsWith("<svg") ||
    headText.startsWith("<?php")
  ) {
    return { valid: false, reason: "Active HTML/SVG/script content is forbidden." };
  }

  // Reject MZ (Windows PE/EXE) and ELF binaries regardless of extension
  if (buffer.length >= 2 && buffer[0] === 0x4d && buffer[1] === 0x5a) {
    return { valid: false, reason: "Executable binaries (PE/EXE) are forbidden." };
  }
  if (buffer.length >= 4 && buffer[0] === 0x7f && buffer[1] === 0x45 && buffer[2] === 0x4c && buffer[3] === 0x46) {
    return { valid: false, reason: "Executable binaries (ELF) are forbidden." };
  }

  if (ext === ".pdf") {
    const header = buffer.subarray(0, 8).toString("latin1");
    if (!header.includes("%PDF-")) {
      return { valid: false, reason: "File content does not match PDF magic header (%PDF-)." };
    }
    return { valid: true };
  }

  if (ext === ".docx") {
    // ZIP/OOXML magic header: PK\x03\x04
    const isZip =
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      (buffer[2] === 0x03 || buffer[2] === 0x05) &&
      (buffer[3] === 0x04 || buffer[3] === 0x06);
    if (!isZip) {
      return { valid: false, reason: "File content does not match DOCX ZIP signature." };
    }
    return { valid: true };
  }

  if (ext === ".doc") {
    // OLE2 Compound File Binary Format: D0 CF 11 E0 A1 B1 1A E1
    const isOle2 =
      buffer.length >= 8 &&
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0;
    if (!isOle2) {
      return { valid: false, reason: "File content does not match legacy DOC binary signature." };
    }
    return { valid: true };
  }

  if (ext === ".txt") {
    // Reject binary blobs containing null bytes in .txt files
    const sample = buffer.subarray(0, Math.min(4096, buffer.length));
    if (sample.includes(0x00)) {
      return { valid: false, reason: "Plaintext upload contains binary null bytes." };
    }
    return { valid: true };
  }

  return { valid: false, reason: "Unsupported file type." };
}

/**
 * Generates an opaque, non-predictable reference ID for audit & download references.
 */
export function generateFileReferenceId() {
  return `doc_${crypto.randomBytes(12).toString("hex")}`;
}

export const secureResumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: UPLOAD_MAX_BYTES,
    files: 1,
    fields: 20,
    parts: 25,
  },
  fileFilter: (req, file, cb) => {
    const safeName = sanitizeOriginalFilename(file.originalname);
    const ext = path.extname(safeName).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error("Unsupported file extension. Only PDF, DOCX, DOC, and TXT resumes are allowed."));
    }
    if (file.mimetype && !ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new Error("Unsupported MIME type for resume upload."));
    }
    file.safeOriginalName = safeName;
    file.safeExtension = ext;
    cb(null, true);
  },
});

/**
 * Express wrapper handling Multer upload + magic-byte validation with safe 400 errors & security logging.
 */
export function handleSecureResumeUpload(fieldName = "resume") {
  const middleware = secureResumeUpload.single(fieldName);
  return (req, res, next) => {
    middleware(req, res, (err) => {
      if (err) {
        logSecurityEvent({
          ...reqSecurityMeta(req),
          eventType: "UPLOAD_REJECTED",
          severity: "medium",
          outcome: "denied",
          message: err.message || "File upload rejected.",
        });
        return res.status(400).json({
          error:
            err.code === "LIMIT_FILE_SIZE"
              ? "Resume file exceeds maximum allowed size of 5MB."
              : err.message || "Invalid file upload.",
        });
      }

      if (req.file) {
        const ext = req.file.safeExtension || path.extname(sanitizeOriginalFilename(req.file.originalname)).toLowerCase();
        const sigCheck = verifyFileMagicBytes(req.file.buffer, ext);
        if (!sigCheck.valid) {
          logSecurityEvent({
            ...reqSecurityMeta(req),
            eventType: "UPLOAD_MAGIC_BYTE_MISMATCH",
            severity: "high",
            outcome: "denied",
            message: sigCheck.reason,
            details: { ext, declaredMime: req.file.mimetype, size: req.file.size },
          });
          return res.status(400).json({
            error: `File security validation failed: ${sigCheck.reason}`,
          });
        }
        req.file.fileReferenceId = generateFileReferenceId();
        req.file.safeOriginalName = sanitizeOriginalFilename(req.file.originalname);
      }
      next();
    });
  };
}

/**
 * Wraps document text extraction with timeout + length truncation bounds to prevent parser DoS.
 */
export async function parseWithTimeoutAndBounds(parseFn) {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("Document parsing timed out.")), PARSE_TIMEOUT_MS);
  });
  try {
    const rawText = await Promise.race([parseFn(), timeoutPromise]);
    clearTimeout(timeoutId);
    const cleaned = String(rawText || "").replace(/\0/g, "").trim();
    return cleaned.slice(0, MAX_EXTRACTED_TEXT_CHARS);
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}
