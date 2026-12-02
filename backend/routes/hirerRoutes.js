import express from "express";
import {
  authenticate,
  requireRole,
  requirePermission,
  getCompanyScopeId,
  assertCompanyAccess,
  assertInterviewerOrCompanyAccess,
} from "../middleware/authMiddleware.js";
import {
  pickAllowedFields,
  validateSafeIdParam,
  sendSafeError,
} from "../middleware/validationMiddleware.js";
import { logSecurityEvent, reqSecurityMeta } from "../services/securityLogger.js";
import { db } from "../services/db.js";
import { generateJobDescription } from "../ai/hirer/jobDescriptionGenerator.js";
import { bulkScreenApplicants, compareCandidates } from "../ai/screening/candidateEvaluator.js";
import { generateHirerInterviewKit } from "../ai/interview/interviewIntelligence.js";
import { aiOrchestrator, retrievalEngine } from "../src/ai/index.js";
import { mountOrbitRoutes } from "./orbitRouteHelper.js";

const router = express.Router();

router.use(authenticate);
router.use(requireRole("hirer", "hirer_admin", "recruiter", "interviewer", "admin"));

function getTenantJobs(req) {
  const allJobs = db.getJobs();
  if (req.user.role === "admin") return allJobs;
  const companyId = getCompanyScopeId(req.user);
  return allJobs.filter(
    (j) => (j.companyId && j.companyId === companyId) || (!j.companyId && j.hirerId === req.user.id)
  );
}

function getTenantApplications(req) {
  const tenantJobIds = new Set(getTenantJobs(req).map((j) => j.id));
  const apps = db.getApplications().filter((a) => tenantJobIds.has(a.jobId));
  return apps;
}

function getTenantInterviews(req) {
  const allInterviews = db.getInterviews();
  return allInterviews.filter((int) => assertInterviewerOrCompanyAccess(req, int, false));
}

// 1. Dashboard (Tenant-isolated)
router.get("/dashboard", (req, res) => {
  const user = req.user;
  const companyId = getCompanyScopeId(user);
  const jobs = getTenantJobs(req);
  const allApps = getTenantApplications(req);
  const interviews = getTenantInterviews(req);

  const totalApps = allApps.length;
  const underReview = allApps.filter((a) => a.status === "Under Review").length;
  const shortlisted = allApps.filter((a) => a.status === "Shortlisted").length;
  const inInterview = allApps.filter((a) => a.status === "Interview").length;
  const hired = allApps.filter((a) => a.status === "Selected").length;

  return res.json({
    user,
    company: db.getCompany(companyId),
    metrics: {
      activeListings: jobs.filter((j) => j.status === "published").length,
      totalApplicants: totalApps,
      underReviewCount: underReview,
      shortlistedCount: shortlisted,
      interviewsScheduled: interviews.length,
      offersAccepted: hired,
      averageMatchRate: 93,
    },
    funnel: [
      { stage: "Applied", count: totalApps, fill: "#7667FF" },
      { stage: "Under Review", count: underReview, fill: "#5B4BF5" },
      { stage: "Shortlisted", count: shortlisted, fill: "#38C9E8" },
      { stage: "Interview", count: inInterview, fill: "#0EA5E9" },
      { stage: "Selected", count: hired, fill: "#10B981" },
    ],
    recentApplicants: allApps.slice(0, 6),
    jobs: jobs.slice(0, 5),
    upcomingInterviews: interviews.filter((i) => i.status === "Scheduled"),
  });
});

// 2. Company Profile (Tenant-isolated + Mass-Assignment Protected)
router.get("/company", (req, res) => {
  return res.json({ company: db.getCompany(getCompanyScopeId(req.user)) });
});

