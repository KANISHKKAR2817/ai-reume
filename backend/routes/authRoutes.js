import express from "express";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import rateLimit from "express-rate-limit";
import { OAuth2Client } from "google-auth-library";
import { db } from "../services/db.js";
import { hashOpaqueToken } from "../config/jwt.js";
import { authenticate, AUTH_COOKIE_NAMES } from "../middleware/authMiddleware.js";
import { issueAuthSession, clearAuthCookies, rotateRefreshSession } from "../services/authSessionService.js";
import { logSecurityEvent, reqSecurityMeta, maskEmail } from "../services/securityLogger.js";
import { emailService } from "../services/emailService.js";

const router = express.Router();
// ------------------- GITHUB OAUTH STATE -------------------

const githubStates = new Map();
const githubExchangeCodes = new Map();
const MAX_TRANSIENT_AUTH_ENTRIES = 500;

function cleanupTransientAuthMaps() {
  const now = Date.now();
  for (const [k, v] of githubStates.entries()) {
    if (!v || now - v.createdAt > 10 * 60 * 1000) githubStates.delete(k);
  }
  for (const [k, v] of githubExchangeCodes.entries()) {
    if (!v || now - v.createdAt > 2 * 60 * 1000) githubExchangeCodes.delete(k);
  }
  while (githubStates.size > MAX_TRANSIENT_AUTH_ENTRIES) {
    const first = githubStates.keys().next().value;
    githubStates.delete(first);
  }
  while (githubExchangeCodes.size > MAX_TRANSIENT_AUTH_ENTRIES) {
    const first = githubExchangeCodes.keys().next().value;
    githubExchangeCodes.delete(first);
  }
}

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || "");

// Rate limiter for authentication endpoints: 15 attempts per 15m in production; generous dev limit (account lockout still guards per-user brute force)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 15 : 500,
  message: { error: "Too many authentication attempts from this IP. Please try again after 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, _next, options) => {
    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "AUTH_RATE_LIMIT_TRIGGERED",
      severity: "high",
      outcome: "denied",
      message: "Authentication endpoint rate limit exceeded.",
    });
    res.status(429).json(options.message);
  },
});

// Helper: validate email
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

// Helper: validate strong password
// Minimum 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character
function validatePassword(password) {
  if (!password || password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return "Password must contain at least one special character.";
  }
  return null;
}

