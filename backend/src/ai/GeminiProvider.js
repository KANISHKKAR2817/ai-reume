/**
 * GeminiProvider.js
 * Centralized Google Generative AI client supporting:
 * - Native multi-turn chat (`generateChat` & `streamChat` via systemInstruction + contents)
 * - Structured JSON generation for analytical workflows
 * - Verified live Gemini models with resilient fallback chains
 * - Request timeout, controlled retries, error classification, and usageMetadata accounting
 */

import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { aiErrorHandler } from "./AIErrorHandler.js";
import { tokenManager } from "./TokenManager.js";
import { retryManager } from "./RetryManager.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../../.env") });

export const ACTIVE_GEMINI_CHAT_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3-flash-preview",
  "gemini-3.1-flash-lite",
  "gemini-3.7-flash",
];

/**
 * Formats flat {role, text} history into strict alternating Gemini `contents` turns.
 */
export function buildGeminiContents(history = [], currentMessage = "") {
  const rawTurns = [
    ...(Array.isArray(history) ? history : []).map((h) => ({
      role: h?.role === "assistant" || h?.role === "model" ? "model" : "user",
      text: String(h?.text || h?.content || "").trim(),
    })),
    { role: "user", text: String(currentMessage || "").trim() },
  ].filter((t) => t.text.length > 0);

  // Merge adjacent identical roles so Gemini's alternating turn invariant never fails
  const contents = [];
  for (const turn of rawTurns) {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts[0].text += `\n\n${turn.text}`;
    } else {
      contents.push({
        role: turn.role,
        parts: [{ text: turn.text }],
      });
    }
  }

  // Gemini requires the conversation to begin with a 'user' turn
  while (contents.length > 0 && contents[0].role !== "user") {
    contents.shift();
  }

  return contents;
}

export class GeminiProvider {
  constructor(options = {}) {
    this.apiKey = options.apiKey || process.env.GEMINI_API_KEY || "";
    this.currentKey = this.apiKey;
    this.genAI = this.apiKey ? new GoogleGenerativeAI(this.apiKey) : null;
    this.defaultTimeoutMs = options.defaultTimeoutMs || 15000;
    this.inflightRequests = new Map();
  }

  getApiKey() {
    return process.env.GEMINI_API_KEY || this.apiKey || "";
  }

  isConfigured() {
    const key = this.getApiKey();
    return Boolean(key && key.trim().length > 0 && !key.includes("your_gemini_api_key"));
  }

  getGenAI() {
    const key = this.getApiKey();
    if (!key) return null;
    if (!this.genAI || this.currentKey !== key) {
      this.currentKey = key;
      this.apiKey = key;
      this.genAI = new GoogleGenerativeAI(key);
    }
    return this.genAI;
  }

  resolveModelChain(requestedModels = ACTIVE_GEMINI_CHAT_MODELS, preferredModel = null) {
    const list = [];
    const envModel = process.env.GEMINI_MODEL?.trim();
    const pushUnique = (m) => {
      if (m && !list.includes(m)) list.push(m);
    };
    if (preferredModel) pushUnique(preferredModel);
    if (envModel) pushUnique(envModel);
    for (const m of requestedModels) pushUnique(m);
    for (const m of ACTIVE_GEMINI_CHAT_MODELS) pushUnique(m);
    return list;
  }