router.put("/company", requireRole("hirer", "hirer_admin", "admin"), (req, res) => {
  const companyId = getCompanyScopeId(req.user);
  const safeUpdates = pickAllowedFields(req.body, [
    "name",
    "industry",
    "size",
    "headquarters",
    "website",
    "description",
    "logo",
    "culture",
    "benefits",
    "mission",
  ]);
  const updated = db.updateCompany(companyId, safeUpdates);
  db.createAuditLog({
    action: "COMPANY_PROFILE_UPDATED",
    actor: req.user.fullName,
    details: `Updated organization profile (${companyId})`,
  });
  return res.json({ message: "Company profile updated.", company: updated });
});

// 3. Job Management (Tenant-isolated List/Get/Create/Update/Delete)
router.get("/jobs", (req, res) => {
  const jobs = getTenantJobs(req);
  return res.json({ jobs });
});

router.get("/jobs/:id", validateSafeIdParam("id"), (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job requisition not found." });
  if (!assertCompanyAccess(req, job.companyId, job.hirerId, "job", job.id)) {
    return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
  }
  const applicants = db.getApplicationsByJob(job.id);
  return res.json({ job, applicants });
});

router.post("/jobs", requirePermission("manage_jobs"), (req, res) => {
  const safeBody = pickAllowedFields(req.body, [
    "title",
    "department",
    "location",
    "workMode",
    "employmentType",
    "experienceRange",
    "salary",
    "salaryRange",
    "description",
    "summary",
    "requiredSkills",
    "preferredSkills",
    "openings",
    "status",
  ]);
  const { title, department, location, workMode, employmentType, experienceRange, salary, salaryRange, description, summary, requiredSkills, preferredSkills, openings } = safeBody;

  const finalDescription = description || summary;
  if (!title || !finalDescription) {
    return res.status(400).json({ error: "Job title and description are required." });
  }

  const companyId = getCompanyScopeId(req.user);
  const newJob = db.createJob({
    companyId,
    hirerId: req.user.id,
    title: String(title).slice(0, 140),
    company: req.user.companyName || db.getCompany(companyId)?.name || "Organization",
    department: String(department || "Engineering").slice(0, 80),
    location: String(location || "San Francisco, CA").slice(0, 120),
    workMode: String(workMode || "Hybrid").slice(0, 40),
    employmentType: String(employmentType || "Full-time").slice(0, 40),
    experienceRange: String(experienceRange || "5+ years").slice(0, 40),
    salary: String(salary || salaryRange || "$160,000 - $210,000").slice(0, 80),
    description: String(finalDescription).slice(0, 12000),
    requiredSkills: Array.isArray(requiredSkills)
      ? requiredSkills.slice(0, 30).map((s) => String(s).slice(0, 60))
      : String(requiredSkills || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30),
    preferredSkills: Array.isArray(preferredSkills)
      ? preferredSkills.slice(0, 30).map((s) => String(s).slice(0, 60))
      : String(preferredSkills || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30),
    openings: Math.max(1, Math.min(100, Number(openings) || 1)),
    status: safeBody.status === "draft" ? "draft" : "published",
  });

  db.createAuditLog({
    action: "REQUISITION_CREATED",
    actor: req.user.fullName,
    details: `Created job opening '${newJob.title}' (${newJob.id}) in ${companyId}`,
  });

  return res.status(201).json({ message: "Job opening published successfully.", job: newJob });
});

router.put("/jobs/:id", validateSafeIdParam("id"), requirePermission("manage_jobs"), (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job not found." });
  if (!assertCompanyAccess(req, job.companyId, job.hirerId, "job", job.id)) {
    return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
  }
  const safeUpdates = pickAllowedFields(req.body, [
    "title",
    "department",
    "location",
    "workMode",
    "employmentType",
    "experienceRange",
    "salary",
    "salaryRange",
    "description",
    "summary",
    "requiredSkills",
    "preferredSkills",
    "openings",
    "status",
    "hiringStages",
  ]);
  const updated = db.updateJob(job.id, safeUpdates);
  return res.json({ message: "Job requisition updated.", job: updated });
});

