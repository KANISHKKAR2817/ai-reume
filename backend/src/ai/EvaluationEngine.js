/**
 * EvaluationEngine.js
 * Backward-compatible quality & verification facade delegating to
 * EvidenceVerificationEngine and ResponseQualityEvaluator.
 */

import { evidenceVerificationEngine } from "./EvidenceVerificationEngine.js";

export class EvaluationEngine {
  evaluateEnhancementQuality(enhancementData, originalText = "") {
    const issues = [];
    const bullets = enhancementData?.enhancedBullets || [];

    for (let i = 0; i < bullets.length; i++) {
      const b = bullets[i];
      const hasActionVerb = b.actionVerbUsed && b.actionVerbUsed.length > 2;
      if (!hasActionVerb) {
        issues.push(`Bullet ${i + 1} does not specify an explicit action verb.`);
      }
    }

    const verification = evidenceVerificationEngine.verifyResumeEnhancement(enhancementData);
    return {
      isValid: issues.length === 0 && verification.unverifiedCount === 0,
      issues: [...issues, ...verification.unsupportedFlags],
      bulletsInspected: bullets.length,
      evidenceCoverage: verification.evidenceCoverage,
      qualityScore: issues.length === 0 ? 95 : 85,
    };
  }

  calibrateConfidence(resumeText = "", analysisResult, validationInfo = {}) {
    let confidence = 90;
    const words = (resumeText || "").trim().split(/\s+/).filter(Boolean).length;

    if (validationInfo.isLikelyResume === false) confidence -= 35;
    if (words < 80) confidence -= 25;
    else if (words < 180) confidence -= 12;

    if (!analysisResult?.strengths || analysisResult.strengths.length < 2) {
      confidence -= 8;
    }
    if ((analysisResult?.contradictions || []).length > 0) {
      confidence -= 8;
    }

    return Math.max(35, Math.min(97, confidence));
  }
}

export const evaluationEngine = new EvaluationEngine();
