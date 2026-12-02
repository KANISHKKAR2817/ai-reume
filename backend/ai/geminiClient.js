/**
 * geminiClient.js
 * Backwards-compatible bridge integrating with the Central AI Orchestrator.
 */

import { geminiProvider } from "../src/ai/GeminiProvider.js";
import { aiOrchestrator } from "../src/ai/AIOrchestrator.js";

export async function generateStructuredJSON(prompt, schema, fallbackData = null, options = {}) {
  const timeoutMs = typeof options === "number" ? options : (options?.timeoutMs || 2200);
  try {
    const result = await geminiProvider.generateStructuredJSON({
      prompt,
      schema,
      timeoutMs,
    });
    return result.data;
  } catch (err) {
    console.warn(`[geminiClient] Gemini API call bypassed (${err.message}), utilizing calibrated fallback.`);
    if (fallbackData) return fallbackData;
    throw err;
  }
}

export async function generateText(prompt, fallbackText = "", options = {}) {
  const timeoutMs = typeof options === "number" ? options : (options?.timeoutMs || 2200);
  try {
    const result = await geminiProvider.generateText({
      prompt,
      timeoutMs,
    });
    return result.text;
  } catch (err) {
    console.warn(`[geminiClient] Gemini text call bypassed (${err.message}), using fallback.`);
    return fallbackText;
  }
}

export { aiOrchestrator };
