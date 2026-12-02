import express from "express";
import {
  authenticate,
  requireRole,
  assertCandidateOwnership,
} from "../middleware/authMiddleware.js";
import {
  pickAllowedFields,
  validateSafeIdParam,
  sendSafeError,
} from "../middleware/validationMiddleware.js";
import { db } from "../services/db.js";
import { emailService } from "../services/emailService.js";
import { feedbackEngine, ALLOWED_FEEDBACK_RATINGS, retrievalEngine } from "../src/ai/index.js";

const router = express.Router();
router.use(authenticate);

// 1. Notifications (Owner-Scoped)
router.get("/notifications", (req, res) => {
  const notifs = db.getNotifications(req.user.id);
  return res.json({
    notifications: notifs,
    unreadCount: notifs.filter((n) => !n.isRead).length,
  });
});

router.patch("/notifications/:id/read", validateSafeIdParam("id"), (req, res) => {
  const notif = db.getNotificationById(req.params.id);
  if (!notif) return res.status(404).json({ error: "Notification not found." });
  if (!assertCandidateOwnership(req, notif.userId, "notification", notif.id)) {
    return res.status(403).json({ error: "Forbidden: Cannot modify another user's notification." });
  }
  const updated = db.markNotificationRead(req.params.id);
  return res.json({ notification: updated });
});

router.post("/notifications/read-all", (req, res) => {
  db.markAllNotificationsRead(req.user.id);
  return res.json({ message: "All notifications marked as read." });
});

// 2. Audit Logs (Restricted to Hirer/Admin Portal; candidates forbidden)
router.get("/audit-logs", requireRole("hirer", "hirer_admin", "admin"), (req, res) => {
  const logs = db.getAuditLogs();
  const scoped =
    req.user.role === "admin"
      ? logs
      : logs.filter((l) => !l.companyId || l.companyId === (req.user.companyId || "comp-1") || l.actor === req.user.fullName);
  return res.json({ auditLogs: scoped });
});

// 3. User Settings (Mass-Assignment Protected)
router.get("/settings", (req, res) => {
  const user = db.findUserById(req.user.id);
  const settings = user.settings || {
    emailNotifications: true,
    applicationStatusAlerts: true,
    aiJobRecommendations: true,
    darkModeDefault: true,
    dataRetentionDays: 365,
    anonymousReviewMode: false,
  };
  return res.json({ settings });
});

router.put("/settings", (req, res) => {
  const safeSettings = pickAllowedFields(req.body, [
    "emailNotifications",
    "applicationStatusAlerts",
    "aiJobRecommendations",
    "darkModeDefault",
    "dataRetentionDays",
    "anonymousReviewMode",
  ]);
  const user = db.findUserById(req.user.id);
  const updatedSettings = { ...(user.settings || {}), ...safeSettings };
  db.updateUser(user.id, { settings: updatedSettings });
  return res.json({ message: "Settings saved successfully.", settings: updatedSettings });
});

// 4. Gmail Integration & Dispatch (Restricted to User's Verified Mailbox)
router.get("/gmail/status", (req, res) => {
  const user = db.findUserById(req.user.id);
  const isGmail = Boolean(
    user?.isGmailConnected ||
    user?.connectedGmail ||
    user?.googleId ||
    (user?.email && user.email.toLowerCase().includes("@gmail.com"))
  );
  const connectedEmail = user?.connectedGmail || (user?.email?.toLowerCase().includes("@gmail.com") ? user.email : null);
  const status = emailService.getStatus();

  return res.json({
    isGmailConnected: isGmail,
    connectedEmail: connectedEmail,
    gmailServiceStatus: status,
  });
});

router.post("/gmail/test-email", async (req, res) => {
  try {
    const user = db.findUserById(req.user.id);
    // Security guard: disallow dispatching emails to arbitrary third-party recipients supplied in req.body
    const targetEmail = user?.connectedGmail || user?.email;
    if (!targetEmail) {
      return res.status(400).json({ error: "No verified user email address on file." });
    }
    const result = await emailService.sendTestEmail(targetEmail, user?.fullName || "TalentOrbit User");
    return res.json({
      success: true,
      message: `Test notification sent to ${targetEmail} successfully.`,
      dispatchResult: result,
    });
  } catch (err) {
    return sendSafeError(req, res, 500, "Failed to dispatch test email.", err);
  }
});

router.post("/gmail/disconnect", (req, res) => {
  const user = db.updateUser(req.user.id, {
    connectedGmail: null,
    isGmailConnected: false,
  });
  return res.json({
    success: true,
    message: "Gmail disconnected from account.",
  });
});

// 5. Semantic Skills Taxonomy
router.get("/skills", (req, res) => {
  const { search, category, page, limit } = req.query;
  const skills = db.getSkills({ search, category });
  const paginated = db.paginate(skills, page, limit || 50);
  return res.json(paginated);
});

router.get("/skills/:id", (req, res) => {
  const skill = db.getSkillById(req.params.id);
  if (!skill) return res.status(404).json({ error: "Skill not found." });
  const relatedSkills = db.getRelatedSkills(skill.id);
  const relations = db.getSkillRelations(skill.id);
  return res.json({ skill, relatedSkills, relations });
});

