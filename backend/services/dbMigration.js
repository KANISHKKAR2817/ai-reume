/**
 * RESUMEIQ / TalentOrbit Semantic Database Migration Engine
 * Ensures backward-compatibility, schema versioning, and zero-loss initialization
 * across all 27 recruitment database collections.
 */

import { SEED_SKILLS, SEED_SKILL_RELATIONS } from "../data/seeds/skillsData.js";
import { SEED_COMPANIES } from "../data/seeds/companiesData.js";
import { SEED_HIRERS } from "../data/seeds/hirersData.js";
import { SEED_CANDIDATES } from "../data/seeds/candidatesData.js";
import { SEED_JOBS } from "../data/seeds/jobsData.js";
import {
  SEED_CANDIDATE_SKILLS,
  SEED_JOB_COMPETENCIES,
  SEED_CANDIDATE_PROJECTS,
  SEED_CANDIDATE_EDUCATION,
  SEED_CANDIDATE_CERTIFICATIONS,
  SEED_MATCH_ANALYSES,
  SEED_ASSESSMENTS,
  SEED_ASSESSMENT_QUESTIONS,
  SEED_ASSESSMENT_RESULTS,
  SEED_INTERVIEW_QUESTIONS,
  SEED_INTERVIEW_EVALUATIONS,
  SEED_RECOMMENDATIONS,
  SEED_RECRUITER_ACTIVITIES,
  SEED_HIRING_PIPELINES
} from "../data/seeds/intelligenceData.js";

export const TARGET_SCHEMA_VERSION = "3.5.0-semantic";

export const ALL_COLLECTIONS = [
  "users",
  "companies",
  "jobs",
  "applications",
  "savedJobs",
  "interviews",
  "notifications",
  "resumeAnalyses",
  "resumeBuilderDrafts",
  "aiLogs",
  "auditLogs",
  "skills",
  "skillRelations",
  "candidateSkills",
  "jobCompetencies",
  "candidateProjects",
  "candidateEducation",
  "candidateCertifications",
  "matchAnalyses",
  "assessments",
  "assessmentQuestions",
  "assessmentResults",
  "interviewQuestions",
  "interviewEvaluations",
  "recommendations",
  "recruiterActivities",
  "hiringPipelines"
];

/**
 * Migrate existing database object in-memory to the target semantic schema.
 * Merges existing data with new collections without overwriting user changes or credentials.
 */