  async withTimeout(promise, timeoutMs = this.defaultTimeoutMs, signal = null) {
    let timeoutId;
    const races = [promise];

    races.push(
      new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error(`AI service request timed out after ${timeoutMs}ms`));
        }, timeoutMs);
      })
    );

    if (signal) {
      if (signal.aborted) {
        clearTimeout(timeoutId);
        throw new Error("Generation aborted by user");
      }
      races.push(
        new Promise((_, reject) => {
          signal.addEventListener("abort", () => reject(new Error("Generation aborted by user")), { once: true });
        })
      );
    }

    try {
      return await Promise.race(races);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  parseSafeJSON(rawText = "") {
    if (typeof rawText !== "string") return rawText;
    const cleaned = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      const startObj = cleaned.indexOf("{");
      const endObj = cleaned.lastIndexOf("}");
      if (startObj !== -1 && endObj > startObj) {
        return JSON.parse(cleaned.slice(startObj, endObj + 1));
      }
      throw new Error("Invalid JSON returned by Gemini model");
    }
  }

  buildDedupKey(kind, prompt, models) {
    return crypto
      .createHash("sha256")
      .update(`${kind}:${models.join(",")}:${prompt}`)
      .digest("hex");
  }

  extractUsage(responseObj) {
    const usage = responseObj?.usageMetadata || null;
    if (!usage) return null;
    return {
      promptTokens: usage.promptTokenCount ?? null,
      completionTokens: usage.candidatesTokenCount ?? null,
      totalTokens: usage.totalTokenCount ?? null,
    };
  }

  assertNonBlockedText(responseObj) {
    const blockReason = responseObj?.promptFeedback?.blockReason;
    if (blockReason) {
      throw new Error(`Response blocked by Gemini safety filter (${blockReason})`);
    }
    const text = typeof responseObj?.text === "function" ? responseObj.text() : "";
    if (!text || !text.trim()) {
      const finishReason = responseObj?.candidates?.[0]?.finishReason;
      if (finishReason && !["STOP", "MAX_TOKENS"].includes(finishReason)) {
        throw new Error(`Response blocked or incomplete (${finishReason})`);
      }
      throw new Error("Empty model response returned");
    }
    return text;
  }

  /**
   * Native Multi-Turn Conversational Chat via systemInstruction + structured contents array.
   */
  async generateChat({
    systemInstruction = "",
    history = [],
    message = "",
    candidateModels = ACTIVE_GEMINI_CHAT_MODELS,
    preferredModel = null,
    temperature = 0.65,
    maxOutputTokens = 2048,
    timeoutMs = this.defaultTimeoutMs,
    signal = null,
  }) {
    if (!this.isConfigured()) {
      throw new Error("[GeminiProvider] API key unconfigured");
    }
    if (!aiErrorHandler.canExecute()) {
      throw new Error("[GeminiProvider] Circuit breaker is currently OPEN");
    }

    const contents = buildGeminiContents(history, message);
    if (contents.length === 0) {
      throw new Error("[GeminiProvider] Invalid empty message");
    }

    const totalTextEstimate = `${systemInstruction}\n${contents.map((c) => c.parts[0].text).join("\n")}`;
    const budgetCheck = tokenManager.canProceed(tokenManager.estimateTokens(totalTextEstimate));
    if (!budgetCheck.allowed) {
      throw new Error(`[GeminiProvider] Token budget exceeded: ${budgetCheck.reason}`);
    }

    const models = this.resolveModelChain(candidateModels, preferredModel);
    const genAI = this.getGenAI();
    let lastError = null;
    let totalRetries = 0;

    for (const modelName of models) {
      if (signal?.aborted) throw new Error("Generation aborted by user");
      try {
        const result = await retryManager.executeWithRetry(async (attempt) => {
          if (attempt > 0) totalRetries++;
          const model = genAI.getGenerativeModel({
            model: modelName,
            ...(systemInstruction ? { systemInstruction } : {}),
            generationConfig: {
              temperature,
              maxOutputTokens,
            },
          });

          const startTime = Date.now();
          const response = await this.withTimeout(model.generateContent({ contents }), timeoutMs, signal);
          const duration = Date.now() - startTime;
          const text = this.assertNonBlockedText(response.response);

          aiErrorHandler.recordSuccess();
          return {
            text: text.trim(),
            modelUsed: modelName,
            duration,
            retries: totalRetries,
            usageMetadata: this.extractUsage(response.response),
          };
        }, `ChatModel ${modelName}`, 1);

        return result;
      } catch (err) {
        lastError = err;
        const cat = aiErrorHandler.classifyError(err).category;
        console.warn(`[GeminiProvider] Chat model ${modelName} failed (${cat}: ${err.message}).`);
        if (cat === "AUTHENTICATION_FAILED" || cat === "ABORTED") break;
      }
    }

    aiErrorHandler.recordFailure(lastError);
    throw lastError || new Error("[GeminiProvider] Unable to complete chat request");
  }

  /**
   * Streaming Multi-Turn Conversational Chat yielding real-time text deltas via onChunk().
   */
  async streamChat({
    systemInstruction = "",
    history = [],
    message = "",
    candidateModels = ACTIVE_GEMINI_CHAT_MODELS,
    preferredModel = null,
    temperature = 0.65,
    maxOutputTokens = 2048,
    timeoutMs = 20000,
    signal = null,
    onChunk = null,
  }) {
    if (!this.isConfigured()) {
      throw new Error("[GeminiProvider] API key unconfigured");
    }
    if (!aiErrorHandler.canExecute()) {
      throw new Error("[GeminiProvider] Circuit breaker is currently OPEN");
    }

    const contents = buildGeminiContents(history, message);
    if (contents.length === 0) {
      throw new Error("[GeminiProvider] Invalid empty message");
    }

    const models = this.resolveModelChain(candidateModels, preferredModel);
    const genAI = this.getGenAI();
    let lastError = null;

    for (const modelName of models) {
      if (signal?.aborted) throw new Error("Generation aborted by user");
      let emittedForModel = false;
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          ...(systemInstruction ? { systemInstruction } : {}),
          generationConfig: {
            temperature,
            maxOutputTokens,
          },
        });

        const startTime = Date.now();
        const streamResult = await this.withTimeout(
          model.generateContentStream({ contents }),
          timeoutMs,
          signal
        );

        let fullText = "";
        for await (const chunk of streamResult.stream) {
          if (signal?.aborted) throw new Error("Generation aborted by user");
          const delta = typeof chunk?.text === "function" ? chunk.text() : "";
          if (delta) {
            fullText += delta;
            emittedForModel = true;
            if (onChunk) onChunk(delta, fullText);
          }
        }

        const aggregated = await streamResult.response;
        const duration = Date.now() - startTime;
        const finalText = (fullText || aggregated?.text?.() || "").trim();
        if (!finalText) {
          throw new Error("Empty model response returned");
        }

        aiErrorHandler.recordSuccess();
        return {
          text: finalText,
          modelUsed: modelName,
          duration,
          retries: 0,
          usageMetadata: this.extractUsage(aggregated),
        };
      } catch (err) {
        lastError = err;
        const cat = aiErrorHandler.classifyError(err).category;
        console.warn(`[GeminiProvider] Stream model ${modelName} failed (${cat}: ${err.message}).`);
        // Never switch mid-stream if partial text already sent to user, or on auth/abort
        if (emittedForModel || cat === "AUTHENTICATION_FAILED" || cat === "ABORTED") break;
      }
    }

    aiErrorHandler.recordFailure(lastError);
    throw lastError || new Error("[GeminiProvider] Unable to stream chat response");
  }

  /**
   * Generates structured JSON adhering to optional responseSchema with multi-model fallback.
   */
  async generateStructuredJSON({
    prompt,
    schema = null,
    candidateModels = ACTIVE_GEMINI_CHAT_MODELS,
    temperature = 0.2,
    maxOutputTokens = 2400,
    timeoutMs = this.defaultTimeoutMs,
  }) {
    if (!this.isConfigured()) {
      throw new Error("[GeminiProvider] API key unconfigured");
    }

    if (!aiErrorHandler.canExecute()) {
      throw new Error("[GeminiProvider] Circuit breaker is currently OPEN");
    }

    const inputTokensEstimate = tokenManager.estimateTokens(prompt);
    const budgetCheck = tokenManager.canProceed(inputTokensEstimate);
    if (!budgetCheck.allowed) {
      throw new Error(`[GeminiProvider] Token budget check failed: ${budgetCheck.reason}`);
    }

    const models = this.resolveModelChain(candidateModels);
    const dedupKey = this.buildDedupKey("json", prompt, models);
    if (this.inflightRequests.has(dedupKey)) {
      return await this.inflightRequests.get(dedupKey);
    }

    const execPromise = (async () => {
      const genAI = this.getGenAI();
      let lastError = null;
      let totalRetries = 0;

      for (const modelName of models) {
        try {
          const result = await retryManager.executeWithRetry(async (attempt) => {
            if (attempt > 0) totalRetries++;
            const model = genAI.getGenerativeModel({
              model: modelName,
              generationConfig: {
                responseMimeType: "application/json",
                ...(schema ? { responseSchema: schema } : {}),
                temperature,
                maxOutputTokens,
              },
            });

            const startTime = Date.now();
            const response = await this.withTimeout(model.generateContent(prompt), timeoutMs);
            const duration = Date.now() - startTime;

            const text = this.assertNonBlockedText(response.response);
            const parsed = this.parseSafeJSON(text);

            aiErrorHandler.recordSuccess();
            return {
              data: parsed,
              modelUsed: modelName,
              duration,
              rawText: text,
              retries: totalRetries,
              usageMetadata: this.extractUsage(response.response),
            };
          }, `Model ${modelName}`, 1);

          return result;
        } catch (err) {
          lastError = err;
          console.warn(`[GeminiProvider] Model ${modelName} failed (${err.message}). Trying fallback model...`);
          if (aiErrorHandler.classifyError(err).category === "AUTHENTICATION_FAILED") {
            break;
          }
        }
      }

      aiErrorHandler.recordFailure(lastError);
      throw lastError || new Error("[GeminiProvider] All Gemini models failed");
    })();

    this.inflightRequests.set(dedupKey, execPromise);
    try {
      return await execPromise;
    } finally {
      this.inflightRequests.delete(dedupKey);
    }
  }

  /**
   * Generates unstructured or markdown text with retry protection and multi-model fallback.
   */
  async generateText({
    prompt,
    candidateModels = ACTIVE_GEMINI_CHAT_MODELS,
    temperature = 0.35,
    maxOutputTokens = 2048,
    timeoutMs = this.defaultTimeoutMs,
  }) {
    if (!this.isConfigured()) {
      throw new Error("[GeminiProvider] API key unconfigured");
    }

    if (!aiErrorHandler.canExecute()) {
      throw new Error("[GeminiProvider] Circuit breaker is currently OPEN");
    }

    const models = this.resolveModelChain(candidateModels);
    const genAI = this.getGenAI();
    let lastError = null;
    let totalRetries = 0;

    for (const modelName of models) {
      try {
        const result = await retryManager.executeWithRetry(async (attempt) => {
          if (attempt > 0) totalRetries++;
          const model = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: {
              temperature,
              maxOutputTokens,
            },
          });

          const startTime = Date.now();
          const response = await this.withTimeout(model.generateContent(prompt), timeoutMs);
          const duration = Date.now() - startTime;
          const text = this.assertNonBlockedText(response.response);

          aiErrorHandler.recordSuccess();
          return {
            text,
            modelUsed: modelName,
            duration,
            retries: totalRetries,
            usageMetadata: this.extractUsage(response.response),
          };
        }, `TextModel ${modelName}`, 1);

        return result;
      } catch (err) {
        lastError = err;
        console.warn(`[GeminiProvider] Text model ${modelName} failed (${err.message}). Trying next fallback...`);
        if (aiErrorHandler.classifyError(err).category === "AUTHENTICATION_FAILED") {
          break;
        }
      }
    }

    aiErrorHandler.recordFailure(lastError || new Error("All text models failed"));
    throw lastError || new Error("[GeminiProvider] Unable to generate text");
  }
}

export const geminiProvider = new GeminiProvider();