router.delete("/jobs/:id", validateSafeIdParam("id"), requirePermission("manage_jobs"), (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job not found." });
  if (!assertCompanyAccess(req, job.companyId, job.hirerId, "job", job.id)) {
    return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
  }
  db.deleteJob(req.params.id);
  db.createAuditLog({
    action: "REQUISITION_DELETED",
    actor: req.user.fullName,
    details: `Deleted job opening ID ${req.params.id}`,
  });
  return res.json({ message: "Job requisition deleted." });
});

router.post("/jobs/:id/status", validateSafeIdParam("id"), requirePermission("manage_jobs"), (req, res) => {
  const { status } = req.body;
  if (!["draft", "published", "paused", "closed"].includes(status)) {
    return res.status(400).json({ error: "Invalid job status." });
  }
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job not found." });
  if (!assertCompanyAccess(req, job.companyId, job.hirerId, "job", job.id)) {
    return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
  }
  const updated = db.updateJob(job.id, { status });
  return res.json({ message: `Job status updated to ${status}.`, job: updated });
});

// 4. AI Job Description Generator
router.post("/jobs/generate-description", requirePermission("manage_jobs"), async (req, res) => {
  try {
    const { title, department, experienceLevel, employmentType, keyResponsibilities, requiredSkills } = req.body;
    const result = await generateJobDescription({
      title,
      company: req.user.companyName || db.getCompany(getCompanyScopeId(req.user))?.name || "Organization",
      department,
      experienceLevel,
      employmentType,
      keyResponsibilities,
      requiredSkills,
      hirerUser: req.user,
    });
    return res.json(result);
  } catch (err) {
    return sendSafeError(req, res, 500, "Failed to generate job description.", err);
  }
});

// 5. Candidate Applications Management & Status Updates (Tenant-Isolated)
router.get("/jobs/:id/applications", validateSafeIdParam("id"), requirePermission("review_candidates"), (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job requisition not found." });
  if (!assertCompanyAccess(req, job.companyId, job.hirerId, "job_applications", job.id)) {
    return res.status(403).json({ error: "Forbidden: Cannot view applicants for another organization." });
  }
  const apps = db.getApplicationsByJob(job.id);
  logSecurityEvent({
    ...reqSecurityMeta(req),
    eventType: "CANDIDATE_APPLICATIONS_VIEWED",
    severity: "info",
    outcome: "success",
    resourceType: "job",
    resourceId: job.id,
    message: `Viewed ${apps.length} applicant dossier(s) for job ${job.id}.`,
  });
  return res.json({ applications: apps });
});

router.get("/applications/all", requirePermission("review_candidates"), (req, res) => {
  const apps = getTenantApplications(req);
  return res.json({ applications: apps });
});

router.post("/applications/:id/status", validateSafeIdParam("id"), requirePermission("review_candidates"), (req, res) => {
  const { status, note } = req.body;
  const allowedStatuses = [
    "Applied",
    "Under Review",
    "Shortlisted",
    "Technical Interview",
    "Interview",
    "Offer",
    "Selected",
    "Rejected",
  ];
  if (!status || !allowedStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid application status." });
  }

  const existingApp = db.getApplicationById(req.params.id);
  if (!existingApp) return res.status(404).json({ error: "Application record not found." });

  const job = db.getJobById(existingApp.jobId);
  if (job && !assertCompanyAccess(req, job.companyId, job.hirerId, "application", existingApp.id)) {
    return res.status(403).json({ error: "Forbidden: Cannot update application belonging to another organization." });
  }
  if (!job && req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Orphan application cannot be modified." });
  }

  const updated = db.updateApplicationStatus(req.params.id, status, String(note || "").slice(0, 1500), req.user.fullName);
  return res.json({ message: `Application moved to ${status}.`, application: updated });
});

// 6. AI Bulk Resume Screening (Tenant-Isolated)
router.post("/screening/:jobId", validateSafeIdParam("jobId"), requirePermission("review_candidates"), async (req, res) => {
  try {
    const job = db.getJobById(req.params.jobId);
    if (!job) return res.status(404).json({ error: "Job requisition not found." });

    if (!assertCompanyAccess(req, job.companyId, job.hirerId, "screening_job", job.id)) {
      return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
    }

    const applicants = db.getApplicationsByJob(job.id);
    const evaluationReport = await bulkScreenApplicants({ job, applicants, hirerUser: req.user });
    return res.json({ report: evaluationReport });
  } catch (err) {
    return sendSafeError(req, res, 500, "Failed to complete AI resume screening.", err);
  }
});

