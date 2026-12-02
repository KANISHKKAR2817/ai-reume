/**
 * AIMemoryManager.js
 * Manages tenant/user-isolated caching (keyed by prompt/scoring version)
 * and bounded conversational history windowing.
 */

import { cacheManager } from "./CacheManager.js";

export class AIMemoryManager {
  constructor(options = {}) {
    this.maxHistoryTurns = options.maxHistoryTurns || 8;
    this.scoringVersion = "ats-v2.1.0|match-v2.1.0";
    this.promptVersion = "3.0.0";
  }

  /**
   * Construct a strictly user/tenant-scoped, version-stamped cache key.
   * Ensures two users or tenants NEVER share sensitive cached AI output.
   */
  buildScopedKey(task, { userId = "anon", tenantId = "global", payload = {} }) {
    return cacheManager.generateKey(task, {
      userId,
      tenantId,
      scoringVersion: this.scoringVersion,
      promptVersion: this.promptVersion,
      payload,
    });
  }

  getCached(key) {
    return cacheManager.get(key);
  }

  setCached(key, value, ttlMs = null) {
    cacheManager.set(key, value, ttlMs);
  }

  /**
   * Sanitize and bound conversational history to protect context size and focus on recent turns.
   */
  trimHistory(history = []) {
    if (!Array.isArray(history)) return [];
    return history
      .filter((h) => h && (h.text || h.content))
      .slice(-this.maxHistoryTurns)
      .map((h) => ({
        role: h.role === "user" ? "user" : "assistant",
        text: String(h.text || h.content || "").slice(0, 800),
      }));
  }

  getStats() {
    return {
      scoringVersion: this.scoringVersion,
      promptVersion: this.promptVersion,
      cache: cacheManager.getStats(),
    };
  }
}

export const aiMemoryManager = new AIMemoryManager();
