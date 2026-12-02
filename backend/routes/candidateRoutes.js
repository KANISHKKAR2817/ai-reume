import express from "express";
import path from "path";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";
import { authenticate, requireRole, assertCandidateOwnership } from "../middleware/authMiddleware.js";
import {
  handleSecureResumeUpload,
  parseWithTimeoutAndBounds,
  sanitizeOriginalFilename,
} from "../middleware/uploadSecurity.js";
import {
  pickAllowedFields,
  validateBody,
  validateSafeIdParam,
  sendSafeError,
  schemas,
} from "../middleware/validationMiddleware.js";
import { clearAuthCookies } from "../services/authSessionService.js";
import { logSecurityEvent, reqSecurityMeta } from "../services/securityLogger.js";
import { db } from "../services/db.js";
import { analyzeResume } from "../ai/resume/resumeAnalyzer.js";
import { enhanceResumeContent } from "../ai/resume/resumeEnhancer.js";
import { matchCandidateWithJob } from "../ai/matching/semanticMatcher.js";
import { analyzeSkillGap } from "../ai/career/skillGapAnalyzer.js";
import { generateCareerRoadmap } from "../ai/career/roadmapGenerator.js";
import { generateCandidateInterviewPrep, evaluateCandidateAnswer } from "../ai/interview/interviewIntelligence.js";
import { aiOrchestrator, explainabilityEngine, contextBuilder } from "../src/ai/index.js";
import { mountOrbitRoutes } from "./orbitRouteHelper.js";

const router = express.Router();

router.use(authenticate);
router.use(requireRole("candidate"));

function ensureAiConsent(req, res) {
  const privacy = db.getUserPrivacy(req.user.id);
  if (privacy && privacy.allowAiProcessing === false) {
    res.status(403).json({
      error: "AI processing is disabled in your privacy settings. Re-enable AI processing to use AI features.",
    });
    return false;
  }
  return true;
}

// Helper: securely extract bounded file text with timeout guard
async function extractText(file) {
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
  return parseWithTimeoutAndBounds(async () => file.buffer.toString("utf-8"));
}

// 1. Dashboard
router.get("/dashboard", (req, res) => {
  const user = db.findUserById(req.user.id) || req.user;
  const allJobs = db.getJobs().filter((j) => j.status === "published");
  const myApps = db.getApplicationsByCandidate(user.id);
  const myInterviews = db.getInterviewsByCandidate(user.id);
  const saved = db.getSavedJobs(user.id);
  const latestAnalysis = db.getLatestResumeAnalysis(user.id) || null;
  const currentAtsScore = latestAnalysis?.overall_score || user.profile?.atsScore || 0;

  // Real profile completion calculation
  const prof = user.profile || {};
  let calcCompletion = prof.profileCompletion;
  if (!calcCompletion) {
    let comp = 0;
    if (prof.headline) comp += 12;
    if (prof.targetRole) comp += 10;
    if (prof.location) comp += 8;
    if (prof.bio || prof.careerObjective) comp += 15;
    if (prof.skills?.length >= 3) comp += 20;
    if (prof.experience?.length > 0) comp += 15;
    if (prof.education?.length > 0) comp += 10;
    if (prof.portfolio || prof.github || prof.linkedin) comp += 10;
    calcCompletion = Math.min(100, Math.max(30, comp));
  }

  // Dynamic semantic matching score calculation via ExplainabilityEngine
  const candidateCtx = contextBuilder.buildCandidateContext(user);
  const matchedJobs = allJobs.map((job) => {
    const match = explainabilityEngine.calculateTwoSidedJobMatch({
      candidateProfile: user,
      candidateContext: candidateCtx,
      job,
    });
    return { ...job, matchRate: match.matchScore, matchRating: match.matchRating };
  }).sort((a, b) => b.matchRate - a.matchRate);

  return res.json({
    user: db.sanitizeUser ? db.sanitizeUser(user) : user,
    stats: {
      atsScore: currentAtsScore,
      profileCompletion: calcCompletion,
      applicationsSubmitted: myApps.length,
      interviewsScheduled: myInterviews.length,
      savedJobsCount: saved.length,
      profileViews: 142,
    },
    latestAnalysis,
    matchedJobs: matchedJobs.slice(0, 6),
    recentApplications: myApps.slice(0, 5),
    upcomingInterviews: myInterviews,
    applicationStatusCounts: {
      applied: myApps.filter((a) => a.status === "Applied").length,
      underReview: myApps.filter((a) => a.status === "Under Review").length,
      shortlisted: myApps.filter((a) => a.status === "Shortlisted").length,
      interview: myApps.filter((a) => a.status === "Interview").length,
      selected: myApps.filter((a) => a.status === "Selected").length,
      rejected: myApps.filter((a) => a.status === "Rejected").length,
    },
  });
});

