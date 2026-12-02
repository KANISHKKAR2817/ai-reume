/**
 * roadmapGenerator.js
 * AI Strategic Career Progression and 30-60-90 Day Action Roadmaps.
 */

import { aiOrchestrator } from "../../src/ai/AIOrchestrator.js";

export async function generateCareerRoadmap({
  currentRole = "Software Engineer",
  targetRole = "Senior Systems Engineer",
  currentSkills = [],
  experienceYears = null,
  candidateUser = null,
}) {
  return await aiOrchestrator.generateCareerRoadmap({
    currentRole,
    targetRole,
    currentSkills,
    experienceYears,
    candidateUser,
  });
}

export default { generateCareerRoadmap };
