/**
 * AIErrorHandler.js
 * Centralized error classifier and circuit breaker for AI services.
 */

export class AIErrorHandler {
  constructor(options = {}) {
    this.failureThreshold = options.failureThreshold || 3;
    this.cooldownPeriodMs = options.cooldownPeriodMs || 30_000; // 30s circuit cooldown

    this.consecutiveFailures = 0;
    this.lastFailureTime = 0;
    this.circuitState = "CLOSED"; // "CLOSED" | "OPEN" | "HALF_OPEN"
  }

  /**
   * Check whether circuit breaker allows calling external AI service.
   */
  canExecute() {
    const now = Date.now();
    if (this.circuitState === "OPEN") {
      if (now - this.lastFailureTime > this.cooldownPeriodMs) {
        this.circuitState = "HALF_OPEN";
        console.info("[AIErrorHandler] Circuit breaker moving to HALF_OPEN state (probing AI service).");
        return true;
      }
      return false; // Fast fallback
    }
    return true;
  }

  recordSuccess() {
    this.consecutiveFailures = 0;
    this.circuitState = "CLOSED";
  }

  recordFailure(error) {
    this.consecutiveFailures++;
    this.lastFailureTime = Date.now();

    if (this.consecutiveFailures >= this.failureThreshold) {
      this.circuitState = "OPEN";
      console.warn(`[AIErrorHandler] Circuit breaker OPEN after ${this.consecutiveFailures} consecutive failures. Using deterministic fallbacks for next ${this.cooldownPeriodMs / 1000}s.`);
    }
  }

  classifyError(error) {
    if (!error) return { category: "UNKNOWN", message: "Unknown error occurred" };
    const msg = (error.message || "").toLowerCase();

    if (msg.includes("aborted by user")) {
      return { category: "ABORTED", message: "Response generation stopped." };
    }
    if (msg.includes("circuit") || this.circuitState === "OPEN") {
      return { category: "CIRCUIT_BREAKER_OPEN", message: "AI provider is cooling down. Serving instant fallback response." };
    }
    if (msg.includes("timeout") || msg.includes("timed out") || msg.includes("timedout") || error.code === "ETIMEDOUT" || error.name === "TimeoutError") {
      return { category: "TIMEOUT", message: "AI provider request timed out. Please retry." };
    }
    if (msg.includes("fetch failed") || msg.includes("econnrefused") || msg.includes("enotfound") || msg.includes("network")) {
      return { category: "NETWORK_ERROR", message: "Network connection to AI service failed. Please retry." };
    }
    if (msg.includes("404") || msg.includes("not_found") || msg.includes("no longer available")) {
      return { category: "MODEL_NOT_FOUND", message: "Configured model unavailable; switching fallback tier." };
    }
    if (msg.includes("429") || msg.includes("quota") || msg.includes("resource has been exhausted")) {
      return { category: "RATE_LIMIT_429", message: "AI rate limit or quota reached momentarily. Please retry shortly." };
    }
    if (msg.includes("503") || msg.includes("high demand") || msg.includes("service unavailable")) {
      return { category: "SERVICE_UNAVAILABLE_503", message: "Upstream model is experiencing high demand." };
    }
    if (msg.includes("api key") || msg.includes("unauthenticated") || msg.includes("401") || msg.includes("403")) {
      return { category: "AUTHENTICATION_FAILED", message: "AI API credentials invalid or missing." };
    }
    if (msg.includes("safety") || msg.includes("blocked")) {
      return { category: "BLOCKED_RESPONSE", message: "The response was blocked by safety policy." };
    }
    if (msg.includes("empty model response")) {
      return { category: "EMPTY_RESPONSE", message: "Model returned an empty response." };
    }
    if (msg.includes("validation") || msg.includes("zod") || msg.includes("invalid json")) {
      return { category: "MALFORMED_OUTPUT", message: "AI output format validation failed." };
    }
    if (msg.includes("prompt injection") || msg.includes("security boundary")) {
      return { category: "INJECTION_DETECTED", message: "Input triggered security policy violation." };
    }

    return { category: "PROVIDER_ERROR", message: error.message || "An AI orchestration error occurred." };
  }

  getStatus() {
    return {
      circuitState: this.circuitState,
      consecutiveFailures: this.consecutiveFailures,
      lastFailureTime: this.lastFailureTime ? new Date(this.lastFailureTime).toISOString() : null,
    };
  }

  reset() {
    this.consecutiveFailures = 0;
    this.circuitState = "CLOSED";
  }
}

export const aiErrorHandler = new AIErrorHandler();
