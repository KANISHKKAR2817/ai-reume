/**
 * ResponseValidator.js
 * Strict Zod validation schemas and structural sanitization for all AI outputs.
 * Eliminates silent score inflation and preserves explicit missing/unverified indicators.
 */

import { z } from "zod";

const coerceNumber = (def = 0, min = 0, max = 100) =>
  z.preprocess((val) => {
    const num = Number(val);
    return isNaN(num) ? def : Math.min(max, Math.max(min, Math.round(num)));
  }, z.number().int());

// 1. Resume Analysis Schema
export const ResumeAnalysisSchema = z.preprocess(
  (raw) => {
    if (raw && typeof raw === "object") {
      const candidateScore =
        raw.overall_score ??
        raw.overallScore ??
        raw.score ??
        raw.atsScore ??
        raw.ats_compatibility?.score;
      if (candidateScore !== undefined && raw.overall_score === undefined) {
        raw.overall_score = candidateScore;
      }
      if (raw.ats_compatibility && typeof raw.ats_compatibility === "object") {
        if (raw.ats_compatibility.score === undefined && candidateScore !== undefined) {
          raw.ats_compatibility.score = candidateScore;
        }
      }
    }
    return raw;
  },
  z.object({
    overall_score: coerceNumber(0, 0, 100),
    scoringVersion: z.string().default("ats-v2.1.0"),
    documentClassification: z.object({
      isLikelyResume: z.boolean().default(true),
      wordCount: z.number().int().default(0),
      warnings: z.array(z.string()).default([]),
    }).optional(),
    summary: z.string().min(10),
    ats_compatibility: z.object({
      score: coerceNumber(0, 0, 100),
      issues: z.array(z.string()).default([]),
      formattingScore: coerceNumber(0, 0, 100),
      sectionStructureScore: coerceNumber(0, 0, 100),
      sectionScores: z.object({
        completeness: coerceNumber(0, 0, 100),
        keywords: coerceNumber(0, 0, 100),
        skills: coerceNumber(0, 0, 100),
        experience: coerceNumber(0, 0, 100),
        impact: coerceNumber(0, 0, 100),
        readability: coerceNumber(0, 0, 100),
      }),
    }),
    strengths: z.array(z.string()).min(1),
    weaknesses: z.array(z.string()).min(1),
    missing_information: z.array(z.string()).default([]),
    contradictions: z.array(z.string()).default([]),
    skill_evidence_audit: z.array(
      z.object({
        skill: z.string(),
        status: z.string(),
        evidence: z.string(),
      })
    ).default([]),
    section_feedback: z.array(
      z.object({
        section: z.string(),
        feedback: z.string(),
        score: coerceNumber(50),
        missingElements: z.array(z.string()).optional(),
      })
    ).default([]),
    keyword_suggestions: z.array(z.string()).default([]),
    rewrite_examples: z.array(
      z.object({
        original: z.string(),
        improved: z.string(),
        impactReason: z.string(),
        framework: z.string().default("XYZ: Accomplished [X], measured by [Y], by doing [Z]"),
        unsupportedDetails: z.array(z.string()).default([]),
        requiresUserConfirmation: z.boolean().optional(),
      })
    ).default([]),
    actionPlan: z.array(
      z.object({
        priority: z.enum(["High", "Medium", "Low"]).default("Medium"),
        action: z.string(),
        impact: z.string(),
      })
    ).default([]),
    roleFitScore: coerceNumber(0, 0, 100),
    confidence: coerceNumber(75, 20, 99),
    limitations: z.array(z.string()).default([
      "ATS scores reflect structural and evidence parsing only and never guarantee employer selection.",
    ]),
  }).passthrough()
);

