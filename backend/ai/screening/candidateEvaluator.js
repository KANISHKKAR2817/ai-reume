/**
 * candidateEvaluator.js
 * Comprehensive Evidence-Grounded Candidate Evaluation and Bulk Screening Engine.
 */

import { aiOrchestrator } from "../../src/ai/AIOrchestrator.js";
import { explainabilityEngine } from "../../src/ai/ExplainabilityEngine.js";
import { retrievalEngine } from "../../src/ai/RetrievalEngine.js";

export async function bulkScreenApplicants({ job, applicants = [], hirerUser = null }) {
  return await aiOrchestrator.bulkScreenCandidates({ job, applicants, hirerUser });
}

export function compareCandidates(candidatesList, job) {
  return candidatesList.map((c) => {
    const candEvidence = c.candidateId ? retrievalEngine.retrieveCandidateEvidence(c.candidateId) : null;
    const mergedSkills = Array.from(
      new Set([
        ...(c.skills || c.profile?.skills || []),
        ...(candEvidence?.skillRecords || []).map((sr) => sr.skillName),
      ])
    );

    const expYears = c.experience
      ? Number(String(c.experience).match(/\d+/)?.[0])
      : (candEvidence?.user?.profile?.experienceYears ?? c.profile?.experienceYears ?? null);

    const match = explainabilityEngine.calculateTwoSidedJobMatch({
      candidateProfile: { skills: mergedSkills, experienceYears: expYears },
      candidateContext: {
        skills: mergedSkills,
        experienceYears: expYears,
        projects: candEvidence?.projects || c.projects || [],
        education: candEvidence?.education || c.education || [],
        certifications: candEvidence?.certifications || c.certifications || [],
        resumeText: c.resumeSummary || candEvidence?.latestAnalysis?.extractedResumeText || "",
      },
      job: job || { title: "Technical Role", requiredSkills: [] },
    });

    return {
      id: c.id,
      name: c.name || c.candidateName || c.fullName || "Candidate",
      role: c.appliedRole || c.profile?.targetRole || job?.title || "Candidate",
      headline: c.appliedRole || candEvidence?.user?.profile?.headline || c.profile?.headline || "Technical Applicant",
      avatar: c.candidateAvatar || c.avatar || candEvidence?.user?.avatar || null,
      matchScore: match.matchScore,
      matchRating: match.matchRating,
      experience: c.experience || (expYears !== null ? `${expYears} years` : "Not specified"),
      atsScore: c.atsScore ?? candEvidence?.latestAnalysis?.overall_score ?? null,
      skills: mergedSkills,
      matchedSkillsCount: match.matchingSkills.length,
      matchedSkills: match.matchingSkills,
      missingSkills: match.missingSkills,
      relatedSkills: match.relatedSkills,
      dimensionScores: match.dimensionScores,
      requirementBreakdown: match.requirementBreakdown,
      unknownInformation: match.unknownInformation,
      recommendationTag: match.matchScore >= 85 ? "Fast-Track to Interview" : match.matchScore >= 68 ? "Recruiter Review" : "Secondary Alignment",
      recommendation: match.matchScore >= 85 ? "Fast-Track to Interview" : match.matchScore >= 68 ? "Recommend Recruiter Review" : "Secondary Alignment",
      biasFreeAudit: match.biasFreeAuditStatement,
    };
  });
}

export default { bulkScreenApplicants, compareCandidates };
