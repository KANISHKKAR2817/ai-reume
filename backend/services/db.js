import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { migrateDatabase, TARGET_SCHEMA_VERSION, ALL_COLLECTIONS } from "./dbMigration.js";
import { registerSecurityLogSink } from "./securityLogger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, "../data");
const DB_FILE = path.join(DATA_DIR, "db.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Generate collision-resistant unique IDs with semantic prefix
function generateId(prefix = "rec") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
}

// In-memory master database instance
let database = {
  schemaVersion: TARGET_SCHEMA_VERSION,
  users: [],
  companies: [],
  jobs: [],
  applications: [],
  savedJobs: [],
  interviews: [],
  notifications: [],
  resumeAnalyses: [],
  resumeBuilderDrafts: [],
  aiLogs: [],
  auditLogs: [],
  skills: [],
  skillRelations: [],
  candidateSkills: [],
  jobCompetencies: [],
  candidateProjects: [],
  candidateEducation: [],
  candidateCertifications: [],
  matchAnalyses: [],
  assessments: [],
  assessmentQuestions: [],
  assessmentResults: [],
  interviewQuestions: [],
  interviewEvaluations: [],
  recommendations: [],
  recruiterActivities: [],
  hiringPipelines: [],
  refreshTokens: [],
  securityLogs: []
};

// Load and atomically migrate database
function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      try {
        const parsed = JSON.parse(data);
        database = migrateDatabase(parsed);
      } catch (parseErr) {
        console.error("⚠️ Corrupt db.json detected. Backing up and initializing fresh schema:", parseErr.message);
        fs.copyFileSync(DB_FILE, `${DB_FILE}.corrupt.${Date.now()}`);
        database = migrateDatabase({});
      }
    } else {
      database = migrateDatabase({});
    }
    saveDatabase();
  } catch (err) {
    console.error("Error reading or migrating db.json:", err.message);
  }
}