// 2. Profile Get & Update
router.get("/profile", (req, res) => {
  const user = db.findUserById(req.user.id);
  const { passwordHash, resetToken, ...safeUser } = user;
  return res.json({ profile: safeUser });
});

router.put("/profile", (req, res) => {
  // Explicitly reject privilege or score tampering (atsScore is strictly server-computed)
  const safeBody = pickAllowedFields(req.body, [
    "headline",
    "targetRole",
    "skills",
    "experienceYears",
    "bio",
    "location",
    "phone",
    "portfolio",
    "github",
    "linkedin",
    "preferredWorkMode",
    "education",
    "experience",
    "projects",
    "certifications",
    "avatar",
    "fullName",
  ]);
  const {
    headline,
    targetRole,
    skills,
    experienceYears,
    bio,
    location,
    phone,
    portfolio,
    github,
    linkedin,
    preferredWorkMode,
    education,
    experience,
    projects,
    certifications,
    avatar,
    fullName,
  } = safeBody;
  const currentProfile = req.user.profile || {};

  const updatedProfile = {
    ...currentProfile,
    ...(headline !== undefined && { headline: String(headline).slice(0, 180) }),
    ...(targetRole !== undefined && { targetRole: String(targetRole).slice(0, 120) }),
    ...(skills !== undefined && Array.isArray(skills) && { skills: skills.slice(0, 60).map((s) => String(s).slice(0, 60)) }),
    ...(experienceYears !== undefined && { experienceYears: Math.max(0, Math.min(60, Number(experienceYears) || 0)) }),
    ...(bio !== undefined && { bio: String(bio).slice(0, 4000) }),
    ...(location !== undefined && { location: String(location).slice(0, 120) }),
    ...(phone !== undefined && { phone: String(phone).slice(0, 40) }),
    ...(portfolio !== undefined && { portfolio: String(portfolio).slice(0, 240) }),
    ...(github !== undefined && { github: String(github).slice(0, 240) }),
    ...(linkedin !== undefined && { linkedin: String(linkedin).slice(0, 240) }),
    ...(preferredWorkMode !== undefined && { preferredWorkMode: String(preferredWorkMode).slice(0, 40) }),
    ...(education !== undefined && Array.isArray(education) && { education: education.slice(0, 20) }),
    ...(experience !== undefined && Array.isArray(experience) && { experience: experience.slice(0, 30) }),
    ...(projects !== undefined && Array.isArray(projects) && { projects: projects.slice(0, 30) }),
    ...(certifications !== undefined && Array.isArray(certifications) && { certifications: certifications.slice(0, 30) }),
    ...(avatar !== undefined && { avatar: String(avatar).slice(0, 300) }),
  };

  // Re-calculate completion using standardized 8-part rubric
  let completion = 0;
  if (updatedProfile.headline && updatedProfile.headline.trim().length >= 3) completion += 12;
  if (updatedProfile.targetRole && updatedProfile.targetRole.trim().length >= 3) completion += 10;
  if (updatedProfile.location && updatedProfile.location.trim().length >= 2) completion += 8;
  if ((updatedProfile.bio && updatedProfile.bio.trim().length >= 30) || (updatedProfile.careerObjective && updatedProfile.careerObjective.trim().length >= 30)) completion += 15;
  if (updatedProfile.skills && updatedProfile.skills.length >= 3) completion += 20;
  if (updatedProfile.experience && updatedProfile.experience.length > 0) completion += 15;
  if (updatedProfile.education && updatedProfile.education.length > 0) completion += 10;
  if (updatedProfile.portfolio || updatedProfile.github || updatedProfile.linkedin) completion += 10;
  updatedProfile.profileCompletion = Math.min(100, Math.max(30, completion));

  const userUpdates = {
    profile: updatedProfile,
    ...(avatar !== undefined && { avatar }),
    ...(fullName !== undefined && { fullName }),
  };

  const updatedUser = db.updateUser(req.user.id, userUpdates);
  const safeUser = db.sanitizeUser ? db.sanitizeUser(updatedUser) : updatedUser;

  return res.json({ message: "Profile successfully updated.", profile: safeUser, user: safeUser });
});

