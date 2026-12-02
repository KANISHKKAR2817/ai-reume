/**
 * AIOrchestrator.js
 * Centralized 9-Stage Reasoning & Intelligence Pipeline for RESUMEIQ / TalentOrbit.
 *
 * Pipeline per request:
 *   USER REQUEST -> INTENT DETECTION -> CONTEXT RETRIEVAL -> DATA VALIDATION
 *   -> TASK PLANNING -> AI PROCESSING -> EVIDENCE VERIFICATION
 *   -> OUTPUT VALIDATION -> QUALITY ASSESSMENT -> FINAL RESPONSE
 */

import { geminiProvider } from "./GeminiProvider.js";
import { modelRouter } from "./ModelRouter.js";
import { promptManager } from "./PromptManager.js";
import { contextBuilder } from "./ContextBuilder.js";
import { retrievalEngine } from "./RetrievalEngine.js";
import { reasoningEngine } from "./ReasoningEngine.js";
import { evidenceVerificationEngine } from "./EvidenceVerificationEngine.js";
import { responseQualityEvaluator } from "./ResponseQualityEvaluator.js";
import { aiMemoryManager } from "./AIMemoryManager.js";
import { feedbackEngine } from "./FeedbackEngine.js";
import {
  ResumeAnalysisSchema,
  ResumeEnhanceSchema,
  JobMatchSchema,
  BulkScreeningSchema,
  InterviewQuestionsSchema,
  AnswerEvaluationSchema,
  InterviewKitSchema,
  SkillGapSchema,
  CareerRoadmapSchema,
  JobDescriptionSchema,
  HiringAssistantSchema,
  CandidateAssistantSchema,
  validateAIResponse,
} from "./ResponseValidator.js";
import { aiErrorHandler } from "./AIErrorHandler.js";
import { tokenManager } from "./TokenManager.js";
import { cacheManager } from "./CacheManager.js";
import { usageTracker } from "./UsageTracker.js";
import { evaluationEngine } from "./EvaluationEngine.js";
import { explainabilityEngine } from "./ExplainabilityEngine.js";
import { calculateDeterministicSkillGap } from "../../ai/career/skillGapAnalyzer.js";
import { OrbitConversationEngine } from "./OrbitConversationEngine.js";

export class AIOrchestrator {
  constructor() {
    this.gemini = geminiProvider;
    this.router = modelRouter;
    this.prompts = promptManager;
    this.context = contextBuilder;
    this.retrieval = retrievalEngine;
    this.reasoning = reasoningEngine;
    this.evidence = evidenceVerificationEngine;
    this.quality = responseQualityEvaluator;
    this.memory = aiMemoryManager;
    this.feedback = feedbackEngine;
    this.errorHandler = aiErrorHandler;
    this.tokenManager = tokenManager;
    this.cache = cacheManager;
    this.tracker = usageTracker;
    this.evaluator = evaluationEngine;
    this.explainability = explainabilityEngine;
    this.orbit = new OrbitConversationEngine({
      orchestrator: this,
      gemini: this.gemini,
      router: this.router,
      errorHandler: this.errorHandler,
      tokenManager: this.tokenManager,
      usageTracker: this.tracker,
      prompts: this.prompts,
    });
  }

  /**
   * Shared internal runner executing stages 6–9 (Evidence Verification, Schema Validation,
   * Quality Control with bounded single-step repair, Usage Logging).
   */
  finalizePipeline({
    task,
    promptVersion,
    rawData,
    fallbackData,
    schema,
    verifyFn,
    qualityContext = {},
    modeUsed = "heuristic_fallback",
    modelName = "deterministic_engine",
    promptText = "",
    usageMetadata = null,
    retries = 0,
    startTime = Date.now(),
    userId = null,
    tenantId = null,
    executionPlan = null,
  }) {
    let candidatePayload = rawData || fallbackData;
    let validationCheck = validateAIResponse(schema, candidatePayload, task);
    let repaired = false;

    if (!validationCheck.success) {
      const repairAttempt = this.quality.applyControlledRepair(task, candidatePayload, fallbackData, schema);
      candidatePayload = repairAttempt.data;
      repaired = repairAttempt.repaired || repairAttempt.usedFallback;
      if (repairAttempt.usedFallback) {
        modeUsed = "heuristic_fallback";
        modelName = "deterministic_engine";
      }
      validationCheck = validateAIResponse(schema, candidatePayload, `${task}_post_repair`);
    }

    const verifiedPayload = verifyFn ? verifyFn(candidatePayload) : { sanitizedData: candidatePayload, evidenceCoverage: 88, unverifiedCount: 0 };
    const qualityReport = this.quality.evaluate({
      task,
      data: verifiedPayload.sanitizedData,
      schema,
      verificationResult: verifiedPayload,
      context: qualityContext,
    });

    const finalData = qualityReport.validatedData || verifiedPayload.sanitizedData;
    const duration = Date.now() - startTime;

    this.tracker.logTransaction({
      task,
      model: modelName,
      mode: modeUsed,
      promptVersion,
      promptText,
      completionText: JSON.stringify(finalData),
      promptTokens: usageMetadata?.promptTokens || 0,
      completionTokens: usageMetadata?.completionTokens || 0,
      latencyMs: duration,
      retries,
      validationPassed: validationCheck.success,
      repaired,
      qualityScore: qualityReport.overallQualityScore,
      evidenceCoverage: verifiedPayload.evidenceCoverage,
      unverifiedClaims: verifiedPayload.unverifiedCount || 0,
      success: true,
      userId,
      tenantId,
    });

    return {
      ...finalData,
      _engine: modeUsed,
      _model: modelName,
      modelUsed: modelName,
      _promptVersion: promptVersion,
      _latencyMs: duration,
      _qualityReport: {
        overallQualityScore: qualityReport.overallQualityScore,
        evidenceCoverage: verifiedPayload.evidenceCoverage,
        schemaValid: validationCheck.success,
        repaired,
      },
      ...(executionPlan ? { _executionPlan: executionPlan } : {}),
    };
  }

