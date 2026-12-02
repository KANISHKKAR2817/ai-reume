/**
 * UsageTracker.js
 * Comprehensive logging, quality monitoring, validation failure tracking, and cost observability.
 */

import { tokenManager } from "./TokenManager.js";
import { feedbackEngine } from "./FeedbackEngine.js";

export class UsageTracker {
  constructor(options = {}) {
    this.historyLimit = options.historyLimit || 500;
    this.logs = [];
    this.dbService = null;
  }

  setDbService(db) {
    this.dbService = db;
    feedbackEngine.setDbService(db);
  }

  /**
   * Log an AI transaction with quality, validation, retry, and evidence telemetry.
   */
  logTransaction({
    task = "unknown_task",
    model = "gemini-2.5-flash",
    mode = "gemini", // "gemini" | "heuristic_fallback" | "cache_hit"
    promptVersion = "3.0.0",
    promptText = "",
    completionText = "",
    promptTokens = 0,
    completionTokens = 0,
    latencyMs = 0,
    retries = 0,
    validationPassed = true,
    repaired = false,
    qualityScore = null,
    evidenceCoverage = null,
    unverifiedClaims = 0,
    success = true,
    error = null,
    userId = null,
    tenantId = null,
  }) {
    const pTokens = promptTokens || tokenManager.estimateTokens(promptText);
    const cTokens = completionTokens || tokenManager.estimateTokens(completionText);
    const billedToUpstream = mode === "gemini";
    const costUSD = billedToUpstream ? tokenManager.calculateCost(model, pTokens, cTokens) : 0;

    tokenManager.recordUsage({
      model,
      promptText,
      completionText,
      promptTokens: pTokens,
      completionTokens: cTokens,
      billedToUpstream,
    });

    const logEntry = {
      id: `ailog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      task,
      model,
      mode,
      promptVersion,
      promptTokens: pTokens,
      completionTokens: cTokens,
      totalTokens: pTokens + cTokens,
      costUSD,
      latencyMs,
      retries,
      validationPassed,
      repaired,
      qualityScore,
      evidenceCoverage,
      unverifiedClaims,
      success,
      error: error ? (error.message || String(error)) : null,
      userId,
      tenantId,
    };

    this.logs.unshift(logEntry);
    if (this.logs.length > this.historyLimit) {
      this.logs.pop();
    }

    try {
      if (this.dbService && typeof this.dbService.createAILog === "function") {
        this.dbService.createAILog(logEntry);
      }
    } catch (err) {
      console.warn("[UsageTracker] Non-blocking error persisting AI log:", err.message);
    }

    return logEntry;
  }

  /**
   * Get operational and AI quality metrics for dashboards.
   */
  getAnalyticsSummary() {
    const totalOps = this.logs.length;
    const feedbackStats = feedbackEngine.getFeedbackAnalytics();

    if (totalOps === 0) {
      return {
        totalRequests: 0,
        successRate: "100%",
        validationFailureRate: "0%",
        cacheHits: 0,
        geminiCalls: 0,
        fallbackCalls: 0,
        fallbackRate: "0%",
        averageLatencyMs: 0,
        averageQualityScore: null,
        averageEvidenceCoverage: null,
        totalTokens: 0,
        totalRetries: 0,
        totalCostUSD: 0,
        costPerOperationUSD: 0,
        feedback: feedbackStats,
      };
    }

    let cacheHits = 0;
    let geminiCalls = 0;
    let fallbackCalls = 0;
    let successCount = 0;
    let validationFailures = 0;
    let totalLatency = 0;
    let totalTokens = 0;
    let totalRetries = 0;
    let totalCostUSD = 0;
    let qualitySum = 0;
    let qualityCount = 0;
    let evidenceSum = 0;
    let evidenceCount = 0;

    for (const l of this.logs) {
      if (l.mode === "cache_hit") cacheHits++;
      else if (l.mode === "gemini") geminiCalls++;
      else if (l.mode === "heuristic_fallback") fallbackCalls++;

      if (l.success !== false) successCount++;
      if (l.validationPassed === false) validationFailures++;

      totalLatency += l.latencyMs || 0;
      totalTokens += l.totalTokens || 0;
      totalRetries += l.retries || 0;
      totalCostUSD += l.costUSD || 0;

      if (typeof l.qualityScore === "number") {
        qualitySum += l.qualityScore;
        qualityCount++;
      }
      if (typeof l.evidenceCoverage === "number") {
        evidenceSum += l.evidenceCoverage;
        evidenceCount++;
      }
    }

    const fallbackRate = ((fallbackCalls / totalOps) * 100).toFixed(1);
    const successRate = ((successCount / totalOps) * 100).toFixed(1);
    const validationFailureRate = ((validationFailures / totalOps) * 100).toFixed(1);

    return {
      totalRequests: totalOps,
      successRate: `${successRate}%`,
      validationFailureRate: `${validationFailureRate}%`,
      cacheHits,
      geminiCalls,
      fallbackCalls,
      fallbackRate: `${fallbackRate}%`,
      averageLatencyMs: Math.round(totalLatency / totalOps),
      averageQualityScore: qualityCount > 0 ? Math.round(qualitySum / qualityCount) : null,
      averageEvidenceCoverage: evidenceCount > 0 ? Math.round(evidenceSum / evidenceCount) : null,
      totalTokens,
      totalRetries,
      totalCostUSD: Number(totalCostUSD.toFixed(6)),
      costPerOperationUSD: Number((totalCostUSD / totalOps).toFixed(6)),
      feedback: feedbackStats,
      recentLogs: this.logs.slice(0, 15),
    };
  }
}

export const usageTracker = new UsageTracker();