// 2b. Candidate Skills & Project Intelligence
router.get("/profile/skills", (req, res) => {
  const skills = db.getCandidateSkills(req.user.id);
  return res.json({ skills });
});

router.put("/profile/skills", (req, res) => {
  const updated = db.updateCandidateSkills(req.user.id, req.body.skills || []);
  return res.json({ success: true, skills: updated });
});

router.get("/profile/projects", (req, res) => {
  const projects = db.getCandidateProjects(req.user.id);
  return res.json({ projects });
});

router.post("/profile/projects", (req, res) => {
  const project = db.addCandidateProject({ candidateId: req.user.id, ...req.body });
  return res.json({ success: true, project });
});

router.get("/profile/credentials", (req, res) => {
  const education = db.getCandidateEducation(req.user.id);
  const certifications = db.getCandidateCertifications(req.user.id);
  return res.json({ education, certifications });
});

// 3. AI Resume Analysis
router.get("/resume/analysis/latest", (req, res) => {
  const latest = db.getLatestResumeAnalysis(req.user.id) || null;
  return res.json({ analysis: latest });
});

router.post("/resume/analyze", handleSecureResumeUpload("resume"), async (req, res) => {
  if (!ensureAiConsent(req, res)) return;
  try {
    let resumeText = req.body.resumeText?.trim() || "";
    const jobDescription = req.body.jobDescription?.trim() || "";
    const fileName = req.file?.safeOriginalName || null;
    const fileReferenceId = req.file?.fileReferenceId || null;

    if (req.file) {
      resumeText = await extractText(req.file);
    }

    if (!resumeText || resumeText.length < 40) {
      return res.status(400).json({ error: "Please provide resume text (at least a few sentences) or upload a PDF/DOCX file." });
    }

    const freshUser = db.findUserById(req.user.id) || req.user;
    const targetRole = req.body.targetRole?.trim() || freshUser.profile?.targetRole || "Software Engineer";
    const analysis = await analyzeResume(resumeText, jobDescription, targetRole, {
      candidateName: freshUser.fullName,
      userId: freshUser.id,
      candidateUser: freshUser,
    });

    // Persist analysis to database
    db.saveResumeAnalysis({
      candidateId: freshUser.id,
      candidateName: freshUser.fullName,
      targetRole,
      overall_score: analysis.overall_score,
      scoringVersion: analysis.scoringVersion,
      ats_compatibility: analysis.ats_compatibility,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      missing_information: analysis.missing_information,
      contradictions: analysis.contradictions,
      section_feedback: analysis.section_feedback,
      keyword_suggestions: analysis.keyword_suggestions,
      rewrite_examples: analysis.rewrite_examples,
      actionPlan: analysis.actionPlan,
      summary: analysis.summary,
      pointsBreakdown: analysis.pointsBreakdown,
      evidenceVerification: analysis.evidenceVerification,
      extractedResumeText: resumeText,
      fileName,
      fileReferenceId,
    });

    if (fileReferenceId) {
      logSecurityEvent({
        ...reqSecurityMeta(req),
        eventType: "RESUME_UPLOAD_PROCESSED",
        severity: "info",
        outcome: "success",
        resourceType: "resume_document",
        resourceId: fileReferenceId,
        message: "Resume upload passed magic-byte validation and was extracted safely.",
      });
    }

    // Save ATS score to candidate profile ONLY when valid resume structure is detected
    let updatedUser = null;
    if (analysis.overall_score && analysis.documentClassification?.isLikelyResume !== false) {
      const current = freshUser.profile || {};
      const score = analysis.ats_compatibility?.score || analysis.overall_score;
      updatedUser = db.updateUser(freshUser.id, {
        profile: { ...current, atsScore: score },
      });
    }

    return res.json({
      success: true,
      analysis: {
        ...analysis,
        extractedResumeText: resumeText,
        fileName,
        fileReferenceId,
      },
      extractedResumeText: resumeText,
      fileName,
      fileReferenceId,
      resumeTextLength: resumeText.length,
      user: updatedUser ? db.sanitizeUser(updatedUser) : null,
    });
  } catch (err) {
    return sendSafeError(req, res, 500, "Failed to analyze resume document safely.", err);
  }
});