  /**
   * Preserves core facts of a sentence while structuring into XYZ without inventing metrics.
   */
  buildFactualXYZRewrite(bullet = "", targetRole = "") {
    const cleanOrig = String(bullet || "").replace(/^[•\-\*–—▸►○●\d+\.]\s*/, "").trim();
    const { firstWord, isStrongVerb } = this.reasoning.extractLeadVerb(cleanOrig);
    const hasMetrics = this.evidence.extractMetrics(cleanOrig).length > 0;

    // Strip weak leading boilerplate safely without altering core technical nouns
    let body = cleanOrig
      .replace(/^(responsible for|worked on|helped with|helped build|assisted with|tasked with)\s+/i, "")
      .trim();
    if (!body) body = cleanOrig;

    const lowerFirst = body.charAt(0).toLowerCase() + body.slice(1);
    const chosenVerb = isStrongVerb
      ? firstWord.charAt(0).toUpperCase() + firstWord.slice(1)
      : /^(managing|maintaining|operating|administering)/i.test(body)
      ? "Orchestrated"
      : /^(building|creating|developing|implementing|coding)/i.test(body)
      ? "Engineered"
      : /^(fixing|resolving|debugging|troubleshooting)/i.test(body)
      ? "Resolved"
      : "Engineered";

    const improvedCore = isStrongVerb
      ? cleanOrig
      : `${chosenVerb} ${lowerFirst.replace(/^(managing|maintaining|building|creating|developing|fixing|resolving|implementing)\s+/i, (m) => m.toLowerCase())}`;

    const improved = hasMetrics
      ? improvedCore
      : `${improvedCore.replace(/\.$/, "")}, achieving [insert verified % or latency/throughput metric]${targetRole ? ` aligned with ${targetRole} delivery goals` : ""}.`;

    return {
      original: cleanOrig,
      improved,
      weakVerbFound: isStrongVerb ? "" : (cleanOrig.match(/^(responsible for|worked on|helped with|assisted with)/i)?.[0] || firstWord),
      actionVerbUsed: chosenVerb,
      quantifiedImpact: hasMetrics
        ? this.evidence.extractMetrics(cleanOrig).join(", ")
        : "No metric in source — requires candidate confirmation",
      explanation: isStrongVerb
        ? "Preserved original scope and active engineering verb; highlighted where verifiable impact metrics strengthen ATS relevance."
        : `Replaced passive phrasing with authoritative verb '${chosenVerb}' while preserving factual scope.`,
      expectedBenefit: "Improves action-orientation and clarity for technical reviewers without fabricating outcomes.",
      unsupportedDetails: hasMetrics
        ? []
        : ["Metric placeholder '[insert verified % or latency/throughput metric]' requires your authentic project numbers."],
      framework: "XYZ: Accomplished [X], measured by [Y], by doing [Z]",
    };
  }

  /**
   * 1. ADVANCED RESUME INTELLIGENCE & ATS ANALYSIS
   */
  async analyzeResume(resumeText = "", jobDescription = "", targetRole = "", options = {}) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("resume_analysis");
    const cleanResume = this.prompts.sanitizeInput(resumeText);
    const cleanJD = this.prompts.sanitizeInput(jobDescription);
    const candidateContext = options.candidateUser
      ? this.context.buildCandidateContext(options.candidateUser, { resumeText: cleanResume, targetRole })
      : options.userId
      ? this.context.buildCandidateContext({ id: options.userId, role: "candidate", fullName: options.candidateName }, { resumeText: cleanResume, targetRole })
      : null;

    const effectiveTargetRole = targetRole || candidateContext?.targetRole || "";
    const docValidation = this.reasoning.validateDocumentInput(cleanResume, "resume");
    const plan = this.reasoning.planExecution(intent, { hasJob: Boolean(cleanJD), hasResume: Boolean(cleanResume) });

    const cacheKey = this.memory.buildScopedKey("resume_analysis", {
      userId: options.userId || "anon",
      payload: { resume: cleanResume.substring(0, 2000), jd: cleanJD.substring(0, 600), targetRole: effectiveTargetRole },
    });

    if (!options.bypassCache) {
      const cached = this.memory.getCached(cacheKey);
      if (cached) {
        this.tracker.logTransaction({
          task: "resume_analysis",
          mode: "cache_hit",
          promptText: cleanResume,
          latencyMs: Date.now() - startTime,
          qualityScore: cached._qualityReport?.overallQualityScore ?? 88,
          evidenceCoverage: cached._qualityReport?.evidenceCoverage ?? 90,
          userId: options.userId,
        });
        return { ...cached, _fromCache: true };
      }
    }

