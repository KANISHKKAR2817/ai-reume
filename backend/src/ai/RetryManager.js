/**
 * RetryManager.js
 * Implements exponential backoff with jitter for transient AI service errors.
 */

export class RetryManager {
  constructor(options = {}) {
    this.maxRetries = options.maxRetries ?? 2;
    this.baseDelayMs = options.baseDelayMs ?? 400;
    this.maxDelayMs = options.maxDelayMs ?? 3000;
  }

  /**
   * Evaluates whether an error is transient and retryable.
   */
  isRetryable(error) {
    if (!error) return false;
    const msg = (error.message || "").toLowerCase();

    // Permanent daily quota limit exhaustion cannot be fixed by retrying seconds later
    if (
      msg.includes("limit: 20") ||
      msg.includes("free tier") ||
      msg.includes("quota exceeded") ||
      msg.includes("retry in") ||
      msg.includes("quotafailure")
    ) {
      return false;
    }

    const status = error.status || error.code;

    // Retryable HTTP status codes
    if (status === 429 || status === 503 || status === 504 || status === 502 || status === 500) {
      return true;
    }

    // Network / timeout / overload message indicators
    if (
      msg.includes("high demand") ||
      msg.includes("resource has been exhausted") ||
      msg.includes("rate limit") ||
      msg.includes("timeout") ||
      msg.includes("econnreset") ||
      msg.includes("etimedout") ||
      msg.includes("temporarily unavailable") ||
      msg.includes("overloaded")
    ) {
      return true;
    }

    // Non-retryable: Auth, not found, invalid schema, client error
    return false;
  }

  /**
   * Execute an async function with retry logic and jitter.
   */
  async executeWithRetry(fn, taskName = "AI Task", customMaxRetries = null) {
    const retries = customMaxRetries ?? this.maxRetries;
    let lastError = null;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await fn(attempt);
      } catch (err) {
        lastError = err;

        if (attempt === retries || !this.isRetryable(err)) {
          throw err;
        }

        // Calculate backoff delay with full jitter
        const delay = Math.min(
          this.maxDelayMs,
          this.baseDelayMs * Math.pow(2, attempt) + Math.random() * 200
        );

        console.warn(`[RetryManager] ${taskName} attempt ${attempt + 1}/${retries + 1} failed (${err.message}). Retrying in ${Math.round(delay)}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }
}

export const retryManager = new RetryManager();