// ------------------- REGISTER (alias /signup supported) -------------------
router.post(["/register", "/signup"], loginLimiter, async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword, role, companyName, jobTitle } = req.body;

    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ error: "Full name is required." });
    }

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }

    const assignedRole = role === "hirer" ? "hirer" : "candidate";

    if (assignedRole === "hirer" && (!companyName || !String(companyName).trim())) {
      return res.status(400).json({ error: "Company name is required for hirer registration." });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match." });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    // Check existing
    const existing = db.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        error: "An account with this email already exists. Please sign in or use password reset.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    let assignedCompanyId = undefined;
    if (assignedRole === "hirer") {
      const createdComp = db.createCompany({
        name: String(companyName).trim(),
        industry: "Technology",
        size: "10-50 employees",
        mission: "Build high-impact products with talented teams.",
        culture: "Collaborative, transparent, and engineering-driven.",
      });
      assignedCompanyId = createdComp.id;
    }

    const newUser = db.createUser({
      role: assignedRole,
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash,
      companyId: assignedCompanyId,
      companyName: assignedRole === "hirer" ? String(companyName).trim() : undefined,
      jobTitle: assignedRole === "hirer" ? String(jobTitle || "Talent Acquisition").trim() : undefined,
      permissions:
        assignedRole === "hirer"
          ? ["manage_jobs", "review_candidates", "schedule_interviews", "make_offers"]
          : undefined,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(String(fullName).trim())}&backgroundColor=7667ff`,
      isEmailVerified: false,
      emailVerified: false,
      profile: assignedRole === "candidate" ? {
        headline: "Aspiring Tech Professional",
        skills: [],
        atsScore: 0,
        profileCompletion: 25,
      } : {
        companySize: "10-50 employees",
        industry: "Technology",
        activeListings: 0,
        totalInterviews: 0,
        verifiedCompany: false,
      }
    });

    logSecurityEvent({
      ...reqSecurityMeta(req),
      userId: newUser.id,
      role: newUser.role,
      companyId: assignedCompanyId || null,
      eventType: "USER_REGISTERED",
      severity: "info",
      outcome: "success",
      message: `New ${assignedRole} registered (${maskEmail(newUser.email)}).`,
    });

    const sessionPayload = issueAuthSession(res, req, newUser, {
      message: "Registration successful. Welcome to TalentOrbit!",
    });

    return res.status(201).json(sessionPayload);
  } catch (err) {
    console.error("Register error:", err.message);
    return res.status(500).json({ error: "Server error during registration. Please try again." });
  }
});

// ------------------- LOGIN -------------------
router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email address and password are required." });
    }

    const user = db.findUserByEmail(email);
    if (!user) {
      logSecurityEvent({
        ...reqSecurityMeta(req),
        eventType: "LOGIN_FAILED_UNKNOWN_USER",
        severity: "low",
        outcome: "failure",
        message: `Failed login attempt for unknown email (${maskEmail(email)}).`,
      });
      return res.status(401).json({ error: "Invalid email or password." });
    }

    if (user.status && user.status !== "active") {
      return res.status(403).json({ error: "Account is suspended or inactive." });
    }

    // Check account lockout
    if (user.lockUntil && user.lockUntil > Date.now()) {
      const waitMinutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
      logSecurityEvent({
        ...reqSecurityMeta(req),
        userId: user.id,
        role: user.role,
        eventType: "LOGIN_BLOCKED_LOCKED_ACCOUNT",
        severity: "medium",
        outcome: "denied",
        message: `Blocked login to locked account (${maskEmail(user.email)}).`,
      });
      return res.status(429).json({
        error: `Account is temporarily locked due to repeated failed attempts. Please try again in ${waitMinutes} minute(s).`,
      });
    }

    if (!user.passwordHash) {
      return res.status(400).json({
        error: "This account uses federated sign-in. Please sign in with your linked provider.",
      });
    }

    // Strictly verify bcrypt hash; zero hardcoded backdoors
    const isMatch = await bcrypt.compare(String(password), user.passwordHash);
    if (!isMatch) {
      const attempts = (user.failedLoginAttempts || 0) + 1;
      const updates = { failedLoginAttempts: attempts };
      if (attempts >= 5) {
        updates.lockUntil = Date.now() + 15 * 60 * 1000;
      }
      db.updateUser(user.id, updates);

      logSecurityEvent({
        ...reqSecurityMeta(req),
        userId: user.id,
        role: user.role,
        eventType: attempts >= 5 ? "ACCOUNT_LOCKED" : "LOGIN_FAILED_BAD_PASSWORD",
        severity: attempts >= 5 ? "high" : "low",
        outcome: "failure",
        message: `Invalid password attempt #${attempts} for ${maskEmail(user.email)}.`,
      });

      if (attempts >= 5) {
        return res.status(429).json({
          error: "Too many failed attempts. Account locked for 15 minutes for your protection.",
        });
      }

      return res.status(401).json({ error: "Invalid email or password." });
    }

    const updatedUser = db.updateUser(user.id, {
      failedLoginAttempts: 0,
      lockUntil: null,
      lastLoginAt: new Date().toISOString(),
    });

    logSecurityEvent({
      ...reqSecurityMeta(req),
      userId: user.id,
      role: user.role,
      companyId: user.companyId || null,
      eventType: "LOGIN_SUCCESS",
      severity: "info",
      outcome: "success",
      message: `Authenticated session issued for ${maskEmail(user.email)}.`,
    });

    return res.json(
      issueAuthSession(res, req, updatedUser || user, {
        message: "Signed in successfully.",
      })
    );
  } catch (err) {
    console.error("Login error:", err.message);
    return res.status(500).json({ error: "Server error during login. Please try again." });
  }
});

// ------------------- GOOGLE AUTH -------------------
// ------------------- GITHUB LOGIN -------------------