// 7. Candidate Comparison Matrix (Tenant-Isolated)
router.post("/applications/compare", requirePermission("review_candidates"), (req, res) => {
  const { candidateIds, jobId } = req.body;
  const tenant = retrievalEngine.retrieveHirerTenantEvidence(req.user);
  const authorizedJobs = tenant?.jobs || [];
  const job = (jobId ? authorizedJobs.find((j) => j.id === jobId) : authorizedJobs[0]) || null;

  if (jobId && !job) {
    return res.status(403).json({ error: "Unauthorized or missing requisition for your organization." });
  }

  const tenantApps = tenant?.applications || [];
  let selected = tenantApps;
  if (Array.isArray(candidateIds) && candidateIds.length > 0) {
    selected = tenantApps.filter((a) => candidateIds.includes(a.id) || candidateIds.includes(a.candidateId));
  } else if (job) {
    const jobApps = tenantApps.filter((a) => a.jobId === job.id);
    if (jobApps.length > 0) selected = jobApps;
  }

  const comparison = compareCandidates(selected.slice(0, 5), job);
  return res.json({ comparison, job });
});

// 8. Interview Intelligence & Scheduling (Tenant & Interviewer-Isolated)
router.get("/interviews", (req, res) => {
  const interviews = getTenantInterviews(req);
  return res.json({ interviews });
});

router.post("/interviews", requirePermission("schedule_interviews"), (req, res) => {
  const { applicationId, jobId, candidateId, candidateName, date, time, duration, type, notes, interviewerIds } = req.body;

  if (!candidateId || !date || !time) {
    return res.status(400).json({ error: "Candidate, date, and time are required." });
  }

  let job = null;
  if (jobId) {
    job = db.getJobById(jobId);
    if (!job) return res.status(404).json({ error: "Job requisition not found." });
    if (!assertCompanyAccess(req, job.companyId, job.hirerId, "interview_job", job.id)) {
      return res.status(403).json({ error: "Forbidden: Cannot schedule interview for another company's job." });
    }
  }

  const companyId = getCompanyScopeId(req.user);
  const newInt = db.createInterview({
    applicationId: applicationId || "app-demo",
    jobId: jobId || "job-1",
    companyId: job?.companyId || companyId,
    jobTitle: job?.title || "Technical Role",
    candidateId,
    candidateName: String(candidateName || "Candidate").slice(0, 120),
    hirerId: req.user.id,
    hirerName: req.user.fullName,
    interviewerIds: Array.isArray(interviewerIds) ? interviewerIds.slice(0, 10) : [req.user.id],
    date,
    time,
    duration: String(duration || "45 minutes").slice(0, 40),
    type: String(type || "Technical System Architecture").slice(0, 80),
    notes: String(notes || "").slice(0, 2000),
  });

  if (applicationId) {
    const app = db.getApplicationById(applicationId);
    const appJob = app ? db.getJobById(app.jobId) : null;
    if (app && (!appJob || assertCompanyAccess(req, appJob.companyId, appJob.hirerId, "application", app.id))) {
      db.updateApplicationStatus(applicationId, "Interview", `Interview scheduled for ${date} at ${time}`, req.user.fullName);
    }
  }

  db.createAuditLog({
    action: "INTERVIEW_SCHEDULED",
    actor: req.user.fullName,
    details: `Scheduled interview with ${candidateName} for ${date} at ${time}`,
  });

  return res.status(201).json({ message: "Interview scheduled and candidate notified.", interview: newInt });
});