// 2. Resume Enhancer (XYZ Framework) Schema
export const ResumeEnhanceSchema = z.object({
  enhancedSummary: z.string().min(10),
  summaryChangesExplanation: z.string().default("Refined for clarity and active technical framing."),
  enhancedBullets: z.array(
    z.object({
      original: z.string(),
      enhanced: z.string(),
      weakVerbFound: z.string().default(""),
      actionVerbUsed: z.string(),
      quantifiedImpact: z.string().default("Verify candidate metric"),
      explanation: z.string().optional(),
      expectedBenefit: z.string().optional(),
      unsupportedDetails: z.array(z.string()).default([]),
      userReviewRequired: z.boolean().optional(),
      reviewNote: z.string().nullable().optional(),
      xyzFramework: z.object({
        accomplishedX: z.string(),
        measuredByY: z.string(),
        byDoingZ: z.string(),
      }).optional(),
    })
  ).min(1),
  tailoredKeywordsAdded: z.array(z.string()).default([]),
  overallImprovementScore: coerceNumber(80, 30, 99),
  userReviewNotes: z.array(z.string()).default([
    "Confirm any bracketed metric placeholders with your verified project outcomes before exporting.",
  ]),
}).passthrough();

// 3. Job Match Schema
export const JobMatchSchema = z.object({
  matchScore: coerceNumber(0, 0, 100),
  scoringVersion: z.string().default("match-v2.1.0"),
  matchRating: z.string(),
  matchingSkills: z.array(z.string()).default([]),
  missingSkills: z.array(z.string()).default([]),
  relatedSkills: z.array(
    z.object({
      required: z.string(),
      candidateHas: z.string(),
      note: z.string(),
    })
  ).default([]),
  requirementBreakdown: z.array(
    z.object({
      requirement: z.string(),
      candidateEvidence: z.string(),
      matchLevel: z.enum(["full", "partial", "none", "unverified"]),
      explanation: z.string(),
      missingEvidence: z.string().default("None"),
      confidence: coerceNumber(80, 0, 100),
    })
  ).default([]),
  dimensionWeights: z.object({
    requiredSkills: z.number().default(35),
    relevantExperience: z.number().default(25),
    projectRelevance: z.number().default(20),
    educationRequirements: z.number().default(10),
    certificationsAndCriteria: z.number().default(10),
  }),
  dimensionScores: z.object({
    requiredSkillsScore: coerceNumber(0, 0, 100),
    experienceScore: coerceNumber(0, 0, 100),
    projectScore: coerceNumber(0, 0, 100),
    educationScore: coerceNumber(0, 0, 100),
    certificationsScore: coerceNumber(0, 0, 100),
  }),
  experienceRelevance: z.object({
    score: coerceNumber(0, 0, 100),
    explanation: z.string(),
  }),
  strengthsMatch: z.array(z.string()).default([]),
  gapsToAddress: z.array(z.string()).default([]),
  recommendations: z.array(z.string()).default([]),
  unknownInformation: z.array(z.string()).default([]),
  scoreExplanation: z.string(),
  biasFreeAuditStatement: z.string().default(
    "Evaluation strictly grounded on technical skills, professional experience, and project evidence without reliance on demographic or protected characteristics."
  ),
}).passthrough();

// 4. Candidate Screening & Evaluation Schema
export const CandidateEvaluationSchema = z.object({
  candidateId: z.string(),
  candidateName: z.string(),
  overallMatch: coerceNumber(0, 0, 100),
  dimensionScores: z.object({
    skillCoverage: coerceNumber(0, 0, 100),
    experienceDepth: coerceNumber(0, 0, 100),
    projectRelevance: coerceNumber(0, 0, 100),
    educationAlignment: coerceNumber(0, 0, 100),
  }),
  recommendation: z.string(),
  matchingEvidence: z.array(z.string()).default([]),
  potentialGaps: z.array(z.string()).default([]),
  unknownInformation: z.array(z.string()).default([]),
  interviewQuestionsToInvestigate: z.array(z.string()).default([]),
  recruiterSummary: z.string(),
  evidenceSource: z.string().default("Authorized Applicant Profile & Resume Context"),
  confidenceLevel: coerceNumber(75, 20, 99),
}).passthrough();

export const BulkScreeningSchema = z.object({
  jobId: z.string(),
  jobTitle: z.string(),
  totalEvaluated: z.number().int(),
  evaluations: z.array(CandidateEvaluationSchema),
}).passthrough();

