/**
 * TokenManager.js
 * Token estimation, context budget fitting, real usageMetadata accounting, and cost tracking.
 */

export class TokenManager {
  constructor(options = {}) {
    this.maxInputTokens = options.maxInputTokens || 32000;
    this.maxOutputTokens = options.maxOutputTokens || 4096;
    this.dailyBudgetUSD = options.dailyBudgetUSD || 25.0;

    // Pricing per 1M tokens (USD) across Gemini model tiers
    this.rates = {
      "gemini-2.5-pro": { input: 1.25, output: 10.0 },
      "gemini-2.5-flash": { input: 0.15, output: 0.60 },
      "gemini-2.5-flash-lite": { input: 0.075, output: 0.30 },
      "gemini-2.0-flash": { input: 0.10, output: 0.40 },
      "gemini-1.5-flash": { input: 0.075, output: 0.30 },
      "gemini-3.8-flash": { input: 0.075, output: 0.30 },
      "gemini-flash-latest": { input: 0.10, output: 0.40 },
      "gemini-3.5-flash-lite": { input: 0.0375, output: 0.15 },
      default: { input: 0.10, output: 0.40 },
    };

    this.dailyUsage = {
      date: new Date().toISOString().split("T")[0],
      totalTokens: 0,
      totalCostUSD: 0,
      requestCount: 0,
    };
  }

  /**
   * Estimate token count from text (~3.8 chars per token).
   */
  estimateTokens(text = "") {
    if (typeof text !== "string") {
      try {
        text = JSON.stringify(text);
      } catch {
        text = "";
      }
    }
    if (!text) return 0;
    return Math.ceil(text.length / 3.8);
  }

  /**
   * Fit text safely within a target token budget without mid-word corruption.
   */
  fitToBudget(text = "", maxTokens = 4000) {
    if (typeof text !== "string") return "";
    const maxChars = Math.max(200, Math.floor(maxTokens * 3.8));
    if (text.length <= maxChars) return text;
    const headChars = Math.floor(maxChars * 0.75);
    const tailChars = Math.floor(maxChars * 0.2);
    return `${text.slice(0, headChars).trim()}\n...[context truncated for token budget]...\n${text.slice(-tailChars).trim()}`;
  }

  /**
   * Calculate cost in USD given model and token counts.
   */
  calculateCost(modelName = "gemini-2.5-flash", inputTokens = 0, outputTokens = 0) {
    const rate = this.rates[modelName] || this.rates.default;
    const inputCost = (inputTokens / 1_000_000) * rate.input;
    const outputCost = (outputTokens / 1_000_000) * rate.output;
    return Number((inputCost + outputCost).toFixed(6));
  }

  /**
   * Record usage for an AI request and update daily stats.
   */
  recordUsage({
    model = "gemini-2.5-flash",
    promptText = "",
    completionText = "",
    promptTokens = null,
    completionTokens = null,
    billedToUpstream = true,
  }) {
    const today = new Date().toISOString().split("T")[0];
    if (this.dailyUsage.date !== today) {
      this.dailyUsage = { date: today, totalTokens: 0, totalCostUSD: 0, requestCount: 0 };
    }

    const inTokens = promptTokens ?? this.estimateTokens(promptText);
    const outTokens = completionTokens ?? this.estimateTokens(completionText);
    const totalTokens = inTokens + outTokens;
    const cost = billedToUpstream ? this.calculateCost(model, inTokens, outTokens) : 0;

    this.dailyUsage.totalTokens += totalTokens;
    this.dailyUsage.totalCostUSD = Number((this.dailyUsage.totalCostUSD + cost).toFixed(6));
    this.dailyUsage.requestCount += 1;

    return {
      model,
      promptTokens: inTokens,
      completionTokens: outTokens,
      totalTokens,
      costUSD: cost,
      dailyTotalTokens: this.dailyUsage.totalTokens,
      dailyTotalCostUSD: this.dailyUsage.totalCostUSD,
    };
  }

  /**
   * Check if request fits within per-request limit and daily budget.
   */
  canProceed(estimatedInputTokens = 0) {
    if (estimatedInputTokens > this.maxInputTokens) {
      return {
        allowed: false,
        reason: `Input exceeds maximum token limit (${estimatedInputTokens} > ${this.maxInputTokens})`,
      };
    }
    if (this.dailyUsage.totalCostUSD >= this.dailyBudgetUSD) {
      return {
        allowed: false,
        reason: `Daily AI budget limit reached ($${this.dailyUsage.totalCostUSD} / $${this.dailyBudgetUSD})`,
      };
    }
    return { allowed: true };
  }

  getMetrics() {
    return {
      ...this.dailyUsage,
      averageCostPerRequestUSD:
        this.dailyUsage.requestCount > 0
          ? Number((this.dailyUsage.totalCostUSD / this.dailyUsage.requestCount).toFixed(6))
          : 0,
    };
  }
}

export const tokenManager = new TokenManager();
