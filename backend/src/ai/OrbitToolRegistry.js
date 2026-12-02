/**
 * OrbitToolRegistry.js
 * Controlled, schema-validated, RBAC-enforced RESUMEIQ tool registry for Orbit AI.
 * Security invariants:
 * - Zero arbitrary code execution, shell calls, or unrestricted DB queries
 * - Strict backend authorization verified BEFORE invoking any service
 * - Invokes existing RESUMEIQ domain services directly rather than duplicating business logic
 */

import { z } from "zod";
import { db } from "../../services/db.js";
import { getCompanyScopeId, isHirerRole } from "../../middleware/authMiddleware.js";
import { calculateDeterministicSkillGap } from "../../ai/career/skillGapAnalyzer.js";

const CandidateQuerySchema = z.object({
  query: z.string().max(1000).optional().default(""),
  targetRole: z.string().max(160).optional(),
});

const HirerQuerySchema = z.object({
  query: z.string().max(1000).optional().default(""),
  jobId: z.string().max(80).optional(),
});

export class OrbitToolRegistry {
  constructor() {
    this.tools = new Map();
    this.registerBuiltInTools();
  }

  registerTool(def) {
    this.tools.set(def.name, def);
  }

  listAvailableTools(role = "candidate") {
    const out = [];
    for (const tool of this.tools.values()) {
      if (tool.allowedRoles.includes(role) || (isHirerRole(role) && tool.allowedRoles.includes("hirer"))) {
        out.push({
          name: tool.name,
          description: tool.description,
          allowedRoles: tool.allowedRoles,
        });
      }
    }
    return out;
  }

  /**
   * Executes an allowlisted tool strictly after RBAC & schema checks.
   */
  async executeTool(name, input = {}, { user, orchestrator }) {
    const tool = this.tools.get(name);
    if (!tool) {
      return { ok: false, error: `Unknown tool: ${name}` };
    }

    if (!user || !user.id) {
      return { ok: false, error: "Authentication required for tool execution." };
    }

    const userHasRole =
      tool.allowedRoles.includes(user.role) ||
      (isHirerRole(user.role) && tool.allowedRoles.includes("hirer"));
    if (!userHasRole) {
      return { ok: false, error: `Forbidden: Role '${user.role}' cannot access '${name}'.` };
    }

    const parsed = tool.inputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Invalid tool input parameters." };
    }

