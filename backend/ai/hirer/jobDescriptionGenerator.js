/**
 * jobDescriptionGenerator.js
 * AI Requisition Spec Generator powered by Central AIOrchestrator.
 */

import { aiOrchestrator } from "../../src/ai/AIOrchestrator.js";

export async function generateJobDescription({
  title = "Senior AI Software Engineer",
  company = "Nexus Intelligence Labs",
  department = "Engineering & AI Infrastructure",
  experienceLevel = "5+ years",
  employmentType = "Full-time",
  keyResponsibilities = "",
  requiredSkills = "",
  hirerUser = null,
}) {
  return await aiOrchestrator.generateJobDescription({
    title,
    company,
    department,
    experienceLevel,
    employmentType,
    keyResponsibilities,
    requiredSkills,
    hirerUser,
  });
}
