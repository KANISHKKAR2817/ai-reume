/**
 * ContextBuilder.js
 * Context Intelligence Engine enforcing authorized candidate/hirer data boundaries,
 * distinguishing verified facts from assumptions, and surfacing missing/stale context.
 */

import { retrievalEngine } from "./RetrievalEngine.js";
import { tokenManager } from "./TokenManager.js";

export class ContextBuilder {
  /**
   * Build complete authorized candidate context from user record + semantic DB graph.
   */
  buildCandidateContext(candidateUser, options = {}) {
    if (!candidateUser) {
      throw new Error("[ContextBuilder] Candidate user is required.");
    }
    if (candidateUser.role && candidateUser.role !== "candidate") {
      throw new Error("[ContextBuilder] Unauthorized role for candidate context.");
    }

    const retrieved = candidateUser.id ? retrievalEngine.retrieveCandidateEvidence(candidateUser.id) : null;
    const freshUser = retrieved?.user || candidateUser;
    const profile = freshUser.profile || {};

    const explicitResume = (options.resumeText || "").trim();
    const savedResumeText = (profile.resumeText || retrieved?.latestAnalysis?.extractedResumeText || "").trim();
    const activeResumeText = explicitResume || savedResumeText;

    const resumeSource = explicitResume
      ? "current_submission"
      : profile.resumeText
      ? "candidate_profile"
      : retrieved?.latestAnalysis?.extractedResumeText
      ? "previous_analysis"
      : "missing";

    const verifiedSkills = (retrieved?.skillRecords || []).map((sr) => ({
      name: sr.skillName,
      proficiency: sr.proficiency || "unverified",
      yearsOfExperience: sr.yearsOfExperience ?? null,
      verificationStatus: sr.verificationStatus || "self_reported",
      evidence: Array.isArray(sr.evidence) ? sr.evidence : [],
    }));

    const profileSkills = Array.isArray(profile.skills) ? [...profile.skills] : [];
    const mergedSkills = Array.from(
      new Set([...verifiedSkills.map((v) => v.name), ...profileSkills])
    );

    const projects = (retrieved?.projects?.length ? retrieved.projects : profile.projects || []).map((p) => ({
      title: p.title || p.name || "Untitled Project",
      description: p.description || p.summary || "",
      architecture: p.architecture || "",
      techStack: p.techStack || p.technologies || [],
      outcomes: p.outcomes || p.impact || [],
      verificationStatus: p.verificationStatus || "self_reported",
    }));

    const education = (retrieved?.education?.length ? retrieved.education : profile.education || []).map((e) =>
      typeof e === "string"
        ? { degree: e, institution: "Not specified", verificationStatus: "self_reported" }
        : {
            degree: e.degree || e.title || "",
            field: e.field || e.major || "",
            institution: e.institution || e.school || "",
            graduationYear: e.graduationYear || e.year || null,
            verificationStatus: e.verificationStatus || "self_reported",
          }
    );

    const certifications = (retrieved?.certifications?.length ? retrieved.certifications : profile.certifications || []).map((c) =>
      typeof c === "string"
        ? { name: c, verificationStatus: "self_reported" }
        : {
            name: c.name || c.title || "",
            issuer: c.issuer || c.organization || "",
            year: c.year || null,
            verificationStatus: c.verificationStatus || "self_reported",
          }
    );

    const missingContext = [];
    if (!activeResumeText) missingContext.push("No uploaded or saved resume text available.");
    if (mergedSkills.length === 0) missingContext.push("No technical skills listed in profile.");
    if (projects.length === 0) missingContext.push("No project evidence records in database.");
    if (education.length === 0) missingContext.push("No education history recorded.");
    if (certifications.length === 0) missingContext.push("No certifications recorded.");
    if (!profile.targetRole) missingContext.push("Target role has not been explicitly confirmed.");

    const staleWarnings = [];
    if (retrieved?.analysisStale) {
      staleWarnings.push(
        `Latest saved resume analysis (${retrieved.latestAnalysis?.createdAt?.split("T")[0]}) is over 30 days old.`
      );
    }

    const jobDetails = options.jobRequisition?.id
      ? retrievalEngine.retrieveJobDetails(options.jobRequisition.id)
      : null;
    const job = jobDetails?.job || options.jobRequisition || null;

    return {
      userId: freshUser.id || null,
      userRole: "candidate",
      fullName: freshUser.fullName || "Candidate",
      headline: profile.headline || "",
      targetRole: options.targetRole || profile.targetRole || null,
      careerGoals: profile.careerObjective || profile.bio || null,
      experienceYears: profile.experienceYears !== undefined ? Number(profile.experienceYears) : null,
      skills: mergedSkills,
      verifiedSkillRecords: verifiedSkills,
      experience: Array.isArray(profile.experience) ? profile.experience : [],
      projects,
      education,
      certifications,
      atsScore: retrieved?.latestAnalysis?.overall_score ?? profile.atsScore ?? null,
      resumeDraftsCount: retrieved?.resumeDrafts?.length || 0,
      latestAnalysisSummary: retrieved?.latestAnalysis
        ? {
            score: retrieved.latestAnalysis.overall_score,
            createdAt: retrieved.latestAnalysis.createdAt,
            strengths: retrieved.latestAnalysis.strengths || [],
            weaknesses: retrieved.latestAnalysis.weaknesses || [],
            isStale: retrieved.analysisStale,
          }
        : null,
      activeApplicationsCount: retrieved?.applications?.length || 0,
      savedJobsCount: retrieved?.savedJobs?.length || 0,
      assessmentResults: retrieved?.assessmentResults || [],
      resumeText: tokenManager.fitToBudget(activeResumeText, 4000),
      rawResumeText: activeResumeText,
      resumeSource,
      jobContext: job
        ? {
            id: job.id,
            title: job.title,
            company: job.company,
            experienceRange: job.experienceRange || null,
            requiredSkills: job.requiredSkills || [],
            preferredSkills: job.preferredSkills || [],
            competencies: jobDetails?.competencies || [],
            description: tokenManager.fitToBudget(job.description || "", 1200),
          }
        : null,
      missingContext,
      staleWarnings,
    };
  }

