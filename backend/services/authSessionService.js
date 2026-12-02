/**
 * Authentication Session, Cookie, CSRF & Refresh Token Rotation Service
 */

import crypto from "crypto";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashOpaqueToken,
  JWT_CONSTANTS,
} from "../config/jwt.js";
import { db } from "./db.js";
import { AUTH_COOKIE_NAMES } from "../middleware/authMiddleware.js";
import { logSecurityEvent, reqSecurityMeta } from "./securityLogger.js";

const ACCESS_MAX_AGE_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function cookieOptions(maxAge, { httpOnly = true, path = "/" } = {}) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly,
    secure: isProd,
    sameSite: "lax",
    path,
    maxAge,
  };
}

/**
 * Issues access + rotating refresh + CSRF cookies and returns sanitized session payload.
 */
export function issueAuthSession(res, req, user, extraPayload = {}) {
  const safeUser = db.sanitizeUser(user);
  const tokenVersion = user.tokenVersion || 1;
  const familyId = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex");

  const accessToken = signAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
    companyId: user.companyId || null,
    tokenVersion,
  });

  const refreshToken = signRefreshToken({
    id: user.id,
    tokenVersion,
    familyId,
  });

  const csrfToken = crypto.randomBytes(24).toString("hex");

  db.storeRefreshToken({
    tokenHash: hashOpaqueToken(refreshToken),
    userId: user.id,
    familyId,
    expiresAt: Date.now() + REFRESH_MAX_AGE_MS,
    userAgent: req?.headers?.["user-agent"] || "",
    ip: req?.ip || "",
  });

  res.cookie(AUTH_COOKIE_NAMES.ACCESS, accessToken, cookieOptions(ACCESS_MAX_AGE_MS, { httpOnly: true, path: "/" }));
  res.cookie(AUTH_COOKIE_NAMES.REFRESH, refreshToken, cookieOptions(REFRESH_MAX_AGE_MS, { httpOnly: true, path: "/api" }));
  res.cookie(AUTH_COOKIE_NAMES.CSRF, csrfToken, cookieOptions(REFRESH_MAX_AGE_MS, { httpOnly: false, path: "/" }));

  return {
    token: accessToken,
    accessToken,
    expiresIn: JWT_CONSTANTS.ACCESS_EXPIRES_IN,
    csrfToken,
    user: safeUser,
    ...extraPayload,
  };
}

/**
 * Clears auth & CSRF cookies on logout or revocation.
 */
export function clearAuthCookies(res) {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie(AUTH_COOKIE_NAMES.ACCESS, { httpOnly: true, secure: isProd, sameSite: "lax", path: "/" });
  res.clearCookie(AUTH_COOKIE_NAMES.REFRESH, { httpOnly: true, secure: isProd, sameSite: "lax", path: "/api" });
  res.clearCookie(AUTH_COOKIE_NAMES.CSRF, { httpOnly: false, secure: isProd, sameSite: "lax", path: "/" });
}

/**
 * Rotates refresh token safely with reuse detection.
 */
export function rotateRefreshSession(req, res) {
  const rawRefresh = req.cookies?.[AUTH_COOKIE_NAMES.REFRESH];
  if (!rawRefresh) {
    return { status: 401, body: { error: "No refresh session found. Please sign in." } };
  }

  const decoded = verifyRefreshToken(rawRefresh);
  if (!decoded) {
    clearAuthCookies(res);
    return { status: 401, body: { error: "Invalid or expired refresh token." } };
  }

  const tokenHash = hashOpaqueToken(rawRefresh);
  const stored = db.findRefreshToken(tokenHash);

  if (!stored) {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      userId: decoded.id,
      eventType: "UNKNOWN_REFRESH_TOKEN",
      severity: "high",
      outcome: "denied",
      message: "Unrecognized refresh token presented.",
    });
    clearAuthCookies(res);
    return { status: 401, body: { error: "Refresh session not found." } };
  }

  if (stored.revoked) {
    // Replay / theft detection: revoke entire token family
    db.revokeTokenFamily(stored.familyId);
    db.revokeAllUserSessions(stored.userId);
    logSecurityEvent({
      ...reqSecurityMeta(req),
      userId: stored.userId,
      eventType: "REFRESH_TOKEN_REUSE_DETECTED",
      severity: "critical",
      outcome: "denied",
      message: "Revoked refresh token reused; entire session family invalidated.",
    });
    clearAuthCookies(res);
    return { status: 401, body: { error: "Session compromised or expired. All sessions revoked; please sign in." } };
  }

  if (stored.expiresAt <= Date.now()) {
    clearAuthCookies(res);
    return { status: 401, body: { error: "Refresh session expired. Please sign in." } };
  }

  const user = db.findUserById(stored.userId);
  if (!user || (user.status && user.status !== "active")) {
    db.revokeTokenFamily(stored.familyId);
    clearAuthCookies(res);
    return { status: 401, body: { error: "Account unavailable." } };
  }

  const currentVersion = user.tokenVersion || 1;
  if ((decoded.tokenVersion || 1) !== currentVersion) {
    db.revokeTokenFamily(stored.familyId);
    clearAuthCookies(res);
    return { status: 401, body: { error: "Session invalidated after security change." } };
  }

  const nextRefresh = signRefreshToken({
    id: user.id,
    tokenVersion: currentVersion,
    familyId: stored.familyId,
  });
  const nextRefreshHash = hashOpaqueToken(nextRefresh);
  db.revokeRefreshToken(tokenHash, nextRefreshHash);
  db.storeRefreshToken({
    tokenHash: nextRefreshHash,
    userId: user.id,
    familyId: stored.familyId,
    expiresAt: Date.now() + REFRESH_MAX_AGE_MS,
    userAgent: req?.headers?.["user-agent"] || "",
    ip: req?.ip || "",
  });

  const accessToken = signAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
    companyId: user.companyId || null,
    tokenVersion: currentVersion,
  });
  const csrfToken = crypto.randomBytes(24).toString("hex");

  res.cookie(AUTH_COOKIE_NAMES.ACCESS, accessToken, cookieOptions(ACCESS_MAX_AGE_MS, { httpOnly: true, path: "/" }));
  res.cookie(AUTH_COOKIE_NAMES.REFRESH, nextRefresh, cookieOptions(REFRESH_MAX_AGE_MS, { httpOnly: true, path: "/api" }));
  res.cookie(AUTH_COOKIE_NAMES.CSRF, csrfToken, cookieOptions(REFRESH_MAX_AGE_MS, { httpOnly: false, path: "/" }));

  return {
    status: 200,
    body: {
      token: accessToken,
      accessToken,
      expiresIn: JWT_CONSTANTS.ACCESS_EXPIRES_IN,
      csrfToken,
      user: db.sanitizeUser(user),
    },
  };
}