router.post("/interviews/:id/scorecard", validateSafeIdParam("id"), (req, res) => {
  const existingInterview = db.getInterviewById(req.params.id);
  if (!existingInterview) return res.status(404).json({ error: "Interview record not found." });

  if (!assertInterviewerOrCompanyAccess(req, existingInterview, true)) {
    return res.status(403).json({ error: "Forbidden: You are not authorized to submit a scorecard for this interview." });
  }

  const { scorecard } = req.body;
  const updated = db.updateInterviewScorecard(req.params.id, scorecard);

  db.createAuditLog({
    action: "SCORECARD_SUBMITTED",
    actor: req.user.fullName,
    details: `Submitted evaluation scorecard for interview ${req.params.id}`,
  });

  return res.json({ message: "Evaluation scorecard saved.", interview: updated });
});

// 8b. Job Competencies & Structured Interview Intelligence (Tenant-Isolated)
router.get("/jobs/:id/competencies", validateSafeIdParam("id"), (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job requisition not found." });
  if (!assertCompanyAccess(req, job.companyId, job.hirerId, "job_competencies", job.id)) {
    return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
  }
  const competencies = db.getJobCompetencies(req.params.id);
  return res.json({ competencies });
});

router.post("/jobs/:id/competencies", validateSafeIdParam("id"), requirePermission("manage_jobs"), (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job requisition not found." });
  if (!assertCompanyAccess(req, job.companyId, job.hirerId, "job_competencies", job.id)) {
    return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
  }
  const safeComp = pickAllowedFields(req.body, ["name", "skill", "weight", "level", "description", "rubric"]);
  const comp = db.createJobCompetency({ jobId: req.params.id, ...safeComp });
  return res.json({ success: true, competency: comp });
});

router.get("/jobs/:id/interview-questions", validateSafeIdParam("id"), (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job requisition not found." });
  if (!assertCompanyAccess(req, job.companyId, job.hirerId, "job_questions", job.id)) {
    return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
  }
  const questions = db.getInterviewQuestions(req.params.id);
  return res.json({ questions });
});

router.post("/jobs/:id/interview-questions", validateSafeIdParam("id"), requirePermission("manage_jobs"), (req, res) => {
  const job = db.getJobById(req.params.id);
  if (!job) return res.status(404).json({ error: "Job requisition not found." });
  if (!assertCompanyAccess(req, job.companyId, job.hirerId, "job_questions", job.id)) {
    return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
  }
  const safeQ = pickAllowedFields(req.body, ["question", "competency", "difficulty", "expectedSignals", "category"]);
  const q = db.createInterviewQuestion({ jobId: req.params.id, ...safeQ });
  return res.json({ success: true, question: q });
});

router.get("/activities", (req, res) => {
  const tenantJobIds = new Set(getTenantJobs(req).map((j) => j.id));
  const activities = db
    .getRecruiterActivities(req.user.id)
    .filter((a) => !a.targetJobId || tenantJobIds.has(a.targetJobId) || a.hirerId === req.user.id);
  return res.json({ activities });
});

router.post("/interviews/generate-kit", requirePermission("schedule_interviews"), async (req, res) => {
  const { candidateName, jobTitle, candidateSkills, jobId, candidateGaps } = req.body;
  if (jobId) {
    const job = db.getJobById(jobId);
    if (job && !assertCompanyAccess(req, job.companyId, job.hirerId, "interview_kit_job", job.id)) {
      return res.status(403).json({ error: "Forbidden: Requisition belongs to another organization." });
    }
  }
  const jobCompetencies = jobId ? db.getJobCompetencies(jobId) : [];
  const kit = await generateHirerInterviewKit({
    candidateName,
    jobTitle,
    candidateSkills,
    jobCompetencies,
    candidateGaps,
    hirerUser: req.user,
  });
  return res.json(kit);
});

