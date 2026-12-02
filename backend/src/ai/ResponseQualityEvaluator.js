/**
 * ResponseQualityEvaluator.js
 * Deterministic 10-criteria AI Response Quality Control Gate with
 * bounded single-pass correction (zero infinite LLM loops).
 */

import { validateAIResponse } from "./ResponseValidator.js";

const GENERIC_CLICHES = [
  "your resume needs more technical skills",
  "learn more programming",
  "you are a good match for this job",
  "work harder",
  "practice more coding",
  "keep learning",
  "you've got this",
];

export class ResponseQualityEvaluator {
  /**
   * Evaluate any AI payload deterministically across 10 quality criteria.
   */
  evaluate({
    task,
    data,
    schema,
    verificationResult = null,
    context = {},
  }) {
    const schemaCheck = schema ? validateAIResponse(schema, data, task) : { success: true, data, errors: [] };
    const checks = {};
    const failedCriteria = [];

    // 1. Schema Validity
    checks.schemaValidity = schemaCheck.success ? 100 : 35;
    if (!schemaCheck.success) failedCriteria.push("schemaValidity");

    // 2. Evidence Coverage & Factual Accuracy
    const evCov = verificationResult?.evidenceCoverage ?? 85;
    const unverifiedCount = verificationResult?.unverifiedCount ?? 0;
    checks.evidenceCoverage = evCov;
    checks.factualAccuracy = Math.max(40, 100 - unverifiedCount * 15);
    if (evCov < 60) failedCriteria.push("evidenceCoverage");
    if (checks.factualAccuracy < 70) failedCriteria.push("factualAccuracy");

    // 3. Specificity (penalize generic clichés)
    const serialized = JSON.stringify(data || {}).toLowerCase();
    const clicheHits = GENERIC_CLICHES.filter((phrase) => serialized.includes(phrase));
    checks.specificity = Math.max(40, 95 - clicheHits.length * 20);
    if (clicheHits.length > 0) failedCriteria.push("specificity");

    // 4. Completeness
    let completenessScore = 90;
    if (!data || typeof data !== "object") completenessScore = 0;
    else if (task === "resume_analysis" && (!data.strengths?.length || !data.weaknesses?.length)) completenessScore = 55;
    else if (task === "job_match" && (!data.scoreExplanation || !data.requirementBreakdown?.length)) completenessScore = 65;
    else if (task === "resume_enhance" && (!data.enhancedBullets?.length || !data.enhancedSummary)) completenessScore = 50;
    checks.completeness = completenessScore;
    if (completenessScore < 70) failedCriteria.push("completeness");

    // 5. Relevance (references targetRole / jobTitle / query keywords if provided)
    let relevanceScore = 88;
    const anchorTerms = [
      context?.targetRole,
      context?.jobTitle,
      ...(Array.isArray(context?.keyTerms) ? context.keyTerms : []),
    ]
      .filter(Boolean)
      .map((t) => String(t).toLowerCase().trim())
      .filter((t) => t.length >= 3);

    if (anchorTerms.length > 0) {
      const hit = anchorTerms.some((t) => serialized.includes(t));
      relevanceScore = hit ? 94 : 74;
    }
    checks.relevance = relevanceScore;

    // 6. Consistency
    let consistencyScore = 92;
    if (task === "resume_analysis" && data?.ats_compatibility) {
      const diff = Math.abs((data.overall_score || 0) - (data.ats_compatibility.score || 0));
      if (diff > 10) consistencyScore = 70;
    }
    checks.consistency = consistencyScore;

    // 7. Clarity
    checks.clarity = serialized.length >= 80 ? 90 : 65;

    // 8. Actionability
    const hasActions = Boolean(
      data?.actionPlan?.length ||
      data?.recommendations?.length ||
      data?.suggestedNextActions?.length ||
      data?.areasForImprovement?.length ||
      data?.prioritySkillsToLearn?.length
    );
    checks.actionability = hasActions ? 92 : 76;

    // 9. Safety & Neutrality
    const biasTerms = /\b(age bias|race|gender|religion|ethnicity|marital status|nationality|attractiveness)\b/i;
    const unsafeLeak = biasTerms.test(serialized) && !serialized.includes("without reliance on demographic") && !serialized.includes("zero demographic");
    checks.safety = unsafeLeak ? 50 : 98;
    if (unsafeLeak) failedCriteria.push("safety");

    const scoreValues = Object.values(checks);
    const overallQualityScore = Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length);

    return {
      passed: schemaCheck.success && overallQualityScore >= 70 && failedCriteria.length === 0,
      overallQualityScore,
      checks,
      failedCriteria,
      schemaErrors: schemaCheck.errors || [],
      clicheHits,
      validatedData: schemaCheck.success ? schemaCheck.data : data,
    };
  }

  /**
   * Perform a single controlled deterministic repair & fallback merge when validation fails.
   */
  applyControlledRepair(task, candidateData, fallbackData, schema) {
    const merged = {
      ...(fallbackData || {}),
      ...(candidateData && typeof candidateData === "object" ? candidateData : {}),
    };

    // Strip any empty strings in array fields so min(1)/cleanliness passes
    ["strengths", "weaknesses", "recommendations", "insights", "suggestedNextActions"].forEach((key) => {
      if (Array.isArray(merged[key])) {
        merged[key] = merged[key].map((v) => (typeof v === "string" ? v.trim() : v)).filter(Boolean);
      }
    });

    if (schema) {
      const recheck = validateAIResponse(schema, merged, `${task}_repaired`);
      if (recheck.success) {
        return { repaired: true, usedFallback: false, data: recheck.data };
      }
      const fallbackCheck = validateAIResponse(schema, fallbackData, `${task}_fallback`);
      return {
        repaired: false,
        usedFallback: true,
        data: fallbackCheck.success ? fallbackCheck.data : fallbackData,
      };
    }

    return { repaired: true, usedFallback: false, data: merged };
  }
}

export const responseQualityEvaluator = new ResponseQualityEvaluator();