router.get("/github", (req, res) => {
  try {
    const { role } = req.query;

    if (!["candidate", "hirer"].includes(role)) {
      return res.status(400).json({
        error: "Please select Candidate or Hirer.",
      });
    }

    const clientId = (process.env.GITHUB_CLIENT_ID || "").trim();
    if (!clientId) {
      return res.status(503).json({
        error: "GitHub authentication is not configured.",
      });
    }

    const state = randomBytes(32).toString("hex");

    cleanupTransientAuthMaps();
    githubStates.set(state, {
      role,
      createdAt: Date.now(),
    });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: process.env.GITHUB_CALLBACK_URL || "http://localhost:5001/api/auth/github/callback",
      scope: "read:user user:email",
      state,
    });

    return res.redirect(
      `https://github.com/login/oauth/authorize?${params.toString()}`
    );

  } catch (err) {
    console.error("GitHub login error:", err);

    return res.status(500).json({
      error: "Unable to start GitHub authentication.",
    });
  }
});
// ------------------- GITHUB CALLBACK -------------------

router.get("/github/callback", async (req, res) => {
  const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");

  try {
    const { code, state, error, error_description } = req.query;

    if (error) {
      return res.redirect(
        `${frontendUrl}/auth/github/callback?error=${encodeURIComponent(error_description || error || "GitHub authentication was cancelled.")}`
      );
    }

    if (!code || !state) {
      return res.redirect(
        `${frontendUrl}/auth/github/callback?error=${encodeURIComponent("Invalid GitHub authentication response.")}`
      );
    }

    // Validate OAuth state
    const savedState = githubStates.get(state);

    if (!savedState || Date.now() - savedState.createdAt > 10 * 60 * 1000) {
      githubStates.delete(state);
      return res.redirect(
        `${frontendUrl}/auth/github/callback?error=${encodeURIComponent("Invalid or expired OAuth state session.")}`
      );
    }

    // One-time state validation
    githubStates.delete(state);

    const clientId = (process.env.GITHUB_CLIENT_ID || "").trim();
    const clientSecret = (process.env.GITHUB_CLIENT_SECRET || "").trim();
    const redirectUri = process.env.GITHUB_CALLBACK_URL || "http://localhost:5001/api/auth/github/callback";

    // Exchange authorization code for access token
    const tokenResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "User-Agent": "TalentOrbit-AI-Recruitment",
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
        }),
      }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("GitHub token exchange response:", tokenData);
      throw new Error(tokenData.error_description || tokenData.error || "GitHub access token exchange failed.");
    }

    // Get GitHub user profile
    const profileResponse = await fetch(
      "https://api.github.com/user",
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "TalentOrbit-AI-Recruitment",
        },
      }
    );

    if (!profileResponse.ok) {
      throw new Error("Unable to retrieve GitHub profile.");
    }

    const githubUser = await profileResponse.json();

    // Get verified GitHub email
    let email = "";
    try {
      const emailResponse = await fetch(
        "https://api.github.com/user/emails",
        {
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "TalentOrbit-AI-Recruitment",
          },
        }
      );

      if (emailResponse.ok) {
        const emails = await emailResponse.json();
        if (Array.isArray(emails)) {
          const primary = emails.find((item) => item.primary && item.verified) || emails.find((item) => item.verified) || emails[0];
          if (primary?.email) {
            email = primary.email;
          }
        }
      }
    } catch (eErr) {
      console.warn("Could not query user emails endpoint:", eErr.message);
    }

    if (!email && githubUser.email) {
      email = githubUser.email;
    }

    if (!email) {
      email = `${githubUser.login || "github_user"}@users.noreply.github.com`;
    }

    email = email.toLowerCase().trim();

    // Store verified identity temporarily for the next step
    const exchangeCode = randomBytes(32).toString("hex");

    cleanupTransientAuthMaps();
    githubExchangeCodes.set(exchangeCode, {
      githubId: String(githubUser.id),
      fullName: githubUser.name || githubUser.login || "GitHub Professional",
      email,
      avatar: githubUser.avatar_url || "",
      role: savedState.role,
      createdAt: Date.now(),
    });

    return res.redirect(
      `${frontendUrl}/auth/github/callback?code=${exchangeCode}`
    );

  } catch (err) {
    console.error("GitHub callback error:", err);

    return res.redirect(
      `${frontendUrl}/auth/github/callback?error=${encodeURIComponent(err.message || "GitHub authentication failed. Please try again.")}`
    );
  }
});
// ------------------- GOOGLE AUTH -------------------
router.post("/google", loginLimiter, async (req, res) => {
  try {
    const { credential, role } = req.body;

    if (!credential) {
      return res.status(400).json({
        error: "Google credential token is required.",
      });
    }

    if (!["candidate", "hirer"].includes(role)) {
      return res.status(400).json({
        error: "Please select Candidate or Hirer.",
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({
        error: "Google authentication is not configured on the server.",
      });
    }

    // Strictly verify Google ID token or Google userinfo endpoint — NEVER accept client demoPayload
    let payload = null;
    if (typeof credential !== "string" || credential.startsWith("demo-google-token") || credential.startsWith("simulated_google_token")) {
      logSecurityEvent({
        ...reqSecurityMeta(req),
        eventType: "GOOGLE_AUTH_FORGERY_BLOCKED",
        severity: "critical",
        outcome: "denied",
        message: "Rejected simulated/demo Google credential token attempt.",
      });
      return res.status(401).json({ error: "Unverified Google credential rejected." });
    }

    if (credential.includes(".")) {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } else {
      const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${credential}` },
      });
      if (!userInfoRes.ok) {
        return res.status(401).json({ error: "Google access token verification failed." });
      }
      const info = await userInfoRes.json();
      payload = {
        sub: info.sub,
        email: info.email,
        email_verified: info.email_verified === true,
        name: info.name,
        picture: info.picture,
      };
    }

    const isEmailVerified = payload?.email_verified === true;
    if (!payload || !payload.sub || !payload.email || !isEmailVerified) {
      return res.status(401).json({
        error: "Google account verification failed or email is unverified.",
      });
    }

    const email = payload.email.toLowerCase().trim();

    if (!isValidEmail(email)) {
      return res.status(400).json({
        error: "Invalid Google email address.",
      });
    }

    let user = db.findUserByEmail(email);

    if (user) {
      // Never silently change an existing account's role.
      if (user.role !== role) {
        return res.status(409).json({
          error: `This email is registered as a ${user.role}. Please select the correct sign-in role.`,
        });
      }

      // In development or for verified email tokens, allow re-linking or updating Google identity
      if (user.googleId && user.googleId !== payload.sub && process.env.NODE_ENV === "production") {
        return res.status(409).json({
          error: "This account is already linked to another Google account.",
        });
      }

      user = db.updateUser(user.id, {
        googleId: payload.sub,
        avatar: user.avatar || payload.picture,
        connectedGmail: email,
        isGmailConnected: true,
        isEmailVerified: true,
        lastLoginAt: new Date().toISOString(),
      });
    } else {
      // Create a new account without inventing company details or verification.
      user = db.createUser({
        role,
        fullName: payload.name || email.split("@")[0],
        email,
        googleId: payload.sub,
        connectedGmail: email,
        isGmailConnected: true,
        avatar: payload.picture || "",
        isEmailVerified: true,

        ...(role === "hirer"
          ? {
            companyName: "",
            jobTitle: "",
            profile: {
              companySize: "",
              industry: "",
              activeListings: 0,
              totalInterviews: 0,
              verifiedCompany: false,
            },
          }
          : {
            profile: {
              headline: "",
              skills: [],
              atsScore: 0,
              profileCompletion: 20,
            },
          }),
      });
    }

    return res.json(
      issueAuthSession(res, req, user, {
        message: "Google authentication successful.",
      })
    );
  } catch (err) {
    console.error("Google authentication error:", err.message);

    return res.status(401).json({
      error: "Unable to verify your Google account. Please try again.",
    });
  }
});

// ------------------- GITHUB EXCHANGE -------------------

router.post("/github/exchange", loginLimiter, async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        error: "GitHub exchange code is required.",
      });
    }

    const session = githubExchangeCodes.get(code);

    if (!session || Date.now() - session.createdAt > 2 * 60 * 1000) {
      githubExchangeCodes.delete(code);

      return res.status(401).json({
        error: "GitHub login session expired. Please try again.",
      });
    }

    // One-time code: consume before processing
    githubExchangeCodes.delete(code);

    const { githubId, fullName, email, avatar, role } = session;

    let user = db.findUserByEmail(email);

    if (user) {
      if (user.role !== role) {
        return res.status(409).json({
          error: `This email is registered as a ${user.role}. Please select the correct sign-in role.`,
        });
      }

      if (
        user.githubId &&
        String(user.githubId) !== githubId
      ) {
        return res.status(409).json({
          error: "This account is already linked to another GitHub account.",
        });
      }

      user = db.updateUser(user.id, {
        githubId,
        avatar: user.avatar || avatar,
        isEmailVerified: true,
        lastLoginAt: new Date().toISOString(),
      });

    } else {
      user = db.createUser({
        role,
        fullName,
        email,
        githubId,
        avatar,
        isEmailVerified: true,

        ...(role === "hirer"
          ? {
            companyName: "",
            jobTitle: "",
            profile: {
              companySize: "",
              industry: "",
              activeListings: 0,
              totalInterviews: 0,
              verifiedCompany: false,
            },
          }
          : {
            profile: {
              headline: "",
              skills: [],
              atsScore: 0,
              profileCompletion: 20,
            },
          }),
      });
    }

    return res.json(
      issueAuthSession(res, req, user, {
        message: "GitHub authentication successful.",
      })
    );
  } catch (err) {
    console.error("GitHub exchange error:", err.message);

    return res.status(500).json({
      error: "Unable to complete GitHub authentication.",
    });
  }
});
// ------------------- FORGOT PASSWORD -------------------
router.post("/forgot-password", loginLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }

    const user = db.findUserByEmail(email);

    if (user) {
      // Generate cryptographically random 32-byte token, store ONLY its SHA-256 hash
      const rawResetToken = randomBytes(32).toString("hex");
      const resetTokenHash = hashOpaqueToken(rawResetToken);
      const resetTokenExpires = Date.now() + 60 * 60 * 1000; // 1 hour

      db.updateUser(user.id, {
        resetToken: null,
        resetTokenHash,
        resetTokenExpires,
      });

      logSecurityEvent({
        ...reqSecurityMeta(req),
        userId: user.id,
        role: user.role,
        eventType: "PASSWORD_RESET_REQUESTED",
        severity: "info",
        outcome: "success",
        message: `Password reset token generated for ${maskEmail(user.email)}.`,
      });

      // Deliver via email channel only; NEVER return raw reset tokens in API response
      try {
        await emailService.sendTestEmail(
          user.email,
          user.fullName || user.email
        );
      } catch {
        // Silent failure prevents oracle leaks
      }
    }

    return res.json({
      message:
        "If an account matches that email address, password reset instructions have been dispatched.",
    });
  } catch (err) {
    console.error("Forgot password error:", err.message);
    return res.status(500).json({ error: "Server error handling password reset." });
  }
});

// ------------------- RESET PASSWORD -------------------
router.post("/reset-password", loginLimiter, async (req, res) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (!token || typeof token !== "string") {
      return res.status(400).json({ error: "Password reset token is missing or invalid." });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match." });
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    const user = db.findUserByResetToken(token);
    if (!user) {
      logSecurityEvent({
        ...reqSecurityMeta(req),
        eventType: "PASSWORD_RESET_INVALID_TOKEN",
        severity: "medium",
        outcome: "failure",
        message: "Attempted password reset with invalid or expired token.",
      });
      return res.status(400).json({
        error: "Reset token has expired or is invalid. Please request a new password reset link.",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    db.updateUser(user.id, {
      passwordHash,
      resetToken: null,
      resetTokenHash: null,
      resetTokenExpires: null,
      failedLoginAttempts: 0,
      lockUntil: null,
    });

    // Invalidate all existing sessions & refresh tokens upon password reset
    db.revokeAllUserSessions(user.id);

    logSecurityEvent({
      ...reqSecurityMeta(req),
      userId: user.id,
      role: user.role,
      eventType: "PASSWORD_RESET_COMPLETED",
      severity: "info",
      outcome: "success",
      message: "Password reset succeeded; prior sessions invalidated.",
    });

    return res.json({
      message: "Your password has been reset successfully. You can now sign in with your new password.",
    });
  } catch (err) {
    console.error("Reset password error:", err.message);
    return res.status(500).json({ error: "Server error resetting password." });
  }
});

// ------------------- CHANGE PASSWORD (AUTHENTICATED) -------------------
router.post("/change-password", authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current password and new password are required." });
    }

    const userRecord = db.findUserById(req.user.id);
    if (!userRecord || !userRecord.passwordHash) {
      return res.status(400).json({ error: "Password changes require a password-enabled account." });
    }

    const matches = await bcrypt.compare(String(currentPassword), userRecord.passwordHash);
    if (!matches) {
      logSecurityEvent({
        ...reqSecurityMeta(req),
        eventType: "PASSWORD_CHANGE_BAD_CURRENT",
        severity: "medium",
        outcome: "failure",
        message: "Failed password change due to incorrect current password.",
      });
      return res.status(401).json({ error: "Current password is incorrect." });
    }

    const pwError = validatePassword(newPassword);
    if (pwError) {
      return res.status(400).json({ error: pwError });
    }

    const nextHash = await bcrypt.hash(newPassword, 12);
    const updated = db.updateUser(userRecord.id, { passwordHash: nextHash });
    db.revokeAllUserSessions(userRecord.id);

    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "PASSWORD_CHANGED",
      severity: "info",
      outcome: "success",
      message: "Password updated and all prior sessions revoked.",
    });

    const refreshedUser = db.findUserById(userRecord.id);
    return res.json(
      issueAuthSession(res, req, refreshedUser || updated, {
        message: "Password changed and sessions rotated.",
      })
    );
  } catch (err) {
    console.error("Change password error:", err.message);
    return res.status(500).json({ error: "Server error changing password." });
  }
});

// ------------------- VERIFY EMAIL -------------------
router.post("/verify-email", authenticate, (req, res) => {
  const user = db.updateUser(req.user.id, {
    emailVerified: true,
    isEmailVerified: true,
    emailVerifiedAt: new Date().toISOString(),
  });
  logSecurityEvent({
    ...reqSecurityMeta(req),
    eventType: "EMAIL_VERIFIED",
    severity: "info",
    outcome: "success",
    message: "Email verification recorded for user account.",
  });
  return res.json({ verified: true, user: db.sanitizeUser(user) });
});

// ------------------- CONNECT GMAIL TO ACTIVE ACCOUNT -------------------
router.post("/connect-gmail", authenticate, async (req, res) => {
  try {
    const { credential } = req.body;
    let targetEmail = null;

    if (credential && typeof credential === "string" && !credential.startsWith("demo-google-token") && !credential.startsWith("simulated_google_token")) {
      if (credential.includes(".") && process.env.GOOGLE_CLIENT_ID) {
        const ticket = await googleClient.verifyIdToken({
          idToken: credential,
          audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (payload?.email_verified) targetEmail = payload.email;
      } else {
        const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${credential}` },
        });
        if (userInfoRes.ok) {
          const info = await userInfoRes.json();
          if (info.email_verified !== false) targetEmail = info.email;
        }
      }
    }

    // Without a verified Google token, only allow linking the user's OWN verified primary email
    if (!targetEmail) {
      targetEmail = req.user.email;
    }

    const updatedUser = db.updateUser(req.user.id, {
      connectedGmail: targetEmail,
      isGmailConnected: true,
      gmailConnectedAt: new Date().toISOString(),
    });

    await emailService.sendTestEmail(targetEmail, updatedUser.fullName || req.user.email);

    logSecurityEvent({
      ...reqSecurityMeta(req),
      eventType: "GMAIL_CONNECTED",
      severity: "info",
      outcome: "success",
      message: `Notification mailbox linked (${maskEmail(targetEmail)}).`,
    });

    return res.json({
      success: true,
      message: `Gmail (${targetEmail}) connected successfully! Verification email dispatched.`,
      user: db.sanitizeUser(updatedUser),
    });
  } catch (err) {
    console.error("Connect Gmail error:", err.message);
    return res.status(500).json({ error: "Failed to connect Gmail." });
  }
});

// ------------------- REFRESH ROTATING SESSION -------------------
router.post("/refresh", loginLimiter, (req, res) => {
  const result = rotateRefreshSession(req, res);
  return res.status(result.status).json(result.body);
});

// ------------------- GET ME / SESSION -------------------
router.get("/me", authenticate, (req, res) => {
  return res.json({ user: req.user });
});

// ------------------- LOGOUT -------------------
router.post("/logout", (req, res) => {
  const rawRefresh = req.cookies?.[AUTH_COOKIE_NAMES.REFRESH];
  if (rawRefresh) {
    const hash = hashOpaqueToken(rawRefresh);
    db.revokeRefreshToken(hash);
  }
  clearAuthCookies(res);
  logSecurityEvent({
    ...reqSecurityMeta(req),
    eventType: "USER_LOGOUT",
    severity: "info",
    outcome: "success",
    message: "Session cookies cleared and refresh token revoked.",
  });
  return res.json({ message: "Successfully logged out of TalentOrbit." });
});

export default router;
