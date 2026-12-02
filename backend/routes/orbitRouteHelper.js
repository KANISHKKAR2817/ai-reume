/**
 * Shared Orbit AI Conversational Route Handlers (Chat, SSE Streaming, & User-Isolated Conversations)
 * Used cleanly by both Candidate Portal and Hirer Portal with portal-specific security checks.
 */

import { aiOrchestrator } from "../src/ai/index.js";
import { conversationStore } from "../services/conversationStore.js";
import { sendSafeError, validateSafeIdParam } from "../middleware/validationMiddleware.js";
import { db } from "../services/db.js";

export function mountOrbitRoutes(router, { portalRole, preChatCheck = null }) {
  // 1. Standard JSON Chat Turn
  router.post(["/orbit-ai/chat", "/assistant/chat"], async (req, res) => {
    if (preChatCheck && !preChatCheck(req, res)) return;
    try {
      const { message, conversationId = null, history = [], model = "orbit-auto" } = req.body || {};
      const freshUser = db.findUserById(req.user.id) || req.user;

      const result = await aiOrchestrator.orbit.handleChatTurn({
        query: message,
        user: freshUser,
        portalRole,
        conversationId,
        history: Array.isArray(history) ? history : [],
        model,
        stream: false,
      });

      if (result.status !== 200) {
        return res.status(result.status).json({ error: result.error });
      }
      return res.json(result.payload);
    } catch (err) {
      return sendSafeError(req, res, 500, "Orbit AI assistant is temporarily unavailable.", err);
    }
  });

  // 2. Real-Time SSE Streaming Chat Turn
  router.post(["/orbit-ai/chat/stream", "/assistant/chat/stream"], async (req, res) => {
    if (preChatCheck && !preChatCheck(req, res)) return;
    const abortController = new AbortController();
    req.on("close", () => {
      if (!res.writableEnded) abortController.abort();
    });

    try {
      const { message, conversationId = null, history = [], model = "orbit-auto" } = req.body || {};
      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Message cannot be empty. Please type a question or message." });
      }

      if (conversationId) {
        const check = conversationStore.getConversationAuthorized(conversationId, req.user.id);
        if (check.unauthorized) {
          return res.status(403).json({ error: "Forbidden: You cannot access another user's conversation." });
        }
        if (check.notFound) {
          return res.status(404).json({ error: "Conversation not found." });
        }
      }

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");
      if (typeof res.flushHeaders === "function") res.flushHeaders();

      const freshUser = db.findUserById(req.user.id) || req.user;
      const sendEvent = (event, payload) => {
        if (res.writableEnded) return;
        res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
      };

      const result = await aiOrchestrator.orbit.handleChatTurn({
        query: message,
        user: freshUser,
        portalRole,
        conversationId,
        history: Array.isArray(history) ? history : [],
        model,
        stream: true,
        signal: abortController.signal,
        onToken: (delta, accumulated) => {
          sendEvent("delta", { delta, accumulated });
        },
      });

      if (result.status !== 200) {
        sendEvent("error", { status: result.status, error: result.error });
        return res.end();
      }

      sendEvent("done", result.payload);
      return res.end();
    } catch (err) {
      if (!res.headersSent) {
        return sendSafeError(req, res, 500, "Orbit AI stream interrupted.", err);
      }
      res.write(`event: error\ndata: ${JSON.stringify({ error: "Stream interrupted. You can retry safely." })}\n\n`);
      return res.end();
    }
  });

  // 3. Conversation Persistence Management (Strictly User-Isolated)
  router.get("/orbit-ai/conversations", (req, res) => {
    const conversations = conversationStore.listConversations(req.user.id, portalRole);
    return res.json({ conversations });
  });

  router.post("/orbit-ai/conversations", (req, res) => {
    const { title = "New Chat" } = req.body || {};
    const conv = conversationStore.createConversation({
      userId: req.user.id,
      portalRole,
      title,
    });
    return res.status(201).json({ conversation: conv });
  });

  router.get("/orbit-ai/conversations/:id", validateSafeIdParam("id"), (req, res) => {
    const check = conversationStore.getConversationAuthorized(req.params.id, req.user.id);
    if (check.unauthorized) {
      return res.status(403).json({ error: "Forbidden: Cannot inspect another user's conversation." });
    }
    if (check.notFound || !check.conversation) {
      return res.status(404).json({ error: "Conversation not found." });
    }
    return res.json({ conversation: check.conversation });
  });

  router.post("/orbit-ai/conversations/:id/clear", validateSafeIdParam("id"), (req, res) => {
    const out = conversationStore.clearConversation(req.params.id, req.user.id);
    if (out.unauthorized) return res.status(403).json({ error: "Forbidden: Cannot clear another user's conversation." });
    if (out.notFound) return res.status(404).json({ error: "Conversation not found." });
    return res.json({ cleared: true });
  });

  router.delete("/orbit-ai/conversations/:id", validateSafeIdParam("id"), (req, res) => {
    const out = conversationStore.deleteConversation(req.params.id, req.user.id);
    if (out.unauthorized) return res.status(403).json({ error: "Forbidden: Cannot delete another user's conversation." });
    if (out.notFound) return res.status(404).json({ error: "Conversation not found." });
    return res.json({ deleted: true });
  });
}