// 9. Recruitment Pipeline (Tenant-Isolated Kanban Data)
router.get("/pipeline", requirePermission("review_candidates"), (req, res) => {
  const { jobId } = req.query;
  let apps = getTenantApplications(req);
  if (jobId && jobId !== "all") {
    apps = apps.filter((a) => a.jobId === jobId);
  }

  const pipeline = {
    applied: apps.filter((a) => a.status === "Applied"),
    underReview: apps.filter((a) => a.status === "Under Review"),
    shortlisted: apps.filter((a) => a.status === "Shortlisted"),
    interview: apps.filter((a) => a.status === "Interview"),
    selected: apps.filter((a) => a.status === "Selected"),
    rejected: apps.filter((a) => a.status === "Rejected"),
  };

  return res.json({ pipeline, total: apps.length });
});

// 10. Hiring Analytics (Tenant-Isolated)
router.get("/analytics", (req, res) => {
  const jobs = getTenantJobs(req);
  const allApps = getTenantApplications(req);

  const applicationTrends = [
    { month: "Jun", applications: 12, shortlisted: 3, hires: 1 },
    { month: "Jul", applications: 19, shortlisted: 6, hires: 2 },
    { month: "Aug", applications: 28, shortlisted: 9, hires: 3 },
    { month: "Sep", applications: 34, shortlisted: 11, hires: 4 },
    { month: "Oct", applications: 48, shortlisted: 16, hires: 5 },
    { month: "Nov", applications: allApps.length, shortlisted: allApps.filter((a) => a.status === "Shortlisted").length, hires: allApps.filter((a) => a.status === "Selected").length },
  ];

  const candidateSources = [
    { name: "Direct Portal", value: 45, fill: "#7667FF" },
    { name: "AI Semantic Match", value: 35, fill: "#38C9E8" },
    { name: "Referrals", value: 12, fill: "#10B981" },
    { name: "LinkedIn Inbound", value: 8, fill: "#F59E0B" },
  ];

  const jobPerformance = jobs.map((j) => ({
    title: j.title.length > 20 ? j.title.substring(0, 20) + "..." : j.title,
    applicants: j.applicantsCount || 0,
    matchRate: j.matchRate || 90,
  }));

  return res.json({
    metrics: {
      averageTimeToHire: "18 days",
      interviewPassRate: "34%",
      offerAcceptanceRate: "88%",
      costPerHireSavings: "$4,200",
    },
    applicationTrends,
    candidateSources,
    jobPerformance,
  });
});

// 11. Conversational Orbit AI for Hirers (ChatGPT-Style + Multi-Tenant Tool Isolation)
mountOrbitRoutes(router, { portalRole: "hirer" });

// 12. Central AI System Health & Observability (Hirer/Admin Only)
router.get("/ai/health", (req, res) => {
  const health = aiOrchestrator.getSystemHealth();
  return res.json(health);
});

// 13. AI Audit & Transaction Logs (Tenant-Scoped)
router.get("/ai/logs", requireRole("hirer", "hirer_admin", "admin"), (req, res) => {
  const companyId = getCompanyScopeId(req.user);
  const allLogs = db.getAILogs();
  const logs =
    req.user.role === "admin"
      ? allLogs
      : allLogs.filter((l) => l.companyId === companyId || l.userId === req.user.id);
  return res.json({ logs });
});

// 14. Security Telemetry & Operational Backup Control (Hirer Admin / Admin)
router.get("/security-logs", requireRole("hirer", "hirer_admin", "admin"), (req, res) => {
  const logs = db.getSecurityLogs({
    companyId: req.user.role === "admin" ? null : getCompanyScopeId(req.user),
    limit: req.query.limit || 100,
  });
  return res.json({ logs });
});

router.post("/admin/backup", requireRole("hirer_admin", "admin"), (req, res) => {
  const snap = db.createBackupSnapshot(`admin_${req.user.id}`);
  logSecurityEvent({
    ...reqSecurityMeta(req),
    eventType: "DATABASE_BACKUP_CREATED",
    severity: "info",
    outcome: "success",
    message: `Created encrypted/restricted-mode backup snapshot (${snap.filename}).`,
  });
  return res.json({ message: "Database snapshot created.", snapshot: { filename: snap.filename, createdAt: snap.createdAt } });
});

export default router;
