import jwt from "jsonwebtoken";
import crypto from "crypto";

const JWT_ISSUER = process.env.JWT_ISSUER || "talentorbit-api";
const JWT_AUDIENCE = process.env.JWT_AUDIENCE || "talentorbit-client";
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "15m";
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

// Ephemeral per-process CSPRNG fallback strictly for non-production test/dev when .env isn't loaded.
// Never uses a static hardcoded secret literal.
let ephemeralDevSecret = null;

function resolveJwtSecret() {
  const configured = process.env.JWT_SECRET && process.env.JWT_SECRET.trim();
  const isProd = process.env.NODE_ENV === "production";

  if (isProd) {
    if (!configured || configured.length < 32) {
      throw new Error(
        "CRITICAL SECURITY ERROR: JWT_SECRET environment variable must be set (min 32 chars) in production."
      );
    }
    return configured;
  }

  if (configured && configured.length >= 16) {
    return configured;
  }

  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(48).toString("hex");
    console.warn(
      "[SECURITY WARNING] JWT_SECRET missing or short; generated ephemeral process-only development secret."
    );
  }
  return ephemeralDevSecret;
}

function resolveRefreshSecret() {
  const configured = process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }
  // Derive separate signing domain from primary JWT secret via HMAC-SHA256
  return crypto.createHmac("sha256", resolveJwtSecret()).update("talentorbit-refresh-domain-v1").digest("hex");
}

export function hashOpaqueToken(rawToken) {
  return crypto.createHash("sha256").update(String(rawToken || "")).digest("hex");
}

/**
 * Signs a short-lived access token (default 15m) with strict iss/aud/jti claims.
 */
export function signAccessToken(payload) {
  const jti = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex");
  return jwt.sign(
    {
      ...payload,
      type: "access",
      tokenVersion: payload.tokenVersion || 1,
    },
    resolveJwtSecret(),
    {
      expiresIn: JWT_ACCESS_EXPIRES_IN,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      jwtid: jti,
      algorithm: "HS256",
    }
  );
}

/**
 * Signs a rotating refresh token (default 7d) using an isolated refresh key domain.
 */
export function signRefreshToken({ id, tokenVersion = 1, familyId }) {
  const jti = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex");
  return jwt.sign(
    {
      id,
      tokenVersion,
      familyId: familyId || jti,
      type: "refresh",
    },
    resolveRefreshSecret(),
    {
      expiresIn: JWT_REFRESH_EXPIRES_IN,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      jwtid: jti,
      algorithm: "HS256",
    }
  );
}

/**
 * Backward-compatible alias for signAccessToken.
 */
export function signToken(payload) {
  return signAccessToken(payload);
}

/**
 * Verifies access token with explicit algorithm pinning + issuer/audience validation.
 */
export function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, resolveJwtSecret(), {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    if (decoded.type && decoded.type !== "access") return null;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Verifies refresh token strictly against refresh secret & expected type.
 */
export function verifyRefreshToken(token) {
  try {
    const decoded = jwt.verify(token, resolveRefreshSecret(), {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    if (decoded.type !== "refresh" || !decoded.id) return null;
    return decoded;
  } catch {
    return null;
  }
}

export const JWT_CONSTANTS = {
  ACCESS_EXPIRES_IN: JWT_ACCESS_EXPIRES_IN,
  REFRESH_EXPIRES_IN: JWT_REFRESH_EXPIRES_IN,
  ISSUER: JWT_ISSUER,
  AUDIENCE: JWT_AUDIENCE,
};