export function migrateDatabase(existingDb = {}) {
  const migrated = { ...existingDb };

  // Set schema version
  migrated.schemaVersion = TARGET_SCHEMA_VERSION;
  migrated.lastMigratedAt = new Date().toISOString();

  // 1. Ensure all 27 collection arrays exist
  ALL_COLLECTIONS.forEach((coll) => {
    if (!Array.isArray(migrated[coll])) {
      migrated[coll] = [];
    }
  });

  // 2. Users (Preserve existing users and enrich seed candidates/hirers with new semantic fields)
  const existingUserIndices = new Map(migrated.users.map((u, idx) => [u.id, idx]));
  const existingUserEmails = new Set(migrated.users.map((u) => (u.email || "").toLowerCase().trim()));

  // Seed Candidates (40)
  SEED_CANDIDATES.forEach((cand) => {
    const cleanEmail = cand.email.toLowerCase().trim();
    if (existingUserIndices.has(cand.id)) {
      // Enrich existing record with new metadata without overwriting user credentials
      const idx = existingUserIndices.get(cand.id);
      const existing = migrated.users[idx];
      migrated.users[idx] = {
        ...cand,
        ...existing,
        profile: {
          ...cand.profile,
          ...(existing.profile || {}),
          education: existing.profile?.education?.length ? existing.profile.education : cand.profile.education,
          experience: existing.profile?.experience?.length ? existing.profile.experience : cand.profile.experience,
          projects: existing.profile?.projects?.length ? existing.profile.projects : cand.profile.projects,
          certifications: existing.profile?.certifications?.length ? existing.profile.certifications : cand.profile.certifications,
          discipline: existing.profile?.discipline || cand.profile.discipline,
        },
      };
    } else if (!existingUserEmails.has(cleanEmail)) {
      migrated.users.push(cand);
      existingUserIndices.set(cand.id, migrated.users.length - 1);
      existingUserEmails.add(cleanEmail);
    }
  });

  // Seed Hirers (8)
  SEED_HIRERS.forEach((hirer) => {
    const cleanEmail = hirer.email.toLowerCase().trim();
    if (existingUserIndices.has(hirer.id)) {
      const idx = existingUserIndices.get(hirer.id);
      const existing = migrated.users[idx];
      migrated.users[idx] = {
        ...hirer,
        ...existing,
        companyId: existing.companyId || hirer.companyId,
        hiringDepartment: existing.hiringDepartment || hirer.hiringDepartment,
        permissions: existing.permissions || hirer.permissions,
        recruitmentStatistics: existing.recruitmentStatistics || hirer.recruitmentStatistics,
      };
    } else if (!existingUserEmails.has(cleanEmail)) {
      migrated.users.push(hirer);
      existingUserIndices.set(hirer.id, migrated.users.length - 1);
      existingUserEmails.add(cleanEmail);
    }
  });

  // Ensure all existing hirers have valid enterprise references
  migrated.users.forEach((u) => {
    if (u.role === "hirer") {
      if (!u.companyId) u.companyId = "comp-1";
      if (!u.companyName) u.companyName = "Nexus Intelligence Labs";
      if (!u.hiringDepartment) u.hiringDepartment = "Talent Acquisition";
    }
  });

  // 3. Companies (Preserve existing, merge new seed companies and enrich)
  const existingCompIndices = new Map(migrated.companies.map((c, idx) => [c.id, idx]));
  SEED_COMPANIES.forEach((comp) => {
    if (existingCompIndices.has(comp.id)) {
      const idx = existingCompIndices.get(comp.id);
      migrated.companies[idx] = { ...comp, ...migrated.companies[idx] };
    } else {
      migrated.companies.push(comp);
      existingCompIndices.set(comp.id, migrated.companies.length - 1);
    }
  });

  // 4. Jobs (Preserve existing jobs, enrich foreign keys companyId and hirerId)
  const existingJobIndices = new Map(migrated.jobs.map((j, idx) => [j.id, idx]));
  SEED_JOBS.forEach((job) => {
    if (existingJobIndices.has(job.id)) {
      const idx = existingJobIndices.get(job.id);
      const existing = migrated.jobs[idx];
      migrated.jobs[idx] = {
        ...job,
        ...existing,
        companyId: existing.companyId || job.companyId,
        hirerId: existing.hirerId || job.hirerId,
      };
    } else {
      migrated.jobs.push(job);
      existingJobIndices.set(job.id, migrated.jobs.length - 1);
    }
  });

  // 5. Skills & Skill Relations
  if (migrated.skills.length === 0) {
    migrated.skills = [...SEED_SKILLS];
  } else {
    const existingSkillIds = new Set(migrated.skills.map((s) => s.id));
    SEED_SKILLS.forEach((s) => {
      if (!existingSkillIds.has(s.id)) migrated.skills.push(s);
    });
  }

  if (migrated.skillRelations.length === 0) {
    migrated.skillRelations = [...SEED_SKILL_RELATIONS];
  }

  // 6. Candidate Skills
  if (migrated.candidateSkills.length === 0) {
    migrated.candidateSkills = [...SEED_CANDIDATE_SKILLS];
  }

  // 7. Job Competencies
  if (migrated.jobCompetencies.length === 0) {
    migrated.jobCompetencies = [...SEED_JOB_COMPETENCIES];
  }

  // 8. Candidate Projects
  if (migrated.candidateProjects.length === 0) {
    migrated.candidateProjects = [...SEED_CANDIDATE_PROJECTS];
  }

  // 9. Candidate Education & Certifications
  if (migrated.candidateEducation.length === 0) {
    migrated.candidateEducation = [...SEED_CANDIDATE_EDUCATION];
  }
  if (migrated.candidateCertifications.length === 0) {
    migrated.candidateCertifications = [...SEED_CANDIDATE_CERTIFICATIONS];
  }

  // 10. Match Analyses
  if (migrated.matchAnalyses.length === 0) {
    migrated.matchAnalyses = [...SEED_MATCH_ANALYSES];
  }

  // 11. Assessments, Questions, Results
  if (migrated.assessments.length === 0) {
    migrated.assessments = [...SEED_ASSESSMENTS];
  }
  if (migrated.assessmentQuestions.length === 0) {
    migrated.assessmentQuestions = [...SEED_ASSESSMENT_QUESTIONS];
  }
  if (migrated.assessmentResults.length === 0) {
    migrated.assessmentResults = [...SEED_ASSESSMENT_RESULTS];
  }

  // 12. Interview Questions & Evaluations
  if (migrated.interviewQuestions.length === 0) {
    migrated.interviewQuestions = [...SEED_INTERVIEW_QUESTIONS];
  }
  if (migrated.interviewEvaluations.length === 0) {
    migrated.interviewEvaluations = [...SEED_INTERVIEW_EVALUATIONS];
  }

  // 13. Recommendations
  if (migrated.recommendations.length === 0) {
    migrated.recommendations = [...SEED_RECOMMENDATIONS];
  }

  // 14. Recruiter Activities & Hiring Pipelines
  if (migrated.recruiterActivities.length === 0) {
    migrated.recruiterActivities = [...SEED_RECRUITER_ACTIVITIES];
  }
  if (migrated.hiringPipelines.length === 0) {
    migrated.hiringPipelines = [...SEED_HIRING_PIPELINES];
  }

  return migrated;
}
