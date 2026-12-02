/**
 * conversationStore.js
 * Persistent, user-isolated multi-turn conversation store with progressive summarization
 * and bounded context window management for Orbit AI.
 *
 * Uses auxiliary collections on `database` (`orbitConversations`, `orbitMessages`) via db helpers
 * so core `ALL_COLLECTIONS` (27) schema parity remains intact.
 */

import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { tokenManager } from "../src/ai/TokenManager.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONV_FILE = path.join(__dirname, "../data/orbit_conversations.json");

const MAX_CONVERSATIONS_PER_USER = 50;
const MAX_MESSAGES_PER_CONVERSATION = 120;
const ACTIVE_WINDOW_TURNS = 12;
const HISTORY_TOKEN_BUDGET = 3200;

let store = { conversations: {} };

function loadStore() {
  try {
    if (fs.existsSync(CONV_FILE)) {
      const raw = fs.readFileSync(CONV_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.conversations === "object") {
        store = parsed;
      }
    }
  } catch {
    store = { conversations: {} };
  }
}

function saveStore() {
  const dir = path.dirname(CONV_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const temp = `${CONV_FILE}.tmp.${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  try {
    fs.writeFileSync(temp, JSON.stringify(store, null, 2), { encoding: "utf-8", mode: 0o600 });
    fs.renameSync(temp, CONV_FILE);
  } catch {
    if (fs.existsSync(temp)) {
      try { fs.unlinkSync(temp); } catch {}
    }
  }
}

loadStore();

function generateConversationId() {
  return `conv_${crypto.randomBytes(8).toString("hex")}`;
}

function generateMessageId() {
  return `msg_${crypto.randomBytes(6).toString("hex")}`;
}

function buildConversationTitle(text = "") {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return "New Chat";
  return clean.length > 56 ? `${clean.slice(0, 56).trim()}...` : clean;
}

/**
 * Generates a deterministic compact summary of overflow older messages when conversations grow long.
 */
function summarizeOlderMessages(olderMessages = []) {
  if (!olderMessages.length) return "";
  const userTopics = olderMessages
    .filter((m) => m.role === "user")
    .map((m) => String(m.text || "").replace(/\s+/g, " ").trim().slice(0, 90))
    .filter(Boolean);
  const lastAssistant = [...olderMessages].reverse().find((m) => m.role === "assistant");
  const tailNote = lastAssistant
    ? String(lastAssistant.text || "").replace(/\s+/g, " ").trim().slice(0, 140)
    : "";

  const parts = [];
  if (userTopics.length > 0) {
    parts.push(`User previously asked about: ${userTopics.slice(-4).join(" | ")}`);
  }
  if (tailNote) {
    parts.push(`Last prior answer summary: ${tailNote}`);
  }
  return parts.join("\n").slice(0, 600);
}

export const conversationStore = {
  /**
   * Lists metadata-only conversation summaries strictly owned by userId.
   */
  listConversations(userId, portalRole = null) {
    if (!userId) return [];
    return Object.values(store.conversations)
      .filter((c) => c.userId === userId && (!portalRole || c.portalRole === portalRole))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .map((c) => ({
        id: c.id,
        title: c.title,
        portalRole: c.portalRole,
        messageCount: c.messages.length,
        lastMessagePreview: c.messages[c.messages.length - 1]?.text?.slice(0, 90) || "",
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      }));
  },

  /**
   * Creates a new isolated conversation owned by userId.
   */
  createConversation({ userId, portalRole = "candidate", title = "New Chat" }) {
    if (!userId) throw new Error("userId is required to create conversation.");
    const userConvs = this.listConversations(userId);
    if (userConvs.length >= MAX_CONVERSATIONS_PER_USER) {
      const oldest = userConvs[userConvs.length - 1];
      if (oldest) delete store.conversations[oldest.id];
    }

    const id = generateConversationId();
    const now = new Date().toISOString();
    const conv = {
      id,
      userId,
      portalRole,
      title: buildConversationTitle(title),
      summary: "",
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    store.conversations[id] = conv;
    saveStore();
    return conv;
  },

  /**
   * Gets conversation only if strictly owned by userId; returns { unauthorized: true } on cross-user access.
   */
  getConversationAuthorized(conversationId, userId) {
    if (!conversationId || !userId) return { conversation: null, notFound: true, unauthorized: false };
    const conv = store.conversations[conversationId];
    if (!conv) return { conversation: null, notFound: true, unauthorized: false };
    if (conv.userId !== userId) {
      return { conversation: null, notFound: false, unauthorized: true };
    }
    return { conversation: conv, notFound: false, unauthorized: false };
  },

  /**
   * Appends user or assistant turn cleanly, maintains title & summary compression.
   */
  appendMessage(conversationId, userId, { role, text, meta = {} }) {
    const { conversation, unauthorized, notFound } = this.getConversationAuthorized(conversationId, userId);
    if (unauthorized) return { unauthorized: true };
    if (notFound || !conversation) return { notFound: true };

    const msg = {
      id: generateMessageId(),
      role: role === "assistant" ? "assistant" : "user",
      text: String(text || ""),
      timestamp: new Date().toISOString(),
      meta,
    };

    if (conversation.messages.length === 0 && msg.role === "user") {
      conversation.title = buildConversationTitle(msg.text);
    }

    conversation.messages.push(msg);

    if (conversation.messages.length > MAX_MESSAGES_PER_CONVERSATION) {
      const overflow = conversation.messages.splice(0, conversation.messages.length - MAX_MESSAGES_PER_CONVERSATION);
      conversation.summary = summarizeOlderMessages(overflow);
    } else if (conversation.messages.length > ACTIVE_WINDOW_TURNS) {
      const older = conversation.messages.slice(0, conversation.messages.length - ACTIVE_WINDOW_TURNS);
      conversation.summary = summarizeOlderMessages(older);
    }

    conversation.updatedAt = msg.timestamp;
    saveStore();
    return { message: msg, conversation };
  },

  /**
   * Selects relevant bounded window from conversation history + client inline history fallback,
   * respecting token budget cleanly.
   */
  getWindowForModel(conversationId, userId, clientHistory = []) {
    let sourceHistory = [];
    let summary = "";

    if (conversationId) {
      const { conversation, unauthorized } = this.getConversationAuthorized(conversationId, userId);
      if (unauthorized) {
        return { unauthorized: true, history: [], summary: "" };
      }
      if (conversation) {
        summary = conversation.summary || "";
        sourceHistory = conversation.messages.map((m) => ({ role: m.role, text: m.text }));
      }
    }

    if (sourceHistory.length === 0 && Array.isArray(clientHistory) && clientHistory.length > 0) {
      sourceHistory = clientHistory
        .filter((h) => h && (h.text || h.content))
        .map((h) => ({
          role: h.role === "assistant" || h.role === "model" ? "assistant" : "user",
          text: String(h.text || h.content || "").trim(),
        }));
    }

    // Fit recent turns cleanly within token budget
    const recent = sourceHistory.slice(-ACTIVE_WINDOW_TURNS);
    const bounded = [];
    let runningTokens = 0;

    for (let i = recent.length - 1; i >= 0; i--) {
      const turn = recent[i];
      const snippet = turn.text.slice(0, 2000);
      const t = tokenManager.estimateTokens(snippet);
      if (runningTokens + t > HISTORY_TOKEN_BUDGET && bounded.length >= 2) break;
      bounded.unshift({ role: turn.role, text: snippet });
      runningTokens += t;
    }

    return { unauthorized: false, history: bounded, summary };
  },

  clearConversation(conversationId, userId) {
    const { conversation, unauthorized, notFound } = this.getConversationAuthorized(conversationId, userId);
    if (unauthorized) return { unauthorized: true };
    if (notFound || !conversation) return { notFound: true };
    conversation.messages = [];
    conversation.summary = "";
    conversation.updatedAt = new Date().toISOString();
    saveStore();
    return { cleared: true };
  },

  deleteConversation(conversationId, userId) {
    const { unauthorized, notFound } = this.getConversationAuthorized(conversationId, userId);
    if (unauthorized) return { unauthorized: true };
    if (notFound) return { notFound: true };
    delete store.conversations[conversationId];
    saveStore();
    return { deleted: true };
  },
};