// 4. AI Resume Enhancer
router.post("/resume/enhance", async (req, res) => {
  if (!ensureAiConsent(req, res)) return;
  try {
    const freshUser = db.findUserById(req.user.id) || req.user;
    const { summary, bullets, jobDescription, targetRole } = req.body;
    const result = await enhanceResumeContent({
      summary,
      bullets: Array.isArray(bullets) ? bullets : bullets ? String(bullets).split("\n").filter(Boolean) : [],
      jobDescription,
      targetRole: targetRole || freshUser.profile?.targetRole,
      candidateUser: freshUser,
    });
    return res.json(result);
  } catch (err) {
    return sendSafeError(req, res, 500, "Failed to enhance resume content.", err);
  }
});

// 5. Resume Builder Drafts (Save/List/Delete)
router.get("/resume/drafts", (req, res) => {
  const drafts = db.getResumeDrafts(req.user.id);
  return res.json({ drafts });
});

router.post("/resume/drafts", (req, res) => {
  const safeDraft = pickAllowedFields(req.body, [
    "id",
    "title",
    "template",
    "targetRole",
    "summary",
    "personalInfo",
    "experience",
    "education",
    "skills",
    "projects",
    "certifications",
    "sections",
  ]);
  if (safeDraft.id) {
    const existing = db.getResumeDraftById(safeDraft.id);
    if (existing && !assertCandidateOwnership(req, existing.candidateId, "resume_draft", safeDraft.id)) {
      return res.status(403).json({ error: "Forbidden: You cannot modify another candidate's resume draft." });
    }
  }
  const saved = db.saveResumeDraft({ ...safeDraft, candidateId: req.user.id });
  return res.json({ message: "Resume version saved successfully.", draft: saved });
});

router.delete("/resume/drafts/:id", validateSafeIdParam("id"), (req, res) => {
  const existing = db.getResumeDraftById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Resume draft not found." });
  }
  if (!assertCandidateOwnership(req, existing.candidateId, "resume_draft", existing.id)) {
    return res.status(403).json({ error: "Forbidden: Cannot delete another candidate's resume draft." });
  }
  db.deleteResumeDraft(req.params.id);
  return res.json({ message: "Resume draft removed." });
});

// 6. Job Discovery & Filters
router.get("/jobs", (req, res) => {
  const { query, location, workMode, employmentType, category } = req.query;
  let jobs = db.getJobs().filter((j) => j.status === "published");

  if (query) {
    const q = query.toLowerCase();
    jobs = jobs.filter((j) =>
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.description.toLowerCase().includes(q) ||
      j.requiredSkills?.some((s) => s.toLowerCase().includes(q))
    );
  }
  if (location) {
    const loc = location.toLowerCase();
    jobs = jobs.filter((j) => j.location.toLowerCase().includes(loc));
  }
  if (workMode && workMode !== "All") {
    jobs = jobs.filter((j) => j.workMode?.toLowerCase() === workMode.toLowerCase());
  }
  if (employmentType && employmentType !== "All") {
    jobs = jobs.filter((j) => j.employmentType?.toLowerCase() === employmentType.toLowerCase());
  }

  const savedJobIds = db.getSavedJobs(req.user.id).map((s) => s.jobId);
  const jobsWithSaved = jobs.map((j) => ({
    ...j,
    isSaved: savedJobIds.includes(j.id),
  }));

  return res.json({ jobs: jobsWithSaved, total: jobsWithSaved.length });
});

router.get("/jobs/:id", (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job opening not found." });

  const isSaved = db.getSavedJobs(req.user.id).some((s) => s.jobId === job.id);
  const myApp = db.getApplicationsByCandidate(req.user.id).find((a) => a.jobId === job.id);

  return res.json({ job: { ...job, isSaved, application: myApp || null } });
});