// 6. Intelligent Recommendations
router.get("/recommendations", (req, res) => {
  const recs = db.getRecommendations(req.user.id, req.user.role);
  return res.json({ recommendations: recs });
});

router.patch("/recommendations/:id/read", validateSafeIdParam("id"), (req, res) => {
  const existing = db.getRecommendationById(req.params.id);
  if (!existing) return res.status(404).json({ error: "Recommendation not found." });
  if (!assertCandidateOwnership(req, existing.userId, "recommendation", existing.id)) {
    return res.status(403).json({ error: "Forbidden: Cannot modify another user's recommendation." });
  }
  const rec = db.markRecommendationRead(req.params.id);
  return res.json({ recommendation: rec });
});

// 7. Assessments
router.get("/assessments", (req, res) => {
  const assessments = db.getAssessments({ category: req.query.category });
  return res.json({ assessments });
});

router.get("/assessments/:id", (req, res) => {
  const asm = db.getAssessmentById(req.params.id);
  if (!asm) return res.status(404).json({ error: "Assessment not found." });
  const questions = db.getAssessmentQuestions(asm.id);
  return res.json({ assessment: asm, questions });
});

router.post("/assessments/:id/submit", (req, res) => {
  const asm = db.getAssessmentById(req.params.id);
  if (!asm) return res.status(404).json({ error: "Assessment not found." });
  const { answers = [] } = req.body;
  const questions = db.getAssessmentQuestions(asm.id);

  // Deterministic concept-coverage grading against assessmentQuestions (zero Math.random)
  let score = 0;
  const questionEvaluations = [];

  if (questions.length > 0 && Array.isArray(answers) && answers.length > 0) {
    let totalPoints = 0;
    questions.forEach((q, idx) => {
      const submitted = answers.find((a) => a.questionId === q.id)?.answer ?? answers[idx]?.answer ?? (typeof answers[idx] === "string" ? answers[idx] : "");
      const text = String(submitted || "").trim();
      const concepts = Array.isArray(q.expectedConcepts) ? q.expectedConcepts : [];
      let matchedConcepts = 0;
      concepts.forEach((concept) => {
        const keywords = concept.toLowerCase().split(/\s+/).filter((w) => w.length >= 4);
        const hit = keywords.some((kw) => retrievalEngine.hasTerm(text, kw));
        if (hit) matchedConcepts++;
      });
      const conceptRatio = concepts.length > 0 ? matchedConcepts / concepts.length : (text.length >= 40 ? 0.8 : 0.4);
      const lengthFactor = text.split(/\s+/).filter(Boolean).length >= 25 ? 1 : 0.65;
      const qScore = Math.min(100, Math.round((conceptRatio * 80 + 20) * lengthFactor));
      totalPoints += qScore;
      questionEvaluations.push({
        questionId: q.id,
        score: qScore,
        conceptsMatched: matchedConcepts,
        totalExpectedConcepts: concepts.length,
      });
    });
    score = Math.round(totalPoints / questions.length);
  } else if (Array.isArray(answers) && answers.length > 0) {
    const avgWords = answers.reduce((acc, a) => acc + String(a?.answer || a || "").trim().split(/\s+/).filter(Boolean).length, 0) / answers.length;
    score = Math.min(92, Math.max(40, Math.round(35 + avgWords * 1.4)));
  } else {
    score = 0;
  }

  const passed = score >= (asm.passingScore || 75);

  const result = db.saveAssessmentResult({
    candidateId: req.user.id,
    candidateName: req.user.fullName || "Candidate",
    assessmentId: asm.id,
    assessmentTitle: asm.title,
    score,
    passed,
    answers,
    questionEvaluations,
    feedback: score === 0
      ? "No answers were submitted for evaluation."
      : passed
      ? `Scored ${score}% based on concept coverage across ${questions.length || answers.length} prompt(s).`
      : `Scored ${score}% (below ${asm.passingScore || 75}% target). Expand explanations around expected architectural concepts.`,
  });

  return res.json({ success: true, result });
});

// 8. AI Quality Feedback & Continuous Improvement
router.post("/ai/feedback", (req, res) => {
  try {
    const { task, rating, promptVersion, scoringVersion, targetId, comment, consentForAggregateReview } = req.body;
    if (!task || !rating) {
      return res.status(400).json({ error: "Both 'task' and 'rating' are required.", allowedRatings: ALLOWED_FEEDBACK_RATINGS });
    }
    const entry = feedbackEngine.recordFeedback({
      userId: req.user.id,
      role: req.user.role,
      task,
      rating,
      promptVersion,
      scoringVersion,
      targetId,
      comment,
      consentForAggregateReview,
    });
    return res.status(201).json({ success: true, feedback: entry });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

router.get("/ai/feedback/analytics", requireRole("hirer", "hirer_admin", "admin"), (req, res) => {
  return res.json({ analytics: feedbackEngine.getFeedbackAnalytics() });
});

// 9. Database Health & Diagnostic Statistics (Admin / Hirer Admin Only)
router.get("/database/stats", requireRole("hirer", "hirer_admin", "admin"), (req, res) => {
  return res.json({
    schemaVersion: db.getSchemaVersion(),
    collectionsCount: db.getCollections().length,
    stats: db.getStats(),
  });
});

export default router;
