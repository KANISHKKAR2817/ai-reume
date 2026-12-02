/**
 * semanticMatcher.js
 * Two-Sided Objective Job Matching Engine (35/25/20/10/10 weight framework).
 */

import { aiOrchestrator } from "../../src/ai/AIOrchestrator.js";

export async function matchCandidateWithJob({ candidateProfile, job }) {
  return await aiOrchestrator.matchJob({ candidateProfile, job });
}

export default { matchCandidateWithJob };