// 7. Save / Bookmark Jobs
router.post("/jobs/:id/save", (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job not found." });
  const item = db.saveJob(req.user.id, job.id);
  return res.json({ message: "Job saved to your bookmarks.", item });
});

router.delete("/jobs/:id/save", (req, res) => {
  db.removeSavedJob(req.user.id, req.params.id);
  return res.json({ message: "Job removed from bookmarks." });
});

router.get("/jobs/saved/all", (req, res) => {
  const saved = db.getSavedJobs(req.user.id);
  const allJobs = db.getJobs();
  const jobs = saved.map((s) => {
    const j = allJobs.find((job) => job.id === s.jobId);
    return j ? { ...j, savedAt: s.savedAt, isSaved: true } : null;
  }).filter(Boolean);
  return res.json({ savedJobs: jobs });
});

// 8. Apply for a Job
router.post("/jobs/:id/apply", (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job not found." });

  const existing = db.getApplicationsByCandidate(req.user.id).find((a) => a.jobId === job.id);
  if (existing) {
    return res.status(400).json({ error: "You have already submitted an application for this position.", application: existing });
  }

  const { coverNote, resumeSummary } = req.body;
  const user = db.findUserById(req.user.id) || req.user;
  const skills = user.profile?.skills || [];
  const candidateCtx = contextBuilder.buildCandidateContext(user, { jobRequisition: job });
  const matchEval = explainabilityEngine.calculateTwoSidedJobMatch({
    candidateProfile: user,
    candidateContext: candidateCtx,
    job,
  });
  const matchScore = matchEval.matchScore;

  const app = db.createApplication({
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    candidateId: user.id,
    candidateName: user.fullName,
    candidateEmail: user.email,
    candidateAvatar: user.avatar,
    appliedRole: user.profile?.targetRole || job.title,
    experience: `${user.profile?.experienceYears || 5} years`,
    skills,
    atsScore: user.profile?.atsScore || 94,
    matchScore,
    coverNote: coverNote || "",
    resumeSummary: resumeSummary || user.profile?.bio || "",
  });

  return res.status(201).json({ message: `Application submitted successfully for ${job.title}!`, application: app });
});

// 9. My Applications Tracker & Withdrawal
router.get("/applications", (req, res) => {
  const apps = db.getApplicationsByCandidate(req.user.id);
  return res.json({ applications: apps });
});

router.post("/applications/:id/withdraw", (req, res) => {
  const app = db.getApplicationById(req.params.id);
  if (!app || app.candidateId !== req.user.id) {
    return res.status(404).json({ error: "Application not found or unauthorized." });
  }
  const updated = db.updateApplicationStatus(app.id, "Withdrawn", "Withdrawn by candidate", req.user.fullName);
  return res.json({ message: "Application withdrawn successfully.", application: updated });
});

// 10. AI Job Match Explainer
router.get("/match/:jobId", async (req, res) => {
  const job = db.getJobById(req.params.jobId);
  if (!job) return res.status(404).json({ error: "Job not found." });

  const freshUser = db.findUserById(req.user.id) || req.user;
  const result = await matchCandidateWithJob({ candidateProfile: freshUser, job });
  return res.json({ match: result, job });
});

// 11. Skill Gap Analysis
router.post("/skill-gap", async (req, res) => {
  if (!ensureAiConsent(req, res)) return;
  const { targetRole } = req.body;
  const freshUser = db.findUserById(req.user.id) || req.user;
  const skills = freshUser.profile?.skills || [];
  const result = await analyzeSkillGap({
    currentSkills: skills,
    candidateUser: freshUser,
    candidateProfile: freshUser.profile || freshUser,
    targetRole: targetRole || freshUser.profile?.targetRole || "Staff AI / LLM Systems Engineer",
  });
  return res.json(result);
});