// Safe atomic file persistence (write to temp file then rename)
function saveDatabase() {
  const tempFile = `${DB_FILE}.tmp.${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  try {
    fs.writeFileSync(tempFile, JSON.stringify(database, null, 2), "utf-8");
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error("Error saving db.json atomically:", err.message);
    if (fs.existsSync(tempFile)) {
      try { fs.unlinkSync(tempFile); } catch (e) {}
    }
  }
}

// Initialize database on module load
loadDatabase();

// Register persisted security log sink
registerSecurityLogSink((entry) => {
  if (!Array.isArray(database.securityLogs)) database.securityLogs = [];
  database.securityLogs.unshift(entry);
  if (database.securityLogs.length > 1000) {
    database.securityLogs.length = 1000;
  }
  saveDatabase();
});

/**
 * Public User Sanitization Helper (strips passwordHash and sensitive reset tokens/fields)
 */
export function sanitizeUser(user) {
  if (!user) return null;
  const {
    passwordHash,
    resetToken,
    resetTokenHash,
    resetTokenExpires,
    failedLoginAttempts,
    lockUntil,
    ...clean
  } = user;
  return clean;
}

/**
 * RESUMEIQ / TalentOrbit Comprehensive Semantic Database Service
 */
export const db = {
  // Database Metadata & Diagnostic Inspection
  sanitizeUser: (user) => sanitizeUser(user),
  getSchemaVersion: () => database.schemaVersion || TARGET_SCHEMA_VERSION,
  getCollections: () => ALL_COLLECTIONS,
  getStats: () => {
    const stats = {};
    ALL_COLLECTIONS.forEach((c) => {
      stats[c] = Array.isArray(database[c]) ? database[c].length : 0;
    });
    return stats;
  },

  // ==========================================
  // 1. USERS & AUTHENTICATION
  // ==========================================
  getUsers: () => database.users,
  findUserByEmail: (email) => {
    if (!email) return null;
    const clean = email.trim().toLowerCase();
    const exact = database.users.find((u) => u.email.toLowerCase() === clean);
    if (exact) return exact;
    // Inter-domain alias compatibility
    if (clean.includes("@talentorbit.ai")) {
      const alias = clean.replace("@talentorbit.ai", "@resumeiq.ai");
      return database.users.find((u) => u.email.toLowerCase() === alias);
    }
    if (clean.includes("@resumeiq.ai")) {
      const alias = clean.replace("@resumeiq.ai", "@talentorbit.ai");
      return database.users.find((u) => u.email.toLowerCase() === alias);
    }
    return null;
  },
  findUserById: (id) => database.users.find((u) => u.id === id),
  findUserByGoogleId: (googleId) => database.users.find((u) => u.googleId === googleId),
  findUserByGithubId: (githubId) => database.users.find((u) => u.githubId === githubId),
  findUserByResetToken: (token) => {
    if (!token) return null;
    const tokenHash = crypto.createHash("sha256").update(String(token)).digest("hex");
    return database.users.find(
      (u) =>
        u.resetTokenExpires &&
        u.resetTokenExpires > Date.now() &&
        ((u.resetTokenHash && u.resetTokenHash === tokenHash) ||
          (u.resetToken && u.resetToken === token))
    );
  },
  createUser: (userData) => {
    const newUser = {
      id: generateId("usr"),
      failedLoginAttempts: 0,
      lockUntil: null,
      tokenVersion: 1,
      status: "active",
      emailVerified: Boolean(userData.emailVerified),
      privacySettings: {
        resumeVisibility: "applied_only", // private | applied_only | recruiters
        allowAiProcessing: true,
        profileSearchable: false,
      },
      createdAt: new Date().toISOString(),
      ...userData,
    };
    database.users.push(newUser);
    saveDatabase();
    return newUser;
  },
  updateUser: (id, updates) => {
    const idx = database.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    database.users[idx] = { ...database.users[idx], ...updates, updatedAt: new Date().toISOString() };
    saveDatabase();
    return database.users[idx];
  },

  // ==========================================
  // 2. COMPANIES
  // ==========================================
  getCompanies: () => database.companies,
  getCompany: (id = "comp-1") => database.companies.find((c) => c.id === id) || database.companies[0],
  createCompany: (companyData) => {
    const newComp = {
      id: generateId("comp"),
      verified: true,
      createdAt: new Date().toISOString(),
      ...companyData,
    };
    database.companies.push(newComp);
    saveDatabase();
    return newComp;
  },
  updateCompany: (id, updates) => {
    const idx = database.companies.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    database.companies[idx] = { ...database.companies[idx], ...updates, updatedAt: new Date().toISOString() };
    saveDatabase();
    return database.companies[idx];
  },
  deleteCompany: (id) => {
    const before = database.companies.length;
    database.companies = database.companies.filter((c) => c.id !== id);
    if (database.companies.length !== before) saveDatabase();
    return before !== database.companies.length;
  },

  // ==========================================
  // 3. JOBS
  // ==========================================
  getJobs: () => database.jobs,
  getJobById: (id) => database.jobs.find((j) => j.id === id),
  createJob: (jobData) => {
    const newJob = {
      id: "job-" + (database.jobs.length + 1),
      companyId: jobData.companyId || "comp_nexus",
      hirerId: jobData.hirerId || "usr_hirer_demo",
      postedDate: new Date().toISOString().split("T")[0],
      applicantsCount: 0,
      matchRate: 90,
      status: "published",
      hiringStages: ["Applied", "Under Review", "Shortlisted", "Technical Interview", "Offer"],
      ...jobData,
    };
    database.jobs.unshift(newJob);
    saveDatabase();
    return newJob;
  },
  updateJob: (id, updates) => {
    const idx = database.jobs.findIndex((j) => j.id === id);
    if (idx === -1) return null;
    database.jobs[idx] = { ...database.jobs[idx], ...updates, updatedAt: new Date().toISOString() };
    saveDatabase();
    return database.jobs[idx];
  },
  deleteJob: (id) => {
    const idx = database.jobs.findIndex((j) => j.id === id);
    if (idx === -1) return false;
    database.jobs.splice(idx, 1);
    saveDatabase();
    return true;
  },

  // ==========================================
  // 4. APPLICATIONS (Duplicate Prevention)
  // ==========================================
  getApplications: () => database.applications,
  getApplicationsByCandidate: (candidateId) => database.applications.filter((a) => a.candidateId === candidateId),
  getApplicationsByJob: (jobId) => database.applications.filter((a) => a.jobId === jobId),
  getApplicationById: (id) => database.applications.find((a) => a.id === id),
  createApplication: (appData) => {
    // Prevent duplicate application for the same candidate and job
    const existing = database.applications.find(
      (a) => a.candidateId === appData.candidateId && a.jobId === appData.jobId
    );
    if (existing) {
      return existing;
    }

    const newApp = {
      id: generateId("app"),
      appliedAt: new Date().toISOString(),
      status: "Applied",
      statusHistory: [{ status: "Applied", timestamp: new Date().toISOString() }],
      recruiterNotes: "",
      ...appData,
    };
    database.applications.unshift(newApp);

    // Increment applicantsCount on the job
    const job = database.jobs.find((j) => j.id === appData.jobId);
    if (job) job.applicantsCount = (job.applicantsCount || 0) + 1;

    // Log recruiter activity
    db.createRecruiterActivity({
      action: "CANDIDATE_APPLIED",
      targetCandidateId: appData.candidateId,
      targetCandidateName: appData.candidateName || "Candidate",
      targetJobId: appData.jobId,
      targetJobTitle: appData.jobTitle || "Job Requisition",
      details: `${appData.candidateName || "Candidate"} applied for ${appData.jobTitle || "position"}.`
    });

    saveDatabase();
    return newApp;
  },
  updateApplicationStatus: (id, newStatus, note = "", actor = "Recruiter") => {
    const app = database.applications.find((a) => a.id === id);
    if (!app) return null;

    app.status = newStatus;
    if (note) app.recruiterNotes = note;
    if (!app.statusHistory) app.statusHistory = [];
    app.statusHistory.push({ status: newStatus, timestamp: new Date().toISOString(), note });
    app.updatedAt = new Date().toISOString();

    // Auto-create notification for candidate
    db.createNotification({
      userId: app.candidateId,
      title: `Application Status: ${newStatus}`,
      message: `Your application for ${app.jobTitle} at ${app.company} has been updated to "${newStatus}".`,
      link: "my-applications",
      type: newStatus === "Shortlisted" || newStatus === "Selected" || newStatus === "Interview" ? "success" : newStatus === "Rejected" ? "error" : "info",
    });

    // Record audit log
    db.createAuditLog({
      action: "APPLICATION_STATUS_UPDATED",
      actor,
      details: `Moved candidate ${app.candidateName} application for ${app.jobTitle} to "${newStatus}"`,
    });

    saveDatabase();
    return app;
  },

  // ==========================================
  // 5. SAVED JOBS (Duplicate Prevention)
  // ==========================================
  getSavedJobs: (candidateId) => database.savedJobs.filter((s) => s.candidateId === candidateId),
  saveJob: (candidateId, jobId) => {
    const existing = database.savedJobs.find((s) => s.candidateId === candidateId && s.jobId === jobId);
    if (existing) return existing;
    const item = { candidateId, jobId, savedAt: new Date().toISOString() };
    database.savedJobs.unshift(item);
    saveDatabase();
    return item;
  },
  removeSavedJob: (candidateId, jobId) => {
    database.savedJobs = database.savedJobs.filter((s) => !(s.candidateId === candidateId && s.jobId === jobId));
    saveDatabase();
    return true;
  },

  // ==========================================
  // 6. INTERVIEWS
  // ==========================================
  getInterviews: () => database.interviews,
  getInterviewById: (id) => database.interviews.find((i) => i.id === id) || null,
  getInterviewsByCandidate: (candidateId) => database.interviews.filter((i) => i.candidateId === candidateId),
  getInterviewsByHirer: (hirerId) => database.interviews.filter((i) => i.hirerId === hirerId || !i.hirerId),
  createInterview: (interviewData) => {
    const newInt = {
      id: generateId("int"),
      status: "Scheduled",
      createdAt: new Date().toISOString(),
      meetUrl: `https://meet.resumeiq.ai/${Date.now().toString(36)}`,
      ...interviewData,
    };
    database.interviews.unshift(newInt);

    // Notify candidate
    db.createNotification({
      userId: newInt.candidateId,
      title: "Interview Scheduled! 📅",
      message: `An interview for ${newInt.jobTitle} has been scheduled for ${newInt.date} at ${newInt.time}.`,
      link: "my-applications",
      type: "success",
    });

    // Recruiter Activity
    db.createRecruiterActivity({
      hirerId: newInt.hirerId,
      hirerName: newInt.hirerName || "Recruiter",
      action: "INTERVIEW_SCHEDULED",
      targetCandidateId: newInt.candidateId,
      targetCandidateName: newInt.candidateName,
      targetJobId: newInt.jobId,
      targetJobTitle: newInt.jobTitle,
      details: `Scheduled interview on ${newInt.date} at ${newInt.time}.`
    });

    saveDatabase();
    return newInt;
  },
  updateInterviewScorecard: (id, scorecardData) => {
    const int = database.interviews.find((i) => i.id === id);
    if (!int) return null;
    int.scorecard = scorecardData;
    int.status = "Completed";
    int.updatedAt = new Date().toISOString();
    saveDatabase();
    return int;
  },

  // ==========================================
  // 7. NOTIFICATIONS
  // ==========================================
  getNotifications: (userId) => database.notifications.filter((n) => n.userId === userId),
  getNotificationById: (id) => database.notifications.find((n) => n.id === id) || null,
  createNotification: (notifData) => {
    const newNotif = {
      id: generateId("notif"),
      createdAt: new Date().toISOString(),
      isRead: false,
      ...notifData,
    };
    database.notifications.unshift(newNotif);
    saveDatabase();
    return newNotif;
  },
  markNotificationRead: (id) => {
    const notif = database.notifications.find((n) => n.id === id);
    if (notif) notif.isRead = true;
    saveDatabase();
    return notif;
  },
  markAllNotificationsRead: (userId) => {
    database.notifications.forEach((n) => {
      if (n.userId === userId) n.isRead = true;
    });
    saveDatabase();
    return true;
  },

  // ==========================================
  // 8. RESUME ANALYSES
  // ==========================================
  getLatestResumeAnalysis: (candidateId) => {
    const analyses = database.resumeAnalyses || [];
    return (
      analyses
        .filter((a) => a.candidateId === candidateId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null
    );
  },
  saveResumeAnalysis: (analysisData) => {
    if (!database.resumeAnalyses) database.resumeAnalyses = [];
    const newAnalysis = {
      id: generateId("analysis"),
      createdAt: new Date().toISOString(),
      ...analysisData,
    };
    database.resumeAnalyses.unshift(newAnalysis);
    saveDatabase();
    return newAnalysis;
  },

  // ==========================================
  // 9. RESUME BUILDER DRAFTS
  // ==========================================
  getResumeDrafts: (candidateId) => database.resumeBuilderDrafts.filter((d) => d.candidateId === candidateId),
  getResumeDraftById: (id) => database.resumeBuilderDrafts.find((d) => d.id === id) || null,
  saveResumeDraft: (draftData) => {
    const existingIdx = database.resumeBuilderDrafts.findIndex((d) => d.id === draftData.id);
    if (existingIdx !== -1) {
      database.resumeBuilderDrafts[existingIdx] = {
        ...database.resumeBuilderDrafts[existingIdx],
        ...draftData,
        updatedAt: new Date().toISOString(),
      };
      saveDatabase();
      return database.resumeBuilderDrafts[existingIdx];
    }
    const newDraft = {
      id: generateId("res"),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...draftData,
    };
    database.resumeBuilderDrafts.unshift(newDraft);
    saveDatabase();
    return newDraft;
  },
  deleteResumeDraft: (id) => {
    database.resumeBuilderDrafts = database.resumeBuilderDrafts.filter((d) => d.id !== id);
    saveDatabase();
    return true;
  },

  // ==========================================
  // 10. AI TRANSACTION LOGS & FEEDBACK
  // ==========================================
  getAILogs: () => database.aiLogs || [],
  createAILog: (logEntry) => {
    if (!database.aiLogs) database.aiLogs = [];
    database.aiLogs.unshift(logEntry);
    if (database.aiLogs.length > 500) database.aiLogs.pop();
    saveDatabase();
    return logEntry;
  },
  getAIFeedback: () => database.aiFeedback || [],
  saveAIFeedback: (feedbackEntry) => {
    if (!database.aiFeedback) database.aiFeedback = [];
    database.aiFeedback.unshift(feedbackEntry);
    if (database.aiFeedback.length > 500) database.aiFeedback.pop();
    saveDatabase();
    return feedbackEntry;
  },

  // ==========================================
  // 11. AUDIT LOGS
  // ==========================================
  getAuditLogs: () => database.auditLogs,
  createAuditLog: ({ action, actor, details }) => {
    const log = {
      id: generateId("audit"),
      action,
      actor,
      details,
      timestamp: new Date().toISOString(),
    };
    database.auditLogs.unshift(log);
    saveDatabase();
    return log;
  },

  // ==========================================
  // 12. SKILLS & SKILL RELATIONS
  // ==========================================
  getSkills: (filters = {}) => {
    let result = database.skills || [];
    if (filters.category) {
      result = result.filter((s) => s.category.toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.aliases?.some((a) => a.toLowerCase().includes(q)) ||
          s.keywords?.some((k) => k.toLowerCase().includes(q))
      );
    }
    return result;
  },
  getSkillById: (id) => (database.skills || []).find((s) => s.id === id),
  findSkillByName: (name) => {
    if (!name) return null;
    const clean = name.trim().toLowerCase();
    return (
      (database.skills || []).find(
        (s) => s.name.toLowerCase() === clean || s.aliases?.some((a) => a.toLowerCase() === clean)
      ) || null
    );
  },
  getRelatedSkills: (skillId) => {
    const directRelations = (database.skillRelations || []).filter(
      (r) => r.sourceSkillId === skillId || r.targetSkillId === skillId
    );
    const relatedIds = directRelations.map((r) => (r.sourceSkillId === skillId ? r.targetSkillId : r.sourceSkillId));
    return (database.skills || []).filter((s) => relatedIds.includes(s.id));
  },
  createSkill: (skillData) => {
    const newSkill = {
      id: skillData.id || "skill-" + skillData.name.toLowerCase().replace(/[^a-z0-9]/g, "-"),
      aliases: [],
      keywords: [],
      relatedSkills: [],
      transferableSkills: [],
      ...skillData,
    };
    database.skills.push(newSkill);
    saveDatabase();
    return newSkill;
  },
  updateSkill: (id, updates) => {
    const idx = (database.skills || []).findIndex((s) => s.id === id);
    if (idx === -1) return null;
    database.skills[idx] = { ...database.skills[idx], ...updates };
    saveDatabase();
    return database.skills[idx];
  },
  getSkillRelations: (skillId) => {
    if (!skillId) return database.skillRelations || [];
    return (database.skillRelations || []).filter(
      (r) => r.sourceSkillId === skillId || r.targetSkillId === skillId
    );
  },

  // ==========================================
  // 13. CANDIDATE SKILL INTELLIGENCE
  // ==========================================
  getCandidateSkills: (candidateId) =>
    (database.candidateSkills || []).filter((cs) => cs.candidateId === candidateId),
  updateCandidateSkills: (candidateId, skillsArray = []) => {
    // Replace candidate skills with updated array while preserving verification evidence
    database.candidateSkills = (database.candidateSkills || []).filter((cs) => cs.candidateId !== candidateId);
    skillsArray.forEach((sk) => {
      database.candidateSkills.push({
        id: generateId("csk"),
        candidateId,
        verificationStatus: "self_reported",
        evidence: [],
        ...sk,
      });
    });
    saveDatabase();
    return database.candidateSkills.filter((cs) => cs.candidateId === candidateId);
  },

  // ==========================================
  // 14. CANDIDATE PROJECTS, EDUCATION & CERTS
  // ==========================================
  getCandidateProjects: (candidateId) =>
    (database.candidateProjects || []).filter((p) => p.candidateId === candidateId),
  addCandidateProject: (projectData) => {
    const newProj = {
      id: generateId("proj"),
      verificationStatus: "verified",
      createdAt: new Date().toISOString(),
      ...projectData,
    };
    database.candidateProjects.unshift(newProj);
    saveDatabase();
    return newProj;
  },

  getCandidateEducation: (candidateId) =>
    (database.candidateEducation || []).filter((e) => e.candidateId === candidateId),
  addCandidateEducation: (eduData) => {
    const newEdu = {
      id: generateId("edu"),
      verificationStatus: "verified",
      ...eduData,
    };
    database.candidateEducation.push(newEdu);
    saveDatabase();
    return newEdu;
  },

  getCandidateCertifications: (candidateId) =>
    (database.candidateCertifications || []).filter((c) => c.candidateId === candidateId),
  addCandidateCertification: (certData) => {
    const newCert = {
      id: generateId("cert"),
      verificationStatus: "verified",
      ...certData,
    };
    database.candidateCertifications.push(newCert);
    saveDatabase();
    return newCert;
  },

  // ==========================================
  // 15. JOB COMPETENCIES
  // ==========================================
  getJobCompetencies: (jobId) =>
    (database.jobCompetencies || []).filter((jc) => jc.jobId === jobId),
  createJobCompetency: (competencyData) => {
    const newComp = {
      id: generateId("jcomp"),
      ...competencyData,
    };
    database.jobCompetencies.push(newComp);
    saveDatabase();
    return newComp;
  },
  updateJobCompetency: (id, updates) => {
    const idx = (database.jobCompetencies || []).findIndex((jc) => jc.id === id);
    if (idx === -1) return null;
    database.jobCompetencies[idx] = { ...database.jobCompetencies[idx], ...updates };
    saveDatabase();
    return database.jobCompetencies[idx];
  },
  deleteJobCompetency: (id) => {
    const idx = (database.jobCompetencies || []).findIndex((jc) => jc.id === id);
    if (idx === -1) return false;
    database.jobCompetencies.splice(idx, 1);
    saveDatabase();
    return true;
  },

  // ==========================================
  // 16. EXPLAINABLE MATCH ANALYSES
  // ==========================================
  getMatchAnalyses: (filters = {}) => {
    let result = database.matchAnalyses || [];
    if (filters.candidateId) result = result.filter((m) => m.candidateId === filters.candidateId);
    if (filters.jobId) result = result.filter((m) => m.jobId === filters.jobId);
    return result;
  },
  getMatchAnalysisById: (id) => (database.matchAnalyses || []).find((m) => m.id === id),
  getMatchesByCandidate: (candidateId) =>
    (database.matchAnalyses || []).filter((m) => m.candidateId === candidateId),
  getMatchesByJob: (jobId) =>
    (database.matchAnalyses || []).filter((m) => m.jobId === jobId),
  saveMatchAnalysis: (analysisData) => {
    const newMatch = {
      id: generateId("match"),
      createdAt: new Date().toISOString(),
      ...analysisData,
    };
    database.matchAnalyses.unshift(newMatch);
    saveDatabase();
    return newMatch;
  },

  // ==========================================
  // 17. ASSESSMENTS
  // ==========================================
  getAssessments: (filters = {}) => {
    let result = database.assessments || [];
    if (filters.category) result = result.filter((a) => a.category.toLowerCase() === filters.category.toLowerCase());
    return result;
  },
  getAssessmentById: (id) => (database.assessments || []).find((a) => a.id === id),
  createAssessment: (assessmentData) => {
    const newAsm = {
      id: generateId("asm"),
      createdAt: new Date().toISOString(),
      ...assessmentData,
    };
    database.assessments.push(newAsm);
    saveDatabase();
    return newAsm;
  },
  getAssessmentQuestions: (assessmentId) =>
    (database.assessmentQuestions || []).filter((q) => q.assessmentId === assessmentId),
  saveAssessmentResult: (resultData) => {
    const newRes = {
      id: generateId("asm-res"),
      completedAt: new Date().toISOString(),
      ...resultData,
    };
    database.assessmentResults.unshift(newRes);
    saveDatabase();
    return newRes;
  },
  getAssessmentResultsByCandidate: (candidateId) =>
    (database.assessmentResults || []).filter((r) => r.candidateId === candidateId),

  // ==========================================
  // 18. INTERVIEW QUESTIONS & EVALUATIONS
  // ==========================================
  getInterviewQuestions: (jobId) => {
    if (!jobId) return database.interviewQuestions || [];
    return (database.interviewQuestions || []).filter((iq) => iq.jobId === jobId);
  },
  createInterviewQuestion: (questionData) => {
    const newQ = {
      id: generateId("iq"),
      ...questionData,
    };
    database.interviewQuestions.push(newQ);
    saveDatabase();
    return newQ;
  },
  getInterviewEvaluations: (interviewId) => {
    if (!interviewId) return database.interviewEvaluations || [];
    return (database.interviewEvaluations || []).filter((ie) => ie.interviewId === interviewId);
  },
  saveInterviewEvaluation: (evalData) => {
    const newEval = {
      id: generateId("inteval"),
      createdAt: new Date().toISOString(),
      ...evalData,
    };
    database.interviewEvaluations.unshift(newEval);
    saveDatabase();
    return newEval;
  },

  // ==========================================
  // 19. RECOMMENDATIONS
  // ==========================================
  getRecommendations: (userId, targetType) => {
    let result = database.recommendations || [];
    if (userId) result = result.filter((r) => r.userId === userId);
    if (targetType) result = result.filter((r) => r.targetType === targetType);
    return result;
  },
  getRecommendationById: (id) => (database.recommendations || []).find((r) => r.id === id) || null,
  createRecommendation: (recData) => {
    const newRec = {
      id: generateId("rec"),
      isRead: false,
      createdAt: new Date().toISOString(),
      ...recData,
    };
    database.recommendations.unshift(newRec);
    saveDatabase();
    return newRec;
  },
  markRecommendationRead: (id) => {
    const rec = (database.recommendations || []).find((r) => r.id === id);
    if (rec) rec.isRead = true;
    saveDatabase();
    return rec;
  },

  // ==========================================
  // 20. RECRUITER ACTIVITIES & PIPELINES
  // ==========================================
  getRecruiterActivities: (hirerId) => {
    if (!hirerId) return database.recruiterActivities || [];
    return (database.recruiterActivities || []).filter((ra) => ra.hirerId === hirerId || !ra.hirerId);
  },
  createRecruiterActivity: (activityData) => {
    const newAct = {
      id: generateId("act"),
      timestamp: new Date().toISOString(),
      ...activityData,
    };
    database.recruiterActivities.unshift(newAct);
    saveDatabase();
    return newAct;
  },
  getHiringPipeline: (jobId) =>
    (database.hiringPipelines || []).find((hp) => hp.jobId === jobId) || null,
  updateHiringPipeline: (jobId, pipelineData) => {
    const idx = (database.hiringPipelines || []).findIndex((hp) => hp.jobId === jobId);
    if (idx !== -1) {
      database.hiringPipelines[idx] = {
        ...database.hiringPipelines[idx],
        ...pipelineData,
        updatedAt: new Date().toISOString(),
      };
      saveDatabase();
      return database.hiringPipelines[idx];
    }
    const newPipe = {
      id: generateId("pipe"),
      jobId,
      updatedAt: new Date().toISOString(),
      ...pipelineData,
    };
    database.hiringPipelines.push(newPipe);
    saveDatabase();
    return newPipe;
  },

  // ==========================================
  // 21. FILTERING, SEARCH & PAGINATION HELPERS
  // ==========================================
  searchCandidates: (query = "", filters = {}) => {
    const q = query.toLowerCase().trim();
    let candidates = database.users.filter((u) => u.role === "candidate");

    if (filters.discipline) {
      candidates = candidates.filter(
        (c) => c.profile?.discipline?.toLowerCase() === filters.discipline.toLowerCase()
      );
    }
    if (filters.minAts) {
      candidates = candidates.filter((c) => (c.profile?.atsScore || 0) >= filters.minAts);
    }
    if (q) {
      candidates = candidates.filter((c) => {
        const text = `${c.fullName} ${c.profile?.headline} ${c.profile?.skills?.join(" ")} ${c.profile?.location}`.toLowerCase();
        return text.includes(q);
      });
    }
    return candidates;
  },

  searchJobs: (query = "", filters = {}) => {
    const q = query.toLowerCase().trim();
    let jobs = database.jobs || [];

    if (filters.workMode) {
      jobs = jobs.filter((j) => j.workMode?.toLowerCase() === filters.workMode.toLowerCase());
    }
    if (filters.companyId) {
      jobs = jobs.filter((j) => j.companyId === filters.companyId);
    }
    if (q) {
      jobs = jobs.filter((j) => {
        const text = `${j.title} ${j.company} ${j.requiredSkills?.join(" ")} ${j.location}`.toLowerCase();
        return text.includes(q);
      });
    }
    return jobs;
  },

  paginate: (items = [], page = 1, limit = 10) => {
    const p = Math.max(1, parseInt(page, 10) || 1);
    const l = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const start = (p - 1) * l;
    const end = start + l;
    return {
      items: items.slice(start, end),
      pagination: {
        total: items.length,
        page: p,
        limit: l,
        totalPages: Math.ceil(items.length / l),
      },
    };
  },

  // ==========================================
  // 22. SESSIONS & REFRESH TOKEN ROTATION
  // ==========================================
  storeRefreshToken: ({ tokenHash, userId, familyId, expiresAt, userAgent = "", ip = "" }) => {
    if (!Array.isArray(database.refreshTokens)) database.refreshTokens = [];
    const now = Date.now();
    // Prune expired tokens opportunistically (max 2000 active sessions stored)
    database.refreshTokens = database.refreshTokens.filter((t) => t.expiresAt > now).slice(0, 1999);
    const record = {
      tokenHash,
      userId,
      familyId,
      expiresAt,
      revoked: false,
      revokedAt: null,
      replacedByHash: null,
      userAgent: String(userAgent || "").slice(0, 180),
      ip: String(ip || "").slice(0, 64),
      createdAt: new Date().toISOString(),
    };
    database.refreshTokens.unshift(record);
    saveDatabase();
    return record;
  },
  findRefreshToken: (tokenHash) =>
    (database.refreshTokens || []).find((t) => t.tokenHash === tokenHash) || null,
  revokeRefreshToken: (tokenHash, replacedByHash = null) => {
    const rec = (database.refreshTokens || []).find((t) => t.tokenHash === tokenHash);
    if (!rec) return false;
    rec.revoked = true;
    rec.revokedAt = new Date().toISOString();
    if (replacedByHash) rec.replacedByHash = replacedByHash;
    saveDatabase();
    return true;
  },
  revokeTokenFamily: (familyId) => {
    if (!familyId || !Array.isArray(database.refreshTokens)) return 0;
    let count = 0;
    database.refreshTokens.forEach((t) => {
      if (t.familyId === familyId && !t.revoked) {
        t.revoked = true;
        t.revokedAt = new Date().toISOString();
        count += 1;
      }
    });
    if (count > 0) saveDatabase();
    return count;
  },
  revokeAllUserSessions: (userId) => {
    const user = database.users.find((u) => u.id === userId);
    if (user) {
      user.tokenVersion = (user.tokenVersion || 1) + 1;
      user.updatedAt = new Date().toISOString();
    }
    if (Array.isArray(database.refreshTokens)) {
      database.refreshTokens.forEach((t) => {
        if (t.userId === userId && !t.revoked) {
          t.revoked = true;
          t.revokedAt = new Date().toISOString();
        }
      });
    }
    saveDatabase();
    return true;
  },

  // ==========================================
  // 23. SECURITY LOGS & PRIVACY / DATA GOVERNANCE
  // ==========================================
  getSecurityLogs: ({ companyId = null, userId = null, limit = 100 } = {}) => {
    let logs = database.securityLogs || [];
    if (companyId) logs = logs.filter((l) => l.companyId === companyId);
    if (userId) logs = logs.filter((l) => l.userId === userId);
    return logs.slice(0, Math.min(Math.max(Number(limit) || 100, 1), 250));
  },
  getUserPrivacy: (userId) => {
    const user = database.users.find((u) => u.id === userId);
    if (!user) return null;
    return {
      resumeVisibility: user.privacySettings?.resumeVisibility || "applied_only",
      allowAiProcessing: user.privacySettings?.allowAiProcessing !== false,
      profileSearchable: Boolean(user.privacySettings?.profileSearchable),
      updatedAt: user.privacySettings?.updatedAt || user.updatedAt || user.createdAt,
    };
  },
  updateUserPrivacy: (userId, settings = {}) => {
    const user = database.users.find((u) => u.id === userId);
    if (!user) return null;
    const allowedVis = ["private", "applied_only", "recruiters"];
    const nextPrivacy = {
      resumeVisibility: allowedVis.includes(settings.resumeVisibility)
        ? settings.resumeVisibility
        : user.privacySettings?.resumeVisibility || "applied_only",
      allowAiProcessing:
        typeof settings.allowAiProcessing === "boolean"
          ? settings.allowAiProcessing
          : user.privacySettings?.allowAiProcessing !== false,
      profileSearchable:
        typeof settings.profileSearchable === "boolean"
          ? settings.profileSearchable
          : Boolean(user.privacySettings?.profileSearchable),
      updatedAt: new Date().toISOString(),
    };
    user.privacySettings = nextPrivacy;
    user.updatedAt = new Date().toISOString();
    saveDatabase();
    return nextPrivacy;
  },
  exportCandidateData: (candidateId) => {
    const user = database.users.find((u) => u.id === candidateId);
    if (!user) return null;
    return {
      exportedAt: new Date().toISOString(),
      schemaVersion: database.schemaVersion,
      account: sanitizeUser(user),
      privacySettings: db.getUserPrivacy(candidateId),
      skills: (database.candidateSkills || []).filter((s) => s.candidateId === candidateId),
      projects: (database.candidateProjects || []).filter((p) => p.candidateId === candidateId),
      education: (database.candidateEducation || []).filter((e) => e.candidateId === candidateId),
      certifications: (database.candidateCertifications || []).filter((c) => c.candidateId === candidateId),
      resumeAnalyses: (database.resumeAnalyses || []).filter((a) => a.candidateId === candidateId),
      resumeDrafts: (database.resumeBuilderDrafts || []).filter((d) => d.candidateId === candidateId),
      applications: (database.applications || []).filter((a) => a.candidateId === candidateId),
      savedJobs: (database.savedJobs || []).filter((s) => s.candidateId === candidateId),
      interviews: (database.interviews || []).filter((i) => i.candidateId === candidateId),
      assessmentResults: (database.assessmentResults || []).filter((r) => r.candidateId === candidateId),
      notifications: (database.notifications || []).filter((n) => n.userId === candidateId),
    };
  },
  deleteCandidateResumeData: (candidateId) => {
    const user = database.users.find((u) => u.id === candidateId);
    if (!user) return false;
    if (user.profile) {
      delete user.profile.resumeText;
      delete user.profile.parsedResume;
      delete user.profile.lastResumeFileName;
      user.profile.atsScore = 0;
    }
    database.resumeAnalyses = (database.resumeAnalyses || []).filter((a) => a.candidateId !== candidateId);
    database.resumeBuilderDrafts = (database.resumeBuilderDrafts || []).filter(
      (d) => d.candidateId !== candidateId
    );
    database.candidateSkills = (database.candidateSkills || []).filter((s) => s.candidateId !== candidateId);
    database.matchAnalyses = (database.matchAnalyses || []).filter((m) => m.candidateId !== candidateId);
    user.updatedAt = new Date().toISOString();
    saveDatabase();
    return true;
  },
  deleteCandidateAccount: (candidateId) => {
    const idx = database.users.findIndex((u) => u.id === candidateId);
    if (idx === -1) return false;
    db.revokeAllUserSessions(candidateId);
    database.users.splice(idx, 1);
    database.resumeAnalyses = (database.resumeAnalyses || []).filter((a) => a.candidateId !== candidateId);
    database.resumeBuilderDrafts = (database.resumeBuilderDrafts || []).filter(
      (d) => d.candidateId !== candidateId
    );
    database.candidateSkills = (database.candidateSkills || []).filter((s) => s.candidateId !== candidateId);
    database.candidateProjects = (database.candidateProjects || []).filter((p) => p.candidateId !== candidateId);
    database.candidateEducation = (database.candidateEducation || []).filter((e) => e.candidateId !== candidateId);
    database.candidateCertifications = (database.candidateCertifications || []).filter(
      (c) => c.candidateId !== candidateId
    );
    database.savedJobs = (database.savedJobs || []).filter((s) => s.candidateId !== candidateId);
    database.notifications = (database.notifications || []).filter((n) => n.userId !== candidateId);
    database.matchAnalyses = (database.matchAnalyses || []).filter((m) => m.candidateId !== candidateId);
    database.recommendations = (database.recommendations || []).filter((r) => r.userId !== candidateId);
    database.assessmentResults = (database.assessmentResults || []).filter((r) => r.candidateId !== candidateId);
    database.refreshTokens = (database.refreshTokens || []).filter((t) => t.userId !== candidateId);
    // Pseudonymize active application records rather than corrupting company applicant counts
    (database.applications || []).forEach((app) => {
      if (app.candidateId === candidateId) {
        app.candidateName = "Deleted Candidate";
        app.candidateEmail = "[REDACTED]";
        app.anonymized = true;
        app.updatedAt = new Date().toISOString();
      }
    });
    saveDatabase();
    return true;
  },

  // ==========================================
  // 24. BACKUP & RETENTION HELPERS
  // ==========================================
  createBackupSnapshot: (reason = "manual") => {
    const backupDir = path.join(DATA_DIR, "backups");
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const safeReason = String(reason || "manual").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
    const filename = `db.backup.${stamp}.${safeReason}.json`;
    const dest = path.join(backupDir, filename);
    fs.writeFileSync(dest, JSON.stringify(database, null, 2), { encoding: "utf-8", mode: 0o600 });

    // Retention policy: keep latest 10 backup files
    try {
      const files = fs
        .readdirSync(backupDir)
        .filter((f) => f.startsWith("db.backup.") && f.endsWith(".json"))
        .sort()
        .reverse();
      files.slice(10).forEach((oldFile) => {
        try { fs.unlinkSync(path.join(backupDir, oldFile)); } catch {}
      });
    } catch {}

    return { filename, path: dest, createdAt: new Date().toISOString() };
  },
  cleanupExpiredRecords: () => {
    const now = Date.now();
    let purgedRefresh = 0;
    let purgedReset = 0;
    if (Array.isArray(database.refreshTokens)) {
      const before = database.refreshTokens.length;
      database.refreshTokens = database.refreshTokens.filter((t) => t.expiresAt > now);
      purgedRefresh = before - database.refreshTokens.length;
    }
    database.users.forEach((u) => {
      if (u.resetTokenExpires && u.resetTokenExpires <= now) {
        delete u.resetToken;
        delete u.resetTokenHash;
        delete u.resetTokenExpires;
        purgedReset += 1;
      }
    });
    if (purgedRefresh > 0 || purgedReset > 0) saveDatabase();
    return { purgedRefresh, purgedReset };
  },
};