    const ats = this.explainability.calculateATSScore(cleanResume, effectiveTargetRole, cleanJD);
    const candidateLines = cleanResume
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 15 && !/^(skills|education|experience|summary|projects|contact|certifications|references|profile|overview)\s*[:\-]?$/i.test(l));
    const bulletCandidates = candidateLines.filter((l) => /^[•\-\*–—▸►○●\d+\.]\s*/.test(l) || l.split(/\s+/).length >= 6);

    const dynamicRewrites = bulletCandidates.slice(0, 2).map((b) => {
      const r = this.buildFactualXYZRewrite(b, effectiveTargetRole);
      return {
        original: r.original,
        improved: r.improved,
        impactReason: r.explanation,
        framework: r.framework,
        unsupportedDetails: r.unsupportedDetails,
      };
    });

    const strengths = [];
    if (ats.demonstratedSkills.length > 0) {
      strengths.push(
        `Demonstrates practical usage of ${ats.demonstratedSkills.slice(0, 4).map((d) => d.skill).join(", ")} directly inside experience/project bullets.`
      );
    }
    if (ats.metricMatchesFound.length > 0) {
      strengths.push(`Includes verifiable quantified outcomes (${ats.metricMatchesFound.slice(0, 3).join(", ")}).`);
    }
    if (ats.sectionScores.completeness >= 80) {
      strengths.push("Contains complete core resume sections (contact, experience, skills, education).");
    }
    if (strengths.length === 0) {
      strengths.push(
        docValidation.isLikelyResume
          ? `Document contains ${docValidation.wordCount} readable words with ${ats.recognizedSkills.length} recognized technical term(s).`
          : `Document text parsed (${docValidation.wordCount} words), though standard resume sections are sparse.`
      );
    }

    const weaknesses = [];
    if (!docValidation.isLikelyResume) {
      weaknesses.push("Document does not follow recognizable resume formatting (missing structured Experience/Education/Skills sections).");
    }
    if (ats.mentionedOnlySkills.length > 0) {
      weaknesses.push(
        `Skills listed without project/work implementation proof (${ats.mentionedOnlySkills.slice(0, 4).map((m) => m.skill).join(", ")}): show where and how these tools were applied.`
      );
    }
    if (ats.metricMatchesFound.length === 0) {
      weaknesses.push("Lacks measurable outcomes (%, latency, revenue, or user scale) to validate bullet impact.");
    }
    if (ats.missingElements.length > 0) {
      weaknesses.push(`Missing structural components: ${ats.missingElements.join(", ")}.`);
    }
    if (weaknesses.length === 0) {
      weaknesses.push("Could add deeper system architecture trade-offs or domain-specific target keywords if tailoring to specialized roles.");
    }

    const skillEvidenceAudit = [
      ...ats.demonstratedSkills.map((d) => ({ skill: d.skill, status: "demonstrated", evidence: d.evidenceSnippet })),
      ...ats.mentionedOnlySkills.map((m) => ({ skill: m.skill, status: "mentioned_only", evidence: m.note })),
    ];

    const fallbackData = {
      overall_score: ats.overallATSScore,
      scoringVersion: ats.scoringVersion,
      documentClassification: ats.documentClassification,
      summary: docValidation.isLikelyResume
        ? `Audited ${docValidation.wordCount} words under ${ats.scoringVersion}: ${ats.demonstratedSkills.length} skill(s) backed by implementation evidence and ${ats.mentionedOnlySkills.length} listed without project context. ${ats.metricMatchesFound.length === 0 ? "Adding verified numerical outcomes will materially improve impact clarity." : `Detected ${ats.metricMatchesFound.length} quantified metric(s).`}`
        : `Low structural confidence: the submitted ${docValidation.wordCount}-word document lacks expected resume sections (${ats.missingElements.slice(0, 3).join(", ")}). Score capped to reflect structural uncertainty.`,
      ats_compatibility: {
        score: ats.overallATSScore,
        issues: [
          ...docValidation.warnings,
          ...ats.contradictions,
          ...ats.details.completeness.filter((s) => s.startsWith("-")).map((s) => s.replace(/^-\d+\s*pts:\s*/, "")),
        ],
        formattingScore: ats.sectionScores.readability,
        sectionStructureScore: ats.sectionScores.completeness,
        sectionScores: ats.sectionScores,
      },
      strengths,
      weaknesses,
      missing_information: ats.missingElements,
      contradictions: ats.contradictions,
      skill_evidence_audit: skillEvidenceAudit,
      section_feedback: [
        {
          section: "Completeness & Structure",
          feedback: ats.missingElements.length > 0 ? `Add missing sections: ${ats.missingElements.join(", ")}.` : "All standard structural sections detected cleanly.",
          score: ats.sectionScores.completeness,
          missingElements: ats.missingElements,
        },
        {
          section: "Skills Depth vs. Mentions",
          feedback: `${ats.demonstratedSkills.length} skills evidenced in work/projects; ${ats.mentionedOnlySkills.length} listed only in summary/skills blocks.`,
          score: ats.sectionScores.skills,
        },
        {
          section: "Experience & Impact",
          feedback: ats.metricMatchesFound.length > 0
            ? `Found ${ats.metricMatchesFound.length} quantified outcome(s); ensure chronological dates align across roles.`
            : "Convert duty descriptions into XYZ statements with verified metrics from your actual work.",
          score: ats.sectionScores.impact,
        },
      ],
      keyword_suggestions: ats.missingKeywords.slice(0, 6),
      rewrite_examples: dynamicRewrites,
      actionPlan: [
        ...(ats.mentionedOnlySkills.length > 0
          ? [{
              priority: "High",
              action: `Back up listed skills (${ats.mentionedOnlySkills.slice(0, 3).map((m) => m.skill).join(", ")}) with concrete implementation details inside Experience or Projects.`,
              impact: "Moves unverified keywords to demonstrated proficiency evidence.",
            }]
          : []),
        ...(ats.metricMatchesFound.length < 2
          ? [{
              priority: "High",
              action: "Quantify your key work achievements using verified percentages, latency reductions, or throughput scale.",
              impact: "Directly addresses the 15% ATS Impact rubric axis.",
            }]
          : []),
        ...(ats.missingKeywords.length > 0
          ? [{
              priority: "Medium",
              action: `Incorporate truthful target terminology where applicable: ${ats.missingKeywords.slice(0, 4).join(", ")}.`,
              impact: "Improves keyword alignment against role expectations.",
            }]
          : []),
      ],
      roleFitScore: ats.overallATSScore,
      confidence: this.evaluator.calibrateConfidence(cleanResume, { strengths, contradictions: ats.contradictions }, docValidation),
      limitations: [ats.transparencyNote],
      pointsBreakdown: ats.pointsBreakdown,
    };

    if (fallbackData.actionPlan.length === 0) {
      fallbackData.actionPlan.push({
        priority: "Medium",
        action: "Tailor top 2 experience bullets directly to your target role's primary deliverables.",
        impact: "Sharpens recruiter scan alignment.",
      });
    }

    let rawResult = fallbackData;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("resume_analysis", {
      resumeText: cleanResume,
      jobDescription: cleanJD,
      targetRole: effectiveTargetRole,
      candidateContext,
    });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute() && docValidation.isValid) {
      try {
        const cfg = this.router.getTaskConfig("resume_analysis", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });

        rawResult = {
          ...fallbackData,
          ...aiResponse.data,
          // Keep ATS mathematical scores deterministic and strictly reproducible
          overall_score: ats.overallATSScore,
          scoringVersion: ats.scoringVersion,
          documentClassification: ats.documentClassification,
          pointsBreakdown: ats.pointsBreakdown,
          contradictions: Array.from(new Set([...(ats.contradictions || []), ...(aiResponse.data?.contradictions || [])])),
          ats_compatibility: {
            ...fallbackData.ats_compatibility,
            score: ats.overallATSScore,
            sectionScores: ats.sectionScores,
            pointsBreakdown: ats.pointsBreakdown,
            issues: Array.isArray(aiResponse.data?.ats_compatibility?.issues) && aiResponse.data.ats_compatibility.issues.length > 0
              ? aiResponse.data.ats_compatibility.issues
              : fallbackData.ats_compatibility.issues,
          },
          roleFitScore: ats.overallATSScore,
        };
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Resume analysis AI call failed, deployed heuristic engine:", err.message);
      }
    }

    const finalResponse = this.finalizePipeline({
      task: "resume_analysis",
      promptVersion: version,
      rawData: rawResult,
      fallbackData,
      schema: ResumeAnalysisSchema,
      verifyFn: (d) => this.evidence.verifyResumeAnalysis(d, cleanResume, candidateContext),
      qualityContext: { targetRole: effectiveTargetRole, keyTerms: ats.recognizedSkills },
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: options.userId,
      executionPlan: plan,
    });

    this.memory.setCached(cacheKey, finalResponse);
    return finalResponse;
  }

  /**
   * 2. CONTEXT-AWARE, FACT-PRESERVING RESUME REWRITER (XYZ FRAMEWORK)
   */
  async enhanceResume({ summary = "", bullets = [], jobDescription = "", targetRole = "", candidateUser = null, options = {} }) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("resume_enhance");
    const plan = this.reasoning.planExecution(intent, { hasJob: Boolean(jobDescription), hasResume: Boolean(summary || bullets.length) });
    const cleanSummary = this.prompts.sanitizeInput(summary);
    const cleanBullets = (Array.isArray(bullets) ? bullets : [])
      .map((b) => this.prompts.sanitizeInput(b))
      .filter(Boolean);
    const cleanJD = this.prompts.sanitizeInput(jobDescription);
    const candidateContext = candidateUser ? this.context.buildCandidateContext(candidateUser, { targetRole }) : null;
    const roleLabel = targetRole || candidateContext?.targetRole || "Technical Role";

    const fallbackBullets = (cleanBullets.length > 0 ? cleanBullets : [
      "Worked on backend API features and resolved defects.",
    ]).map((orig) => {
      const r = this.buildFactualXYZRewrite(orig, roleLabel);
      return {
        original: r.original,
        enhanced: r.improved,
        weakVerbFound: r.weakVerbFound,
        actionVerbUsed: r.actionVerbUsed,
        quantifiedImpact: r.quantifiedImpact,
        explanation: r.explanation,
        expectedBenefit: r.expectedBenefit,
        unsupportedDetails: r.unsupportedDetails,
        xyzFramework: {
          accomplishedX: r.original,
          measuredByY: this.evidence.extractMetrics(orig).join(", ") || "[insert verified metric]",
          byDoingZ: r.explanation,
        },
      };
    });

    const skillsSnippet = candidateContext?.skills?.slice(0, 4).join(", ");
    const fallback = {
      enhancedSummary: cleanSummary
        ? `${cleanSummary.trim().replace(/\.$/, "")}${skillsSnippet ? `, leveraging verified experience across ${skillsSnippet}` : ""}.`
        : `${roleLabel} focused on reliable architecture, maintainable implementations${skillsSnippet ? ` (${skillsSnippet})` : ""}, and measurable delivery.`,
      summaryChangesExplanation: cleanSummary
        ? "Preserved original factual narrative while anchoring technical specialization cleanly."
        : "Generated concise starter summary grounded solely in confirmed profile role and skills (verify details before publishing).",
      enhancedBullets: fallbackBullets,
      tailoredKeywordsAdded: candidateContext?.skills?.slice(0, 5) || [],
      overallImprovementScore: cleanBullets.length > 0 ? 86 : 75,
      userReviewNotes: [
        "Any '[insert verified metric]' placeholder marks where your authentic numbers belong—never submit unverified estimates.",
      ],
    };

    let rawResult = fallback;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("resume_enhance", {
      summary: cleanSummary,
      bullets: cleanBullets,
      jobDescription: cleanJD,
      targetRole: roleLabel,
    });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute()) {
      try {
        const cfg = this.router.getTaskConfig("resume_enhance", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });
        rawResult = aiResponse.data;
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Resume enhance fallback active:", err.message);
      }
    }

    return this.finalizePipeline({
      task: "resume_enhance",
      promptVersion: version,
      rawData: rawResult,
      fallbackData: fallback,
      schema: ResumeEnhanceSchema,
      verifyFn: (d) => this.evidence.verifyResumeEnhancement(d, candidateContext),
      qualityContext: { targetRole: roleLabel },
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: options?.userId || candidateUser?.id,
      executionPlan: plan,
    });
  }

  /**
   * 3. HYBRID TWO-SIDED SEMANTIC JOB MATCHING
   */
  async matchJob({ candidateProfile, job, options = {} }) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("job_match");
    const candidateContext = candidateProfile?.id
      ? this.context.buildCandidateContext(candidateProfile, { jobRequisition: job })
      : null;

    const deterministicMatch = this.explainability.calculateTwoSidedJobMatch({
      candidateProfile,
      candidateContext,
      job,
    });

    let rawResult = deterministicMatch;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("job_match", {
      candidateContext: candidateContext || candidateProfile?.profile || candidateProfile,
      job,
    });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute()) {
      try {
        const cfg = this.router.getTaskConfig("job_match", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });

        rawResult = {
          ...deterministicMatch,
          ...aiResponse.data,
          // Keep deterministic weights & calibrated mathematical breakdown stable
          matchScore: deterministicMatch.matchScore,
          matchRating: deterministicMatch.matchRating,
          scoringVersion: deterministicMatch.scoringVersion,
          dimensionWeights: deterministicMatch.dimensionWeights,
          dimensionScores: deterministicMatch.dimensionScores,
          dimensionPoints: deterministicMatch.dimensionPoints,
          scoreExplanation: deterministicMatch.scoreExplanation,
          requirementBreakdown:
            Array.isArray(aiResponse.data?.requirementBreakdown) &&
            aiResponse.data.requirementBreakdown.length >= deterministicMatch.requirementBreakdown.length
              ? aiResponse.data.requirementBreakdown
              : deterministicMatch.requirementBreakdown,
          unknownInformation:
            Array.isArray(aiResponse.data?.unknownInformation) &&
            aiResponse.data.unknownInformation.length >= deterministicMatch.unknownInformation.length
              ? aiResponse.data.unknownInformation
              : deterministicMatch.unknownInformation,
          biasFreeAuditStatement: deterministicMatch.biasFreeAuditStatement,
        };
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Job match heuristic fallback:", err.message);
      }
    }

    return this.finalizePipeline({
      task: "job_match",
      promptVersion: version,
      rawData: rawResult,
      fallbackData: deterministicMatch,
      schema: JobMatchSchema,
      verifyFn: (d) => this.evidence.verifyJobMatch(d, candidateContext || candidateProfile?.profile),
      qualityContext: { jobTitle: job?.title, keyTerms: job?.requiredSkills || [] },
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: candidateProfile?.id || options?.userId,
    });
  }

  /**
   * 4. HIRER BULK APPLICANT SCREENING (Evidence-Grounded & Bias-Free)
   */
  async bulkScreenCandidates({ job, applicants = [], hirerUser = null, options = {} }) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("bulk_screening");

    // Enrich each applicant using real two-sided match scoring rather than dummy constants
    const fallbackEvaluations = applicants.map((app, idx) => {
      const candUser = app.candidateId ? this.retrieval.retrieveCandidateEvidence(app.candidateId) : null;
      const syntheticContext = candUser
        ? {
            skills: Array.from(new Set([...(app.skills || []), ...(candUser.skillRecords || []).map((s) => s.skillName)])),
            projects: candUser.projects || [],
            education: candUser.education || [],
            certifications: candUser.certifications || [],
            experienceYears: app.experience ? Number(String(app.experience).match(/\d+/)?.[0]) : (candUser.user?.profile?.experienceYears ?? null),
            resumeText: app.resumeSummary || candUser.latestAnalysis?.extractedResumeText || "",
          }
        : {
            skills: app.skills || [],
            projects: app.projects || [],
            education: app.education || [],
            certifications: app.certifications || [],
            experienceYears: app.experience ? Number(String(app.experience).match(/\d+/)?.[0]) : null,
            resumeText: app.resumeSummary || "",
          };

      const m = this.explainability.calculateTwoSidedJobMatch({
        candidateProfile: { skills: syntheticContext.skills, experienceYears: syntheticContext.experienceYears },
        candidateContext: syntheticContext,
        job,
      });

      const candidateName = app.name || app.candidateName || app.fullName || `Applicant ${idx + 1}`;
      return {
        candidateId: app.id || `cand-${idx + 1}`,
        candidateName,
        overallMatch: m.matchScore,
        dimensionScores: {
          skillCoverage: m.dimensionScores.requiredSkillsScore,
          experienceDepth: m.dimensionScores.experienceScore,
          projectRelevance: m.dimensionScores.projectScore,
          educationAlignment: m.dimensionScores.educationScore,
        },
        recommendation:
          m.matchScore >= 85
            ? "Fast-Track to Interview"
            : m.matchScore >= 68
            ? "Recommend Recruiter Review"
            : "Secondary Alignment",
        matchingEvidence: m.strengthsMatch,
        potentialGaps: m.gapsToAddress.slice(0, 3),
        unknownInformation: m.unknownInformation.length > 0
          ? m.unknownInformation
          : ["Verify system scale and direct architectural ownership during technical screening"],
        interviewQuestionsToInvestigate: m.missingSkills.length > 0
          ? [
              `Walk through any production exposure or adjacent work bridging ${m.missingSkills.slice(0, 2).join(" and ")}.`,
              `Describe architecture trade-offs you made using ${m.matchingSkills[0] || "your primary engineering stack"}.`,
            ]
          : [
              `Walk through your deepest technical decision involving ${m.matchingSkills[0] || job.title}.`,
              "Describe how you validate reliability, latency, and correctness in production.",
            ],
        recruiterSummary: `${candidateName} achieves ${m.matchScore}% verified alignment for ${job.title} (${m.matchingSkills.length}/${(job.requiredSkills || []).length || 1} required skills matched). ${m.unknownInformation.length ? `Unverified areas: ${m.unknownInformation[0]}.` : ""}`,
        evidenceSource: candUser ? "Applicant Profile + Semantic DB Projects & Credentials" : "Submitted Applicant Dossier",
        confidenceLevel: m.unknownInformation.length > 1 ? 72 : 88,
      };
    });

    const fallbackReport = {
      jobId: job.id,
      jobTitle: job.title,
      totalEvaluated: applicants.length,
      evaluations: fallbackEvaluations,
    };

    let rawResult = fallbackReport;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("bulk_screening", { job, applicants });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute() && applicants.length > 0) {
      try {
        const cfg = this.router.getTaskConfig("bulk_screening", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });
        rawResult = aiResponse.data;
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Bulk screening heuristic fallback:", err.message);
      }
    }

    return this.finalizePipeline({
      task: "bulk_screening",
      promptVersion: version,
      rawData: rawResult,
      fallbackData: fallbackReport,
      schema: BulkScreeningSchema,
      qualityContext: { jobTitle: job?.title },
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: hirerUser?.id,
      tenantId: hirerUser?.companyId,
    });
  }

  /**
   * 5. RESUME & JOB-GROUNDED INTERVIEW PREPARATION
   */
  async generateInterviewPrep({ roleTitle = "Software Engineer", jobDescription = "", resumeText = "", candidateUser = null, options = {} }) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("interview_prep");
    const cleanRole = (roleTitle || candidateUser?.profile?.targetRole || "Software Engineer").trim();
    const candidateContext = candidateUser
      ? this.context.buildCandidateContext(candidateUser, { resumeText, targetRole: cleanRole })
      : null;

    const effectiveResume = resumeText || candidateContext?.resumeText || "";
    const cacheKey = this.memory.buildScopedKey("interview_prep", {
      userId: candidateUser?.id || options?.userId || "anon",
      payload: { roleTitle: cleanRole.toLowerCase(), jd: (jobDescription || "").slice(0, 400), res: effectiveResume.slice(0, 400) },
    });

    if (!options.skipCache) {
      const cached = this.memory.getCached(cacheKey);
      if (cached) return { ...cached, _engine: "cache", _fromCache: true, _latencyMs: 1 };
    }

    const candidateSkills = candidateContext?.skills || [];
    const primarySkill = candidateSkills[0] || "your primary technical stack";
    const secondarySkill = candidateSkills[1] || "system reliability";
    const firstProject = candidateContext?.projects?.[0]?.title;

    // Grounded, progressive-difficulty fallback anchored to candidate's actual projects/skills
    const groundedQuestions = [
      {
        id: "q-1",
        category: "Technical Depth",
        difficulty: "Intermediate",
        question: firstProject
          ? `In your project "${firstProject}", what architectural bottlenecks did you encounter with ${primarySkill}, and what trade-offs guided your final design?`
          : `How do you design and benchmark production modules built with ${primarySkill} for ${cleanRole}?`,
        whyAsked: `Verifies authentic hands-on depth in ${primarySkill} rather than surface familiarity.`,
        sampleAnswerFramework: "Outline the initial design constraints, specific bottlenecks measured, alternative approaches rejected, and production metrics verified.",
        keyPointsToHit: [primarySkill, "Latency / throughput bottlenecks", "Explicit architectural trade-offs"],
        followUpQuestion: `How would your design change if traffic scaled 10x or ${secondarySkill} became the primary constraint?`,
      },
      {
        id: "q-2",
        category: "System Design",
        difficulty: "Advanced",
        question: `Design an end-to-end reliable workflow for ${cleanRole}${jobDescription ? " addressing the core technical deliverables in this role description" : ""}. Where do single points of failure occur?`,
        whyAsked: "Evaluates structured decomposition, fault tolerance, and operational observability.",
        sampleAnswerFramework: "Clarify scale/SLA assumptions -> Draw data flow -> Identify bottlenecks -> Define caching, retries, and monitoring.",
        keyPointsToHit: ["Failure recovery & retries", "Data consistency", "Monitoring SLIs & alerts"],
        followUpQuestion: "Which component would fail first under partial network degradation, and how do you contain the blast radius?",
      },
      {
        id: "q-3",
        category: "Behavioral (STAR)",
        difficulty: "Intermediate",
        question: "Describe a production defect or technical risk you caught or resolved under deadline pressure. What diagnostic steps did YOU personally execute?",
        whyAsked: "Tests debugging rigor, ownership accountability, and post-mortem discipline.",
        sampleAnswerFramework: "STAR: Situation & customer impact -> Your assigned Task -> Specific Action & tools used -> Measurable Result & regression guard.",
        keyPointsToHit: ["Root-cause isolation", "Calm stakeholder communication", "Automated regression prevention"],
        followUpQuestion: "What permanent engineering guardrail did you put in place afterward?",
      },
      {
        id: "q-4",
        category: "Technical Depth",
        difficulty: "Advanced",
        question: `How do you ensure correctness, automated testing, and maintainability when integrating ${secondarySkill} with ${primarySkill}?`,
        whyAsked: "Tests code quality standards, integration testing strategy, and cross-module interfaces.",
        sampleAnswerFramework: "Discuss contract/schema tests, mocking boundaries, CI checks, and observability.",
        keyPointsToHit: ["Contract / integration tests", "Failure isolation", "Code review & observability"],
        followUpQuestion: "Give an example where tests caught a subtle edge case before production.",
      },
      {
        id: "q-5",
        category: "Behavioral (STAR)",
        difficulty: "Staff",
        question: `Tell me about a time you disagreed on technical direction for ${cleanRole}-level work. How did you use evidence to align the team?`,
        whyAsked: "Assesses technical leadership, diplomatic persuasion, and data-driven communication.",
        sampleAnswerFramework: "STAR: Context -> Competing options -> Benchmarks/evidence you gathered -> Collaborative resolution and outcome.",
        keyPointsToHit: ["Empirical comparison", "Constructive collaboration", "Alignment on business impact"],
        followUpQuestion: "What would have changed your mind in that discussion?",
      },
    ];

    const fallback = {
      roleTitle: cleanRole,
      interviewTips: [
        "Structure behavioral answers around Situation, Task, Action (your personal decisions), and Result.",
        `Anchor technical explanations in concrete work or project examples (${firstProject || primarySkill}) instead of abstract textbook definitions.`,
        "State your assumptions explicitly before proposing architecture diagrams.",
      ],
      questions: groundedQuestions,
    };

    let rawResult = fallback;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("interview_prep", {
      roleTitle: cleanRole,
      jobDescription,
      candidateContext,
    });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute()) {
      try {
        const cfg = this.router.getTaskConfig("interview_prep", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });
        rawResult = aiResponse.data;
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Interview prep heuristic fallback:", err.message);
      }
    }

    const finalRes = this.finalizePipeline({
      task: "interview_prep",
      promptVersion: version,
      rawData: rawResult,
      fallbackData: fallback,
      schema: InterviewQuestionsSchema,
      qualityContext: { targetRole: cleanRole, keyTerms: candidateSkills },
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: candidateUser?.id || options?.userId,
    });

    this.memory.setCached(cacheKey, finalRes);
    return finalRes;
  }

  /**
   * 6. STAR & TECHNICAL ANSWER EVALUATION (Zero Hallucinated Refinements)
   */
  async evaluateInterviewAnswer({ question = "", submittedAnswer = "", roleTitle = "", options = {} }) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("evaluate_answer");
    const cleanAnswer = this.prompts.sanitizeInput(submittedAnswer);
    const cleanQuestion = this.prompts.sanitizeInput(question);
    const words = cleanAnswer.split(/\s+/).filter(Boolean).length;

    const metricsFound = this.evidence.extractMetrics(cleanAnswer);
    const hasNumbers = metricsFound.length > 0;
    const { isStrongVerb } = this.reasoning.extractLeadVerb(cleanAnswer);
    const hasSituationMarker = /\b(when|while|during|at\s+[A-Z]|context|in\s+my\s+role|project|outage|crashed|peak|faced)\b/i.test(cleanAnswer);
    const hasTaskMarker = /\b(needed to|tasked with|responsible for|goal was|had to|objective|prevent|resolve|crashed|bottleneck|incident|restore|fix)\b/i.test(cleanAnswer);
    const hasActiveActionVerbs = /\b(investigated|resolved|diagnosed|mitigated|built|architected|engineered|deployed|optimized|implemented|orchestrated|designed|created|reduced|refactored|migrated|profiled|configured)\b/i.test(cleanAnswer);
    const hasFirstPerson = /\b(i|my)\b/i.test(cleanAnswer);
    const hasActionMarker = isStrongVerb || (hasActiveActionVerbs && (hasFirstPerson || words >= 18));
    const hasResultMarker = hasNumbers || /\b(result|led to|achieved|improved|reduced|resolved|eliminated|succeeded|dropped|fell)\b/i.test(cleanAnswer);

    const situationScore = hasSituationMarker ? (words >= 20 ? 86 : 74) : 52;
    const taskScore = hasTaskMarker && (hasFirstPerson || words >= 18) ? 80 : hasTaskMarker || hasActionMarker ? 72 : 55;
    const actionScore = hasActionMarker ? (hasFirstPerson ? 90 : 80) : 56;
    const resultScore = hasNumbers ? 92 : hasResultMarker ? 72 : 45;
    const overallScore = Math.round((situationScore + taskScore + actionScore + resultScore) / 4);
    const techScore = hasActionMarker && words >= 20 ? 84 : 64;

    const strengths = [];
    if (hasSituationMarker) strengths.push("Established clear operational context at the start of the scenario.");
    if (hasActionMarker) strengths.push("Highlighted direct personal ownership and specific technical actions taken.");
    if (hasNumbers) strengths.push(`Substantiated outcomes with measurable metrics (${metricsFound.join(", ")}).`);
    if (strengths.length === 0) strengths.push("Attempted to address the question with concise wording.");

    const areasForImprovement = [];
    if (!hasSituationMarker) areasForImprovement.push("Explicitly open with the Situation: team size, system scale, or constraint.");
    if (!hasNumbers) areasForImprovement.push("Add verified numerical outcomes to the Result stage (e.g., latency %, error reduction, or hours saved).");
    if (!hasActionMarker) areasForImprovement.push("Emphasize concrete steps YOU executed rather than general team context.");
    if (words < 30) areasForImprovement.push("Expand on technical trade-offs considered before choosing your solution.");

    const fallback = {
      overallScore,
      starMethodAssessment: {
        situationScore,
        taskScore,
        actionScore,
        resultScore,
        feedback: `Analyzed ${words} words. ${hasNumbers ? `Result strengthened by concrete metric(s): ${metricsFound.join(", ")}.` : "Result lacks explicit quantification—adding verified outcome numbers will raise clarity."}`,
      },
      technicalCorrectness: {
        score: techScore,
        feedback: hasActionMarker
          ? "Response outlines actionable technical steps. Mention validation/testing checks to make reasoning airtight."
          : "Include specific technologies, diagnostic metrics, or architectural trade-offs to verify technical depth.",
      },
      strengths,
      areasForImprovement,
      // Strict anti-hallucination: never invent fake "99.95% / 30%" metrics! Use transparent placeholder if absent.
      modelAnswerRefinement: hasNumbers
        ? `${cleanAnswer.replace(/\.$/, "")}. In summary, these engineering changes delivered ${metricsFound.join(", ")} and established clear preventive safeguards for future releases.`
        : `**Situation & Task:** ${cleanAnswer.replace(/\.$/, "")}.\n**Action & Trade-off:** Clarify why you chose this approach over alternatives and what telemetry confirmed the fix.\n**Verified Result:** Document the exact measurable outcome (e.g., "[insert verified % latency/reliability gain]") and any regression tests added.`,
      communicationClarity: {
        clarityScore: words >= 20 ? 84 : 68,
        structureScore: hasSituationMarker && hasActionMarker ? 85 : 65,
        concisenessScore: words >= 35 && words <= 220 ? 90 : words < 35 ? 72 : 76,
        feedback: words < 35
          ? "Concise, though expanding briefly on architectural reasoning and quantified results would create a stronger narrative."
          : "Clear pacing and readable phrasing.",
      },
    };

    let rawResult = fallback;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("evaluate_answer", {
      question: cleanQuestion,
      submittedAnswer: cleanAnswer,
      roleTitle,
    });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute()) {
      try {
        const cfg = this.router.getTaskConfig("evaluate_answer", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });
        rawResult = aiResponse.data;
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Answer evaluation heuristic fallback:", err.message);
      }
    }

    return this.finalizePipeline({
      task: "evaluate_answer",
      promptVersion: version,
      rawData: rawResult,
      fallbackData: fallback,
      schema: AnswerEvaluationSchema,
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: options?.userId,
    });
  }

  /**
   * 7. HIRER STRUCTURED INTERVIEW KIT (Gemini + Context-Grounded)
   */
  async generateHirerInterviewKit({ candidateName = "Candidate", jobTitle = "Technical Role", candidateSkills = [], jobCompetencies = [], candidateGaps = [], hirerUser = null }) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("hirer_interview_kit");
    const primarySkill = candidateSkills[0] || "your primary technical stack";
    const gapTarget = candidateGaps[0] || "distributed reliability & observability";

    const fallback = {
      candidateName,
      jobTitle,
      interviewRound: `Structured Technical & Competency Interview (${jobTitle})`,
      suggestedQuestions: [
        {
          question: `In a production system built with ${primarySkill}, walk through how you diagnose latency regressions, measure bottlenecks, and verify fixes safely.`,
          evaluationCriteria: `Verifies hands-on production depth in ${primarySkill} and empirical debugging discipline.`,
          greenFlags: "Describes profiling tools, reproducible benchmarks, incremental rollouts, and verification metrics.",
          redFlags: "Relies on trial-and-error in production without observability or regression verification.",
          followUpPrompt: "What automated safeguard prevented the regression from recurring?",
        },
        {
          question: `This role requires strength around ${gapTarget}. Can you describe adjacent problems you solved or how you ramp up systematically on unfamiliar architecture?`,
          evaluationCriteria: "Evaluates honest self-assessment of boundaries and practical transferability.",
          greenFlags: "Transparently separates verified experience from adjacent knowledge; outlines concrete validation steps.",
          redFlags: "Overclaims expertise without explaining underlying architecture or trade-offs.",
          followUpPrompt: "Walk through how you would verify correctness in a proof-of-concept.",
        },
        {
          question: "Tell us about a technical decision where two reasonable architectures conflicted. How did you evaluate trade-offs and communicate with stakeholders?",
          evaluationCriteria: "Assesses job-relevant technical communication and collaboration.",
          greenFlags: "Uses data, failure-mode comparison, and concise RFC documentation rather than seniority or ego.",
          redFlags: "Dismisses alternative approaches without evidence.",
          followUpPrompt: "With hindsight, what trade-off surprised you later?",
        },
      ],
      scorecardRubric: (jobCompetencies.length > 0
        ? jobCompetencies.slice(0, 4).map((jc) => ({
            category: jc.competency || jc.name || "Core Competency",
            weight: Number(jc.weight) || 25,
            scoringGuide: jc.description || "1: Unverified/gap; 3: Meets bar with evidence; 5: Exceeds bar with architectural depth.",
          }))
        : [
            { category: "Core Technical Execution", weight: 35, scoringGuide: "1: Missing fundamentals; 3: Solid production execution; 5: Deep systems mastery." },
            { category: "Architecture & Problem Solving", weight: 25, scoringGuide: "1: Unstructured; 3: Sound trade-offs; 5: Scalable fault-tolerant design." },
            { category: "Evidence & Quality Ownership", weight: 25, scoringGuide: "1: Ad-hoc testing; 3: Reliable CI & metrics; 5: Elevates engineering standards." },
            { category: "Structured Communication", weight: 15, scoringGuide: "1: Unclear rationale; 3: Articulate trade-offs; 5: Drives clear team alignment." },
          ]),
    };

    let rawResult = fallback;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("hirer_interview_kit", {
      candidateName,
      jobTitle,
      candidateSkills,
      jobCompetencies,
      candidateGaps,
    });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute()) {
      try {
        const cfg = this.router.getTaskConfig("hirer_interview_kit", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });
        rawResult = aiResponse.data;
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Interview kit heuristic fallback:", err.message);
      }
    }

    return this.finalizePipeline({
      task: "hirer_interview_kit",
      promptVersion: version,
      rawData: rawResult,
      fallbackData: fallback,
      schema: InterviewKitSchema,
      qualityContext: { jobTitle, keyTerms: candidateSkills },
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: hirerUser?.id,
      tenantId: hirerUser?.companyId,
    });
  }

  /**
   * 8. PERSONALIZED SKILL GAP ANALYSIS (Unified through AIOrchestrator)
   */
  async analyzeSkillGap({ currentSkills = [], targetRole = "Staff AI / LLM Systems Engineer", candidateUser = null, candidateProfile = {}, options = {} }) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("skill_gap");
    const candidateContext = candidateUser
      ? this.context.buildCandidateContext(candidateUser, { targetRole })
      : null;

    const effectiveSkills = candidateContext?.skills?.length ? candidateContext.skills : currentSkills;
    const calibrated = calculateDeterministicSkillGap(effectiveSkills, targetRole, candidateContext || candidateProfile);

    // Enrich deterministic priority items with "whyItMatters" & "expectedOutcome" connecting existing skills
    const existingSample = calibrated.existingSkills.slice(0, 2).join(" and ") || effectiveSkills.slice(0, 2).join(" and ") || "your existing core skills";
    const enrichedFallback = {
      ...calibrated,
      prioritySkillsToLearn: calibrated.prioritySkillsToLearn.map((p) => ({
        ...p,
        whyItMatters:
          p.whyItMatters ||
          `You already show coverage in ${existingSample}, but ${targetRole} roles require verifiable delivery with ${p.skill}.`,
        expectedOutcome:
          p.expectedOutcome ||
          `Working implementation integrated into a portfolio project with automated tests and documented architecture trade-offs.`,
      })),
    };

    let rawResult = enrichedFallback;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("skill_gap", {
      targetRole,
      candidateContext: candidateContext || { skills: effectiveSkills, projects: candidateProfile?.projects || [] },
      calibrated,
    });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute()) {
      try {
        const cfg = this.router.getTaskConfig("skill_gap", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });
        rawResult = {
          ...enrichedFallback,
          ...aiResponse.data,
          readinessScore: calibrated.readinessScore,
          targetRole,
        };
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Skill gap heuristic fallback:", err.message);
      }
    }

    return this.finalizePipeline({
      task: "skill_gap",
      promptVersion: version,
      rawData: rawResult,
      fallbackData: enrichedFallback,
      schema: SkillGapSchema,
      qualityContext: { targetRole, keyTerms: effectiveSkills },
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: candidateUser?.id || options?.userId,
    });
  }

  /**
   * 9. PERSONALIZED AI CAREER ROADMAP (Context-Grounded + Gemini Enabled)
   */
  async generateCareerRoadmap({ currentRole = "Software Engineer", targetRole = "Senior Systems Engineer", currentSkills = [], experienceYears = null, candidateUser = null, options = {} }) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("career_roadmap");
    const candidateContext = candidateUser
      ? this.context.buildCandidateContext(candidateUser, { targetRole })
      : null;

    const effectiveSkills = candidateContext?.skills?.length ? candidateContext.skills : currentSkills;
    const effectiveExp = candidateContext?.experienceYears ?? experienceYears;
    const skillGap = calculateDeterministicSkillGap(effectiveSkills, targetRole, candidateContext || {});

    const matchedKnown = skillGap.existingSkills.slice(0, 3).join(", ") || effectiveSkills.slice(0, 3).join(", ") || "core software fundamentals";
    const topMissing = skillGap.missingSkills.slice(0, 3);
    const gap1 = topMissing[0] || "Production Reliability & Testing";
    const gap2 = topMissing[1] || "Distributed System Architecture";
    const gap3 = topMissing[2] || "End-to-End Observability";
    const firstProj = skillGap.suggestedProjects?.[0];

    const fallback = {
      currentRole,
      targetRole,
      estimatedDuration: skillGap.readinessScore >= 75 ? "3 - 6 Months" : skillGap.readinessScore >= 50 ? "6 - 9 Months" : "9 - 12 Months",
      stages: [
        {
          stageNumber: 1,
          title: `Bridge Core Gaps: ${gap1} & ${gap2}`,
          timeframe: "Months 1 - 2",
          focusDescription: `Leverage your verified foundation in ${matchedKnown} while systematically closing the highest-priority missing requirement (${gap1}) for ${targetRole} (current readiness: ${skillGap.readinessScore}%).`,
          milestones: [
            `Build a focused implementation module combining ${matchedKnown.split(",")[0]} with ${gap1}.`,
            `Document failure modes, edge-case tests, and core trade-offs in a technical README.`,
          ],
          recommendedDeliverable: firstProj ? `${firstProj.title}: ${firstProj.description}` : `Production-tested ${gap1} microservice module.`,
        },
        {
          stageNumber: 2,
          title: `Applied Integration & Proof-of-Work (${gap3})`,
          timeframe: "Months 3 - 4",
          focusDescription: `Demonstrate end-to-end engineering ownership connecting ${gap2} and ${gap3} with reproducible metrics so reviewers see practical proficiency instead of keyword mentions.`,
          milestones: [
            `Integrate automated testing, latency/error instrumentation, and CI checks around ${gap2}.`,
            `Update resume bullets using verified measurements from your implementation.`,
          ],
          recommendedDeliverable: `End-to-end ${targetRole} portfolio artifact with documented benchmarks.`,
        },
        {
          stageNumber: 3,
          title: `${targetRole} Interview & Portfolio Validation`,
          timeframe: "Months 5 - 6",
          focusDescription: `Align STAR narratives and system design walkthroughs around your completed builds while targeting high-fit roles.`,
          milestones: [
            `Run 3+ targeted mock interviews anchored in your ${firstProj?.title || gap1} architecture.`,
            `Audit updated resume against target job descriptions to verify evidence coverage.`,
          ],
          recommendedDeliverable: "Audited resume + 2 documented architecture case studies.",
        },
      ],
      developmentPlan: {
        thirtyDayPlan: `Anchor on ${gap1}: study official patterns and implement a minimal working prototype integrating ${matchedKnown.split(",")[0]}.`,
        sixtyDayPlan: `Expand prototype to incorporate ${gap2} and ${gap3} with automated tests and measurable latency/reliability benchmarks.`,
        ninetyDayPlan: `Translate measurable project outcomes into evidence-backed resume bullets and run role-specific system design practice for ${targetRole}.`,
      },
      careerAdviceSummary: `With ${effectiveExp !== null ? `${effectiveExp} years experience and ` : ""}strengths in ${matchedKnown}, your current readiness for ${targetRole} is ${skillGap.readinessScore}%. Closing verified gaps in ${topMissing.join(", ") || "system design depth"} through concrete builds provides the highest return on effort.`,
    };

    let rawResult = fallback;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("career_roadmap", {
      currentRole,
      targetRole,
      candidateContext: candidateContext || { skills: effectiveSkills, experienceYears: effectiveExp, projects: [] },
      skillGap,
    });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute()) {
      try {
        const cfg = this.router.getTaskConfig("career_roadmap", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });
        rawResult = aiResponse.data;
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Career roadmap heuristic fallback:", err.message);
      }
    }

    return this.finalizePipeline({
      task: "career_roadmap",
      promptVersion: version,
      rawData: rawResult,
      fallbackData: fallback,
      schema: CareerRoadmapSchema,
      qualityContext: { targetRole, keyTerms: effectiveSkills },
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: candidateUser?.id || options?.userId,
    });
  }

  /**
   * 10. HIRER JOB DESCRIPTION GENERATOR
   */
  async generateJobDescription({ title, company, department, experienceLevel, employmentType, keyResponsibilities, requiredSkills, hirerUser = null }) {
    const startTime = Date.now();
    const intent = this.reasoning.detectIntent("job_description");
    const reqSkillsArr = String(requiredSkills || "").split(",").map((s) => s.trim()).filter(Boolean);

    const fallback = {
      title: title || "Senior Software Engineer",
      department: department || "Engineering",
      executiveSummary: `${company || "Our organization"} is seeking a ${title || "Senior Software Engineer"} (${employmentType || "Full-time"}) to join ${department || "Engineering"} and own high-impact architecture, execution, and technical reliability.`,
      responsibilities: [
        keyResponsibilities || `Design, implement, and operate scalable services using ${reqSkillsArr.slice(0, 3).join(", ") || "our core production stack"}.`,
        "Collaborate with cross-functional product and engineering partners to translate requirements into resilient systems.",
        "Author clear technical RFCs, uphold automated testing standards, and mentor peers through code reviews.",
        "Monitor production SLIs/SLOs and proactively eliminate bottlenecks.",
      ],
      requiredQualifications: [
        `${experienceLevel || "4+ years"} of hands-on software engineering delivery in production environments.`,
        `Demonstrated implementation proficiency across: ${reqSkillsArr.join(", ") || "modern backend/frontend architecture"}.`,
        "Track record of debugging complex distributed failures and shipping maintainable, well-tested code.",
      ],
      preferredQualifications: [
        "Experience designing observability instrumentation, CI/CD automation, and security guardrails.",
        "Clear written technical communication across remote or hybrid engineering teams.",
      ],
      first90DaysGoals: [
        "Day 30: Complete codebase/architecture onboarding and ship your first scoped production change.",
        "Day 60: Take ownership of a core service or feature workflow and establish measurable reliability metrics.",
        "Day 90: Lead an architectural improvement or cross-team initiative end-to-end.",
      ],
      benefitsAndCulture: `Competitive compensation and benefits aligned with role scope at ${company || "the organization"} (confirm specific package bands directly during recruiter screening).`,
    };

    let rawResult = fallback;
    let modeUsed = "heuristic_fallback";
    let modelName = "deterministic_engine";
    let usageMetadata = null;
    let retries = 0;

    const { prompt, version } = this.prompts.getPrompt("job_description", {
      title: fallback.title,
      company: company || "Hiring Organization",
      department: fallback.department,
      experienceLevel: experienceLevel || "4+ years",
      employmentType: employmentType || "Full-time",
      keyResponsibilities,
      requiredSkills: reqSkillsArr.join(", "),
    });

    if (this.gemini.isConfigured() && this.errorHandler.canExecute()) {
      try {
        const cfg = this.router.getTaskConfig("job_description", intent.complexity);
        const aiResponse = await this.gemini.generateStructuredJSON({
          prompt,
          candidateModels: cfg.models,
          temperature: cfg.temperature,
          maxOutputTokens: cfg.maxOutputTokens,
          timeoutMs: cfg.timeoutMs,
        });
        rawResult = aiResponse.data;
        modeUsed = "gemini";
        modelName = aiResponse.modelUsed;
        usageMetadata = aiResponse.usageMetadata;
        retries = aiResponse.retries || 0;
      } catch (err) {
        console.warn("[AIOrchestrator] Job description heuristic fallback:", err.message);
      }
    }

    return this.finalizePipeline({
      task: "job_description",
      promptVersion: version,
      rawData: rawResult,
      fallbackData: fallback,
      schema: JobDescriptionSchema,
      qualityContext: { targetRole: fallback.title, keyTerms: reqSkillsArr },
      modeUsed,
      modelName,
      promptText: prompt,
      usageMetadata,
      retries,
      startTime,
      userId: hirerUser?.id,
      tenantId: hirerUser?.companyId,
    });
  }

  /**
   * 11. CONVERSATIONAL HIRING ASSISTANT (ORBIT AI FOR HIRERS)
   * Strictly tenant-isolated & grounded in actual authorized applicant/job records.
   */
  /**
   * 11. CONVERSATIONAL HIRING ASSISTANT (ORBIT AI FOR HIRERS)
   */
  async askHiringAssistant({ query = "", hirerUser, history = [], conversationId = null, options = {} }) {
    const res = await this.orbit.handleChatTurn({
      query,
      user: hirerUser,
      portalRole: "hirer",
      conversationId,
      history,
      model: options.model || "orbit-auto",
      stream: false,
    });
    if (res.status !== 200) {
      throw new Error(res.error || "Unable to complete Orbit AI hiring request.");
    }
    return res.payload;
  }

  /**
   * 12. CONVERSATIONAL CANDIDATE ASSISTANT (ORBIT AI CAREER & GENERAL COMPANION)
   */
  async askCandidateAssistant({ query = "", candidateUser, history = [], conversationId = null, options = {} }) {
    const res = await this.orbit.handleChatTurn({
      query,
      user: candidateUser,
      portalRole: "candidate",
      conversationId,
      history,
      model: options.model || "orbit-auto",
      stream: false,
    });
    if (res.status !== 200) {
      throw new Error(res.error || "Unable to complete Orbit AI candidate request.");
    }
    return res.payload;
  }

  /**
   * System Health, Quality Metrics, and Observability
   */
  getSystemHealth() {
    return {
      status: "operational",
      version: this.prompts.version,
      scoringVersions: {
        ats: this.explainability ? "ats-v2.1.0" : null,
        match: "match-v2.1.0",
      },
      geminiConfigured: this.gemini.isConfigured(),
      circuitBreaker: this.errorHandler.getStatus(),
      tokenBudget: this.tokenManager.getMetrics(),
      cache: this.cache.getStats(),
      memory: this.memory.getStats(),
      analytics: this.tracker.getAnalyticsSummary(),
    };
  }
}

export const aiOrchestrator = new AIOrchestrator();