// 12. Career Roadmap
router.post("/career-roadmap", async (req, res) => {
  if (!ensureAiConsent(req, res)) return;
  const { targetRole, currentRole } = req.body;
  const user = db.findUserById(req.user.id) || req.user;
  const result = await generateCareerRoadmap({
    currentRole: currentRole || user.profile?.headline || "Software Engineer",
    targetRole: targetRole || user.profile?.targetRole || "Senior Systems Engineer",
    currentSkills: user.profile?.skills || [],
    experienceYears: user.profile?.experienceYears ?? null,
    candidateUser: user,
  });
  return res.json(result);
});

// 13. Interview Preparation & Answer Feedback
router.post("/interview/prepare", async (req, res) => {
  if (!ensureAiConsent(req, res)) return;
  const { roleTitle, jobDescription } = req.body;
  const user = db.findUserById(req.user.id) || req.user;
  const latestAnalysis = db.getLatestResumeAnalysis(user.id);
  const result = await generateCandidateInterviewPrep({
    roleTitle: roleTitle || user.profile?.targetRole || "Senior AI Engineer",
    jobDescription: jobDescription || "",
    resumeText: user.profile?.resumeText || latestAnalysis?.extractedResumeText || "",
    candidateUser: user,
  });
  return res.json(result);
});

router.post("/interview/evaluate-answer", async (req, res) => {
  if (!ensureAiConsent(req, res)) return;
  const { question, roleTitle } = req.body;
  const submittedAnswer = req.body.submittedAnswer || req.body.answer;
  if (!submittedAnswer || submittedAnswer.length < 15) {
    return res.status(400).json({ error: "Please enter a detailed answer for AI evaluation (minimum 15 characters)." });
  }
  const result = await evaluateCandidateAnswer({
    question,
    submittedAnswer,
    roleTitle: roleTitle || req.user.profile?.targetRole || "",
  });
  return res.json(result);
});

// 14. Orbit AI Conversational Assistant (ChatGPT-Style Multi-Turn, Streaming, Persistence & Tools)
mountOrbitRoutes(router, {
  portalRole: "candidate",
  preChatCheck: ensureAiConsent,
});

// 15. Candidate Privacy, Data Rights, Export & Deletion Controls
router.get("/privacy", (req, res) => {
  const privacy = db.getUserPrivacy(req.user.id);
  return res.json({ privacy });
});

router.put("/privacy", validateBody(schemas.privacyUpdate), (req, res) => {
  const updated = db.updateUserPrivacy(req.user.id, req.validatedBody);
  logSecurityEvent({
    ...reqSecurityMeta(req),
    eventType: "PRIVACY_SETTINGS_UPDATED",
    severity: "info",
    outcome: "success",
    message: "Candidate updated resume visibility and AI consent controls.",
    details: updated,
  });
  return res.json({ message: "Privacy preferences updated.", privacy: updated });
});

router.get("/privacy/export", (req, res) => {
  const exported = db.exportCandidateData(req.user.id);
  if (!exported) return res.status(404).json({ error: "User record not found." });
  logSecurityEvent({
    ...reqSecurityMeta(req),
    eventType: "CANDIDATE_DATA_EXPORTED",
    severity: "info",
    outcome: "success",
    message: "Candidate downloaded portable personal data export.",
  });
  return res.json(exported);
});

router.delete("/resume", (req, res) => {
  db.deleteCandidateResumeData(req.user.id);
  logSecurityEvent({
    ...reqSecurityMeta(req),
    eventType: "CANDIDATE_RESUME_DATA_DELETED",
    severity: "medium",
    outcome: "success",
    message: "Candidate permanently deleted stored resume analyses, drafts, and extracted text.",
  });
  return res.json({ message: "All stored resume text, analyses, and drafts have been deleted." });
});

router.delete("/account", (req, res) => {
  if (req.body?.confirm !== true) {
    return res.status(400).json({ error: "Account deletion requires explicit confirmation (confirm: true)." });
  }
  const deleted = db.deleteCandidateAccount(req.user.id);
  if (!deleted) return res.status(404).json({ error: "Account not found." });
  clearAuthCookies(res);
  logSecurityEvent({
    ...reqSecurityMeta(req),
    eventType: "CANDIDATE_ACCOUNT_DELETED",
    severity: "medium",
    outcome: "success",
    message: "Candidate executed account deletion workflow; sessions revoked and records purged.",
  });
  return res.json({ message: "Your account and personal records have been permanently deleted." });
});

export default router;