  /**
   * Build strictly tenant-isolated hirer context using verified company boundaries.
   */
  buildHirerContext(hirerUser, companyData = null, jobs = null, applicants = null) {
    if (!hirerUser || hirerUser.role !== "hirer") {
      throw new Error("[ContextBuilder] Invalid hirer user authorization.");
    }

    const companyId = hirerUser.companyId || companyData?.id || null;
    const companyName = hirerUser.companyName || companyData?.name || null;

    if (!companyId && !companyName) {
      throw new Error("[ContextBuilder] Hirer user lacks company tenant association.");
    }

    const tenantGraph = retrievalEngine.retrieveHirerTenantEvidence(hirerUser);

    // Filter passed jobs OR use tenantGraph jobs — NEVER allow jobs without matching companyId/companyName
    const sourceJobs = Array.isArray(jobs) ? jobs : tenantGraph?.jobs || [];
    const authorizedJobs = sourceJobs
      .filter((j) => {
        if (companyId && j.companyId) return j.companyId === companyId;
        if (companyName && j.company) return j.company.toLowerCase() === companyName.toLowerCase();
        return false;
      })
      .map((j) => ({
        id: j.id,
        title: j.title,
        department: j.department || "Unspecified",
        requiredSkills: j.requiredSkills || [],
        preferredSkills: j.preferredSkills || [],
        experienceRange: j.experienceRange || null,
        openings: j.openings || 1,
        status: j.status || "published",
        salary: j.salary || null,
      }));

    const authorizedJobIds = new Set(authorizedJobs.map((j) => j.id));

    const sourceApps = Array.isArray(applicants) ? applicants : tenantGraph?.applications || [];
    const authorizedApplicants = sourceApps
      .filter((a) => a.jobId && authorizedJobIds.has(a.jobId))
      .map((a) => ({
        id: a.id,
        candidateId: a.candidateId,
        jobId: a.jobId,
        name: a.candidateName || a.name || "Applicant",
        appliedRole: a.appliedRole || a.jobTitle || "Role Unspecified",
        skills: Array.isArray(a.skills) ? a.skills : [],
        experience: a.experience || null,
        atsScore: typeof a.atsScore === "number" ? a.atsScore : null,
        matchScore: typeof a.matchScore === "number" ? a.matchScore : null,
        status: a.status || "Under Review",
        resumeSummary: a.resumeSummary || null,
        projectsCount: Array.isArray(a.projects) ? a.projects.length : 0,
        projects: (a.projects || []).slice(0, 3).map((p) => p.title || p.name),
        education: a.education || [],
        certifications: a.certifications || [],
        interviewScorecard: a.interviewScorecard || null,
      }));

    const resolvedCompany = tenantGraph?.company || companyData || {};

    return {
      userId: hirerUser.id,
      userRole: "hirer",
      tenantId: companyId || resolvedCompany.id,
      permissions: hirerUser.permissions || ["manage_jobs", "screen_candidates", "evaluate_interviews"],
      companyContext: {
        id: companyId || resolvedCompany.id || null,
        companyName: companyName || resolvedCompany.name || "Authorized Organization",
        industry: resolvedCompany.industry || null,
        size: resolvedCompany.size || null,
      },
      jobsContext: authorizedJobs,
      applicantsContext: authorizedApplicants.slice(0, 50),
      interviewsContext: tenantGraph?.interviews || [],
      jobCompetencies: tenantGraph?.jobCompetencies || {},
    };
  }
}

export const contextBuilder = new ContextBuilder();
