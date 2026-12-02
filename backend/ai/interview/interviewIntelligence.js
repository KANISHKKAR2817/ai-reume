/**
 * interviewIntelligence.js
 * AI Interview Preparation, STAR Method Assessment, and Structured Scorecard Kits.
 */

import { aiOrchestrator } from "../../src/ai/AIOrchestrator.js";

export async function generateCandidateInterviewPrep({
  roleTitle = "Senior AI Engineer",
  jobDescription = "",
  resumeText = "",
  candidateUser = null,
}) {
  return await aiOrchestrator.generateInterviewPrep({
    roleTitle,
    jobDescription,
    resumeText,
    candidateUser,
  });
}

export async function evaluateCandidateAnswer({ question, submittedAnswer, roleTitle = "" }) {
  return await aiOrchestrator.evaluateInterviewAnswer({
    question,
    submittedAnswer,
    roleTitle,
  });
}

export async function generateHirerInterviewKit({
  candidateName = "Candidate",
  jobTitle = "Technical Role",
  candidateSkills = [],
  jobCompetencies = [],
  candidateGaps = [],
  hirerUser = null,
}) {
  return await aiOrchestrator.generateHirerInterviewKit({
    candidateName,
    jobTitle,
    candidateSkills,
    jobCompetencies,
    candidateGaps,
    hirerUser,
  });
}

export default {
  generateCandidateInterviewPrep,
  evaluateCandidateAnswer,
  generateHirerInterviewKit,
};