    try {
      const data = await tool.handler(parsed.data, { user, orchestrator });
      return { ok: true, tool: name, data };
    } catch (err) {
      return { ok: false, tool: name, error: err.message || "Tool execution error" };
    }
  }

  /**
   * Runs multiple read/analysis tools cleanly in parallel and builds a unified factual context object.
   */
  async executeToolPlan(toolNames = [], input = {}, { user, orchestrator }) {
    if (!Array.isArray(toolNames) || toolNames.length === 0) return null;
    const unique = [...new Set(toolNames)].slice(0, 4);
    const settled = await Promise.all(
      unique.map((name) => this.executeTool(name, input, { user, orchestrator }))
    );

    const results = {};
    const invoked = [];
    for (const r of settled) {
      if (r.ok) {
        results[r.tool] = r.data;
        invoked.push(r.tool);
      } else {
        results[r.tool || "error"] = { unavailable: r.error };
      }
    }
    return { invokedTools: invoked, data: results };
  }

  registerBuiltInTools() {
    // 1. Candidate Profile
    this.registerTool({
      name: "get_candidate_profile",
      description: "Retrieve authenticated candidate profile, skills, goals, and missing profile fields.",
      allowedRoles: ["candidate"],
      inputSchema: CandidateQuerySchema,
      handler: async (_args, { user, orchestrator }) => {
        const freshUser = db.findUserById(user.id) || user;
        const ctx = orchestrator.context.buildCandidateContext(freshUser);
        return {
          fullName: ctx.fullName,
          headline: ctx.headline || null,
          targetRole: ctx.targetRole || null,
          experienceYears: ctx.experienceYears ?? null,
          atsScore: ctx.atsScore ?? null,
          skills: ctx.skills,
          projectsCount: ctx.projects.length,
          educationCount: ctx.education.length,
          certificationsCount: ctx.certifications.length,
          missingContext: ctx.missingContext,
        };
      },
    });

    // 2. Candidate Resume Analysis & ATS Audit
    this.registerTool({
      name: "get_resume_analysis",
      description: "Inspect candidate's uploaded resume text and run live deterministic ATS analysis.",
      allowedRoles: ["candidate"],
      inputSchema: CandidateQuerySchema,
      handler: async (_args, { user, orchestrator }) => {
        const freshUser = db.findUserById(user.id) || user;
        const latest = db.getLatestResumeAnalysis(freshUser.id);
        const rawText = freshUser.profile?.resumeText || latest?.extractedResumeText || "";
        if (!rawText || rawText.trim().length < 40) {
          return {
            hasResume: false,
            storedAtsScore: freshUser.profile?.atsScore ?? null,
            message: "No resume file or text has been uploaded yet. User should upload in AI Resume Analyzer or paste resume text.",
          };
        }
        const ats = orchestrator.explainability.calculateATSScore(rawText, freshUser.profile?.targetRole || "", "");
        return {
          hasResume: true,
          fileName: latest?.fileName || null,
          overallATSScore: ats.overallATSScore,
          scoringVersion: ats.scoringVersion,
          pointsBreakdown: ats.pointsBreakdown,
          missingElements: ats.missingElements,
          matchedKeywords: ats.matchedKeywords.slice(0, 12),
          demonstratedSkills: ats.demonstratedSkills.slice(0, 12),
          mentionedOnlySkills: ats.mentionedOnlySkills.slice(0, 8),
          weaknesses: latest?.weaknesses?.slice(0, 4) || [],
        };
      },
    });

    // 3. Semantic Job Matching
    this.registerTool({
      name: "find_matching_jobs",
      description: "Compute deterministic semantic fit between authenticated candidate and open RESUMEIQ jobs.",
      allowedRoles: ["candidate"],
      inputSchema: CandidateQuerySchema,
      handler: async (_args, { user, orchestrator }) => {
        const freshUser = db.findUserById(user.id) || user;
        const ctx = orchestrator.context.buildCandidateContext(freshUser);
        const jobs = db.getJobs().filter((j) => j.status === "published").slice(0, 20);
        const ranked = jobs
          .map((job) => {
            const m = orchestrator.explainability.calculateTwoSidedJobMatch({
              candidateProfile: freshUser,
              candidateContext: ctx,
              job,
            });
            return {
              jobId: job.id,
              title: job.title,
              company: job.company,
              location: job.location,
              workMode: job.workMode,
              matchScore: m.matchScore,
              matchRating: m.matchRating,
              matchedSkills: (m.matchedSkills || []).slice(0, 5),
              missingSkills: (m.missingSkills || []).slice(0, 4),
            };
          })
          .sort((a, b) => b.matchScore - a.matchScore)
          .slice(0, 5);

        return { totalJobsEvaluated: jobs.length, topMatches: ranked };
      },
    });

    // 4. Candidate Application Status
    this.registerTool({
      name: "get_application_status",
      description: "Retrieve candidate's own job applications and upcoming interviews.",
      allowedRoles: ["candidate"],
      inputSchema: CandidateQuerySchema,
      handler: async (_args, { user }) => {
        const apps = db.getApplicationsByCandidate(user.id).map((a) => ({
          id: a.id,
          jobTitle: a.jobTitle,
          company: a.company,
          status: a.status,
          matchScore: a.matchScore ?? null,
          appliedAt: a.appliedAt,
        }));
        const interviews = db.getInterviewsByCandidate(user.id).map((i) => ({
          jobTitle: i.jobTitle,
          date: i.date,
          time: i.time,
          status: i.status,
          type: i.type,
        }));
        return { applicationsCount: apps.length, applications: apps.slice(0, 8), interviews };
      },
    });

    // 5. Skill Gap & Roadmap
    this.registerTool({
      name: "generate_skill_gap_and_roadmap",
      description: "Calculate skill readiness & prioritized gap roadmap for candidate's target role.",
      allowedRoles: ["candidate"],
      inputSchema: CandidateQuerySchema,
      handler: async (args, { user, orchestrator }) => {
        const freshUser = db.findUserById(user.id) || user;
        const ctx = orchestrator.context.buildCandidateContext(freshUser);
        const target = args.targetRole || ctx.targetRole || "Senior Software Engineer";
        const sg = calculateDeterministicSkillGap(ctx.skills, target, ctx);
        return {
          targetRole: target,
          readinessScore: sg.readinessScore,
          existingSkills: sg.existingSkills,
          missingSkills: sg.missingSkills,
          prioritySkillsToLearn: (sg.prioritySkillsToLearn || []).slice(0, 4),
          suggestedProjects: (sg.suggestedProjects || []).slice(0, 2),
        };
      },
    });

    // 6. Candidate Interview Prep
    this.registerTool({
      name: "generate_interview_prep",
      description: "Generate role-aligned technical & behavioral practice questions for candidate.",
      allowedRoles: ["candidate"],
      inputSchema: CandidateQuerySchema,
      handler: async (args, { user, orchestrator }) => {
        const freshUser = db.findUserById(user.id) || user;
        const target = args.targetRole || freshUser.profile?.targetRole || "Software Engineer";
        const prep = await orchestrator.generateInterviewPrep({
          roleTitle: target,
          candidateUser: freshUser,
        });
        return {
          roleTitle: prep.roleTitle,
          questions: (prep.questions || []).slice(0, 3).map((q) => ({
            category: q.category,
            question: q.question,
            keyPointsToHit: q.keyPointsToHit,
          })),
        };
      },
    });

    // 7. Hirer: Authorized Company Jobs
    this.registerTool({
      name: "get_authorized_jobs",
      description: "Retrieve jobs strictly scoped to the authenticated hirer's authorized companyId.",
      allowedRoles: ["hirer", "hirer_admin", "recruiter", "interviewer", "admin"],
      inputSchema: HirerQuerySchema,
      handler: async (_args, { user }) => {
        const companyId = getCompanyScopeId(user);
        const jobs =
          user.role === "admin"
            ? db.getJobs()
            : db.getJobs().filter((j) => j.companyId === companyId || (!j.companyId && j.hirerId === user.id));
        return {
          companyId,
          companyName: db.getCompany(companyId)?.name || user.companyName || "Organization",
          jobsCount: jobs.length,
          jobs: jobs.slice(0, 12).map((j) => ({
            id: j.id,
            title: j.title,
            department: j.department,
            status: j.status,
            applicantsCount: j.applicantsCount || 0,
            requiredSkills: j.requiredSkills || [],
          })),
        };
      },
    });

    // 8. Hirer: Summarize Authorized Applicants (Strict Company Isolation)
    this.registerTool({
      name: "summarize_authorized_applicants",
      description: "Summarize candidate applications belonging exclusively to the authenticated hirer's organization.",
      allowedRoles: ["hirer", "hirer_admin", "recruiter", "interviewer", "admin"],
      inputSchema: HirerQuerySchema,
      handler: async (args, { user, orchestrator }) => {
        const tenant = orchestrator.retrieval.retrieveHirerTenantEvidence(user);
        let apps = tenant?.applications || [];
        if (args.jobId) {
          apps = apps.filter((a) => a.jobId === args.jobId);
        }
        const sorted = [...apps].sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
        return {
          tenantId: tenant?.company?.id || getCompanyScopeId(user),
          companyName: tenant?.company?.name || user.companyName || "Organization",
          totalAuthorizedApplicants: apps.length,
          topApplicants: sorted.slice(0, 8).map((a) => ({
            id: a.id,
            name: a.candidateName || a.name,
            appliedRole: a.appliedRole,
            status: a.status,
            matchScore: a.matchScore ?? null,
            atsScore: a.atsScore ?? null,
            skills: (a.skills || []).slice(0, 6),
          })),
        };
      },
    });

    // 9. Hirer: Pipeline Diagnostics
    this.registerTool({
      name: "get_pipeline_diagnostics",
      description: "Compute stage distribution and review bottlenecks within hirer's company pipeline.",
      allowedRoles: ["hirer", "hirer_admin", "recruiter", "interviewer", "admin"],
      inputSchema: HirerQuerySchema,
      handler: async (_args, { user, orchestrator }) => {
        const tenant = orchestrator.retrieval.retrieveHirerTenantEvidence(user);
        const apps = tenant?.applications || [];
        const stages = {};
        for (const a of apps) {
          stages[a.status || "Applied"] = (stages[a.status || "Applied"] || 0) + 1;
        }
        return {
          companyName: tenant?.company?.name || user.companyName,
          totalApplications: apps.length,
          stagesBreakdown: stages,
          underReviewCount: stages["Under Review"] || 0,
        };
      },
    });

    // 10. Hirer: Generate Structured Interview Questions
    this.registerTool({
      name: "generate_interview_questions",
      description: "Retrieve competency-mapped interview questions for an authorized job requisition.",
      allowedRoles: ["hirer", "hirer_admin", "recruiter", "interviewer", "admin"],
      inputSchema: HirerQuerySchema,
      handler: async (args, { user, orchestrator }) => {
        const tenant = orchestrator.retrieval.retrieveHirerTenantEvidence(user);
        const jobs = tenant?.jobs || [];
        const targetJob = (args.jobId ? jobs.find((j) => j.id === args.jobId) : jobs[0]) || null;
        if (!targetJob) return { message: "No authorized job requisition found for interview questions." };
        const competencies = db.getJobCompetencies(targetJob.id);
        return {
          jobId: targetJob.id,
          jobTitle: targetJob.title,
          requiredSkills: targetJob.requiredSkills || [],
          competenciesCount: competencies.length,
        };
      },
    });
  }
}

export const orbitToolRegistry = new OrbitToolRegistry();
