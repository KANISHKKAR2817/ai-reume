/**
 * resumeAnalyzer.js
 * Powered by Central AI Orchestrator with 20/20/20/15/15/10 ATS Rubric.
 */

import { aiOrchestrator } from "../../src/ai/AIOrchestrator.js";

export async function analyzeResume(resumeText, jobDescription = "", targetRole = "", options = {}) {
  return await aiOrchestrator.analyzeResume(resumeText, jobDescription, targetRole, options);
}

export default { analyzeResume };