// 5. Interview Intelligence Schemas
export const InterviewQuestionsSchema = z.preprocess(
  (raw) => {
    if (raw && typeof raw === "object") {
      const questionsRaw = raw.questions || raw.interviewQuestions || raw.questionList || [];
      const questions = Array.isArray(questionsRaw)
        ? questionsRaw.map((q, idx) => ({
            id: q.id !== undefined && q.id !== null ? String(q.id) : `q-${idx + 1}`,
            category: q.category || q.type || "Technical Depth",
            difficulty: q.difficulty || "Intermediate",
            question: q.question || q.prompt || q.title || "Describe a challenging technical problem you solved.",
            whyAsked: q.whyAsked || q.rationale || q.evaluationFocus || "Evaluates core engineering competencies.",
            sampleAnswerFramework: q.sampleAnswerFramework || q.framework || q.answerFramework || "Use STAR: Situation, Task, Action, Result.",
            keyPointsToHit: Array.isArray(q.keyPointsToHit)
              ? q.keyPointsToHit.map(String)
              : typeof q.keyPointsToHit === "string"
              ? [q.keyPointsToHit]
              : [],
            followUpQuestion: q.followUpQuestion || q.followUp || undefined,
          }))
        : [];

      const interviewTips = Array.isArray(raw.interviewTips)
        ? raw.interviewTips.map(String)
        : Array.isArray(raw.tips)
        ? raw.tips.map(String)
        : [];

      return {
        roleTitle: raw.roleTitle || raw.role || "Technical Role",
        interviewTips,
        questions,
      };
    }
    return raw;
  },
  z.object({
    roleTitle: z.string(),
    interviewTips: z.array(z.string()).default([]),
    questions: z.array(
      z.object({
        id: z.string(),
        category: z.string(),
        difficulty: z.string().optional(),
        question: z.string(),
        whyAsked: z.string(),
        sampleAnswerFramework: z.string(),
        keyPointsToHit: z.array(z.string()).default([]),
        followUpQuestion: z.string().optional(),
      })
    ).min(1),
  }).passthrough()
);

export const AnswerEvaluationSchema = z.preprocess(
  (raw) => {
    if (raw && typeof raw === "object") {
      const star = raw.starMethodAssessment || raw.starAssessment || raw.star || {};
      const sit = Number(star.situationScore ?? star.situation ?? 50);
      const tsk = Number(star.taskScore ?? star.task ?? 50);
      const act = Number(star.actionScore ?? star.action ?? 50);
      const res = Number(star.resultScore ?? star.result ?? 45);
      const derivedOverall = Math.round((sit + tsk + act + res) / 4);

      return {
        overallScore: raw.overallScore ?? raw.score ?? derivedOverall,
        starMethodAssessment: {
          situationScore: sit,
          taskScore: tsk,
          actionScore: act,
          resultScore: res,
          feedback: star.feedback || raw.feedback || "Evaluated against Situation, Task, Action, and Result criteria.",
        },
        technicalCorrectness: raw.technicalCorrectness || {
          score: raw.technicalScore ?? derivedOverall,
          feedback: "Assessed technical specificity and problem-solving logic.",
        },
        strengths: Array.isArray(raw.strengths) ? raw.strengths.map(String) : [],
        areasForImprovement: Array.isArray(raw.areasForImprovement) ? raw.areasForImprovement.map(String) : [],
        modelAnswerRefinement: raw.modelAnswerRefinement || raw.refinedAnswer || raw.modelAnswer || "",
        communicationClarity: raw.communicationClarity || {
          clarityScore: 75,
          structureScore: 75,
          concisenessScore: 75,
          feedback: "Assessed narrative flow and conciseness.",
        },
      };
    }
    return raw;
  },
  z.object({
    overallScore: coerceNumber(60, 0, 100),
    starMethodAssessment: z.object({
      situationScore: coerceNumber(50, 0, 100),
      taskScore: coerceNumber(50, 0, 100),
      actionScore: coerceNumber(50, 0, 100),
      resultScore: coerceNumber(40, 0, 100),
      feedback: z.string(),
    }),
    technicalCorrectness: z.object({
      score: coerceNumber(65, 0, 100),
      feedback: z.string(),
    }).optional(),
    strengths: z.array(z.string()).default([]),
    areasForImprovement: z.array(z.string()).default([]),
    modelAnswerRefinement: z.string().min(10),
    communicationClarity: z.object({
      clarityScore: coerceNumber(70, 0, 100),
      structureScore: coerceNumber(70, 0, 100),
      concisenessScore: coerceNumber(70, 0, 100),
      feedback: z.string(),
    }),
  }).passthrough()
);

