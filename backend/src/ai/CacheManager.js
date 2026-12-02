/**
 * CacheManager.js
 * In-memory deterministic hashing cache for AI responses with TTL and eviction.
 */

import crypto from "crypto";

export class CacheManager {
  constructor(options = {}) {
    this.maxEntries = options.maxEntries || 500;
    this.defaultTTLMs = options.defaultTTLMs || 60 * 60 * 1000; // 1 hour default
    this.cache = new Map();
    this.stats = {
      hits: 0,
      misses: 0,
      evictions: 0,
    };
  }

  /**
   * Generates a deterministic SHA-256 hash key from task name and input payload.
   */
  generateKey(task, payload) {
    const serialized = typeof payload === "string" ? payload : JSON.stringify(payload, Object.keys(payload || {}).sort());
    const hash = crypto.createHash("sha256").update(`${task}:${serialized.trim()}`).digest("hex");
    return `${task}:${hash.substring(0, 32)}`;
  }

  /**
   * Get cached item if valid and not expired.
   */
  get(key) {
    if (!this.cache.has(key)) {
      this.stats.misses++;
      return null;
    }

    const entry = this.cache.get(key);
    const now = Date.now();

    if (entry.expiresAt <= now) {
      this.cache.delete(key);
      this.stats.misses++;
      return null;
    }

    // Refresh position for LRU
    this.cache.delete(key);
    entry.lastAccessed = now;
    this.cache.set(key, entry);

    this.stats.hits++;
    return entry.value;
  }

  /**
   * Set cached item with TTL.
   */
  set(key, value, ttlMs = null) {
    if (this.cache.size >= this.maxEntries) {
      // Evict oldest entry
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
        this.stats.evictions++;
      }
    }

    const now = Date.now();
    const expiresAt = now + (ttlMs || this.defaultTTLMs);

    this.cache.set(key, {
      value,
      createdAt: now,
      lastAccessed: now,
      expiresAt,
    });
  }

  has(key) {
    return this.get(key) !== null;
  }

  clear() {
    this.cache.clear();
    this.stats = { hits: 0, misses: 0, evictions: 0 };
  }

  getStats() {
    const total = this.stats.hits + this.stats.misses;
    const hitRate = total > 0 ? Number(((this.stats.hits / total) * 100).toFixed(1)) : 0;
    return {
      size: this.cache.size,
      maxEntries: this.maxEntries,
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRate: `${hitRate}%`,
      evictions: this.stats.evictions,
    };
  }
}

export const cacheManager = new CacheManager();
