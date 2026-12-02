/**
 * ModelRouter.js
 * Complexity-aware task routing across Gemini model tiers with resilient fallback chains.
 */

export class ModelRouter {
  constructor() {
    this.defaultModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const VERIFIED_PRIMARY_CHAIN = [
      "gemini-3.5-flash-lite",
      "gemini-flash-lite-latest",
      "gemini-3-flash-preview",
      "gemini-3.1-flash-lite",
      "gemini-3.7-flash",
    ];
    const VERIFIED_DEEP_CHAIN = [
      "gemini-3-flash-preview",
      "gemini-3.5-flash-lite",
      "gemini-flash-lite-latest",
      "gemini-3.1-flash-lite",
      "gemini-3.7-flash",
    ];

    this.taskProfiles = {
      resume_analysis: {
        tier: "deep_reasoning",
        models: VERIFIED_DEEP_CHAIN,
        temperature: 0.15,
        timeoutMs: 14000,
        maxOutputTokens: 2800,
      },
      resume_enhance: {
        tier: "balanced",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.25,
        timeoutMs: 12000,
        maxOutputTokens: 2048,
      },
      job_match: {
        tier: "deep_reasoning",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.15,
        timeoutMs: 12000,
        maxOutputTokens: 2200,
      },
      candidate_eval: {
        tier: "deep_reasoning",
        models: VERIFIED_DEEP_CHAIN,
        temperature: 0.15,
        timeoutMs: 12000,
        maxOutputTokens: 2400,
      },
      bulk_screening: {
        tier: "fast_structured",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.1,
        timeoutMs: 12000,
        maxOutputTokens: 3072,
      },
      interview_prep: {
        tier: "balanced",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.3,
        timeoutMs: 12000,
        maxOutputTokens: 2400,
      },
      evaluate_answer: {
        tier: "deep_reasoning",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.15,
        timeoutMs: 12000,
        maxOutputTokens: 1800,
      },
      hirer_interview_kit: {
        tier: "balanced",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.25,
        timeoutMs: 12000,
        maxOutputTokens: 2400,
      },
      skill_gap: {
        tier: "balanced",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.2,
        timeoutMs: 12000,
        maxOutputTokens: 2048,
      },
      career_roadmap: {
        tier: "deep_reasoning",
        models: VERIFIED_DEEP_CHAIN,
        temperature: 0.25,
        timeoutMs: 14000,
        maxOutputTokens: 2500,
      },
      job_description: {
        tier: "balanced",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.35,
        timeoutMs: 12000,
        maxOutputTokens: 2200,
      },
      hiring_assistant: {
        tier: "conversational_intelligence",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.55,
        timeoutMs: 16000,
        maxOutputTokens: 2400,
      },
      candidate_assistant: {
        tier: "conversational_intelligence",
        models: VERIFIED_PRIMARY_CHAIN,
        temperature: 0.65,
        timeoutMs: 16000,
        maxOutputTokens: 2400,
      },
    };
  }

  /**
   * Resolve prioritized model chain for a given AI task and complexity override.
   */
  getModelsForTask(task, complexityHint = null) {
    const profile = this.taskProfiles[task];
    const baseModels = profile
      ? [...profile.models]
      : [this.defaultModel, "gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3-flash-preview"];

    if (complexityHint === "fast" && !baseModels[0].includes("lite")) {
      baseModels.unshift("gemini-3.5-flash-lite");
    }

    if (process.env.GEMINI_MODEL && !baseModels.includes(process.env.GEMINI_MODEL)) {
      baseModels.unshift(process.env.GEMINI_MODEL);
    }

    return Array.from(new Set(baseModels));
  }

  /**
   * Retrieve execution configuration (models, temperature, timeout, token limit).
   */
  getTaskConfig(task, complexityHint = null) {
    const profile = this.taskProfiles[task] || {
      tier: "balanced",
      temperature: 0.2,
      timeoutMs: 10000,
      maxOutputTokens: 2048,
    };

    return {
      tier: profile.tier,
      models: this.getModelsForTask(task, complexityHint),
      temperature: profile.temperature,
      timeoutMs: profile.timeoutMs,
      maxOutputTokens: profile.maxOutputTokens,
    };
  }
}

export const modelRouter = new ModelRouter();