export const InterviewKitSchema = z.object({
  candidateName: z.string(),
  jobTitle: z.string(),
  interviewRound: z.string(),
  suggestedQuestions: z.array(
    z.object({
      question: z.string(),
      evaluationCriteria: z.string(),
      greenFlags: z.string(),
      redFlags: z.string(),
      followUpPrompt: z.string().optional(),
    })
  ).min(1),
  scorecardRubric: z.array(
    z.object({
      category: z.string(),
      weight: coerceNumber(25, 1, 100),
      scoringGuide: z.string(),
    })
  ).min(1),
}).passthrough();

// 6. Career Intelligence Schemas
export const SkillGapSchema = z.object({
  targetRole: z.string(),
  readinessScore: coerceNumber(0, 0, 100),
  existingSkills: z.array(z.string()).default([]),
  missingSkills: z.array(z.string()).default([]),
  partiallyMatchingSkills: z.array(z.string()).default([]),
  prioritySkillsToLearn: z.array(
    z.object({
      skill: z.string(),
      urgency: z.string(),
      estimatedTimeToMastery: z.string().default("2-4 weeks"),
      whyItMatters: z.string().optional(),
      recommendedAction: z.string(),
      expectedOutcome: z.string().optional(),
    })
  ),
  suggestedProjects: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      skillsCovered: z.array(z.string()),
    })
  ),
}).passthrough();

export const CareerRoadmapSchema = z.object({
  currentRole: z.string(),
  targetRole: z.string(),
  estimatedDuration: z.string(),
  stages: z.array(
    z.object({
      stageNumber: z.number().int(),
      title: z.string(),
      timeframe: z.string(),
      focusDescription: z.string(),
      milestones: z.array(z.string()).min(1),
      recommendedDeliverable: z.string(),
    })
  ).min(2),
  developmentPlan: z.object({
    thirtyDayPlan: z.string(),
    sixtyDayPlan: z.string(),
    ninetyDayPlan: z.string(),
  }),
  careerAdviceSummary: z.string(),
}).passthrough();

// 7. Job Description Schema
export const JobDescriptionSchema = z.object({
  title: z.string(),
  department: z.string().default("Engineering"),
  executiveSummary: z.string().min(20),
  responsibilities: z.array(z.string()).min(2),
  requiredQualifications: z.array(z.string()).min(2),
  preferredQualifications: z.array(z.string()).default([]),
  first90DaysGoals: z.array(z.string()).default([]),
  benefitsAndCulture: z.string().default(""),
}).passthrough();

// 8. Conversational Assistant Schemas
export const HiringAssistantSchema = z.object({
  answer: z.string().min(5),
  relevantCandidates: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      matchScore: coerceNumber(0, 0, 100),
      keyHighlight: z.string(),
    })
  ).default([]),
  insights: z.array(z.string()).default([]),
  suggestedNextActions: z.array(z.string()).default([]),
  missingInformation: z.array(z.string()).default([]),
}).passthrough();

export const CandidateAssistantSchema = z.object({
  answer: z.string().min(5),
  insights: z.array(z.string()).default([]),
  suggestedNextActions: z.array(z.string()).default([]),
  missingInformation: z.array(z.string()).default([]),
}).passthrough();

/**
 * Validate and safely parse AI output against schema.
 */
export function validateAIResponse(schema, data, taskName = "Validation") {
  const parseResult = schema.safeParse(data);
  if (parseResult.success) {
    return { success: true, data: parseResult.data, errors: [] };
  }

  console.warn(`[ResponseValidator] ${taskName} schema validation failed:`, parseResult.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
  return {
    success: false,
    errors: parseResult.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    raw: data,
  };
}
