/**
 * resumeEnhancer.js
 * Fact-preserving context-aware resume rewriter utilizing Google XYZ framework.
 */

import { aiOrchestrator } from "../../src/ai/AIOrchestrator.js";

export async function enhanceResumeContent({ summary = "", bullets = [], jobDescription = "", targetRole = "", candidateUser = null }) {
  return await aiOrchestrator.enhanceResume({ summary, bullets, jobDescription, targetRole, candidateUser });
}

export default { enhanceResumeContent };
