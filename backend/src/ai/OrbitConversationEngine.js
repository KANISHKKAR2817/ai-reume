/**
 * OrbitConversationEngine.js
 * ChatGPT-class Multi-Turn Conversational Intelligence Engine for Orbit AI.
 * Handles:
 * - Mode A (General Conversation: greetings, casual, coding, technical, writing, education, follow-ups)
 * - Mode B (RESUMEIQ Intelligence backed by RBAC-verified tools)
 * - Native Gemini systemInstruction + multi-turn contents + SSE streaming
 * - Persistent user-isolated conversations + progressive context window compression
 * - Deterministic response quality checks & graceful error fallbacks
 */

import { intentClassifier, INTENTS } from "./IntentClassifier.js";
import { buildOrbitSystemInstruction, ORBIT_PROMPT_VERSION } from "./OrbitSystemPrompt.js";
import { orbitToolRegistry } from "./OrbitToolRegistry.js";
import { conversationStore } from "../../services/conversationStore.js";

const FRONTEND_MODEL_ALIAS_MAP = {
  "orbit-auto": null,
  "gemini-3.5-flash-lite": "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest": "gemini-flash-lite-latest",
  "gemini-3-flash-preview": "gemini-3-flash-preview",
  "gemini-3.1-flash-lite": "gemini-3.1-flash-lite",
  "gemini-3.7-flash": "gemini-3.7-flash",
  // Legacy UI IDs mapped cleanly to active working Gemini models
  "gemini-3.5-flash": "gemini-3.5-flash-lite",
  "gemini-3.8-flash": "gemini-3-flash-preview",
  "orbit-neural-pro": "gemini-3.5-flash-lite",
};

const MAX_MESSAGE_CHARS = 12_000;

export class OrbitConversationEngine {
  constructor({ orchestrator, gemini, router, errorHandler, tokenManager, usageTracker, prompts }) {
    this.orchestrator = orchestrator;
    this.gemini = gemini;
    this.router = router;
    this.errorHandler = errorHandler;
    this.tokenManager = tokenManager;
    this.usageTracker = usageTracker;
    this.prompts = prompts;
  }

  /**
   * Produces natural, varied fast-path conversational replies for pure greetings / thanks / goodbyes
   * without wasting API calls or forcing RESUMEIQ profile lectures.
   */
  buildFastPathReply(fastPath, { user, portalRole, query }) {
    const firstName = user?.fullName ? user.fullName.split(" ")[0] : null;
    const lower = (query || "").toLowerCase();

    if (fastPath === "greeting") {
      if (/good\s*morning/i.test(lower)) {
        return firstName
          ? `Good morning, ${firstName}! I'm Orbit AI. What would you like to work on today?`
          : "Good morning! I'm Orbit AI. How can I help you today?";
      }
      if (/good\s*afternoon/i.test(lower)) {
        return firstName
          ? `Good afternoon, ${firstName}! How can I help you today?`
          : "Good afternoon! I'm Orbit AI. What can I help you with?";
      }
      if (/good\s*evening/i.test(lower)) {
        return firstName
          ? `Good evening, ${firstName}! What are we working on today?`
          : "Good evening! I'm Orbit AI. How can I assist you?";
      }
      if (/vanakkam/i.test(lower)) {
        return `Vanakkam${firstName ? `, ${firstName}` : ""}! I'm Orbit AI. Epdi irukinga? How can I help you today?`;
      }
      return firstName
        ? `Hello ${firstName}! I'm Orbit AI, your intelligent assistant. How can I help you today?`
        : "Hello! I'm Orbit AI, your intelligent assistant. How can I help you today?";
    }

    if (fastPath === "how_are_you") {
      return /epdi|eppadi/i.test(lower)
        ? "Nalla irukken, thank you! Neenga epdi irukinga? What would you like to work on today?"
        : "I'm doing well, thank you for asking! What would you like to explore or work on today?";
    }

    if (fastPath === "identity") {
      return "I'm **Orbit AI**, the conversational intelligence assistant built into RESUMEIQ. I can chat naturally about general topics, programming, writing, or learning — and whenever you want, I can also analyze resumes, optimize ATS scores, match jobs, prepare interviews, or assist with hiring workflows.";
    }

    if (fastPath === "capabilities") {
      return portalRole === "hirer"
        ? "I can help with general questions, coding, writing, summarization, and explanations — as well as RESUMEIQ hiring intelligence like ranking authorized applicants, diagnosing pipeline bottlenecks, drafting job descriptions, and preparing structured interview kits. What would you like to start with?"
        : "I can help with everyday questions, programming, debugging, writing, learning concepts, and explanations — as well as RESUMEIQ career tools like analyzing your resume, improving your ATS score, finding matching jobs, planning skill gaps, and practicing interviews. What are you working on?";
    }

    if (fastPath === "thanks") {
      return "You're welcome! Let me know anytime if there's something else I can help with.";
    }

    if (fastPath === "goodbye") {
      return "Goodbye! Best of luck with everything today — come back whenever you need a hand.";
    }

    return "Hello! How can I help you today?";
  }

  /**
   * Builds a helpful deterministic response ONLY if upstream Gemini is unavailable or errors out.
   * Never dumps unrelated RESUMEIQ profile dumps for general questions.
   */
  buildDegradedFallback({ intentResult, cleanQuery, toolBundle, portalRole, errorInfo }) {
    const notice = errorInfo?.message
      ? `\n\n> *Note: Live AI generation is temporarily unavailable (${errorInfo.message}). Please retry momentarily.*`
      : "";

    if (intentResult.mode === "MODE_B_RESUMEIQ" && toolBundle?.data) {
      const d = toolBundle.data;
      if (d.get_resume_analysis && d.get_resume_analysis.hasResume === false) {
        return `You haven't uploaded a resume yet, so I don't have resume text on file to audit.\n\nGo to **AI Resume Analyzer** to upload a PDF/DOCX/TXT resume (or paste resume bullets directly here) and I will run a full ATS & wording diagnostic.${notice}`;
      }
      if (d.get_resume_analysis && d.get_resume_analysis.hasResume) {
        const a = d.get_resume_analysis;
        return `### Resume ATS Summary (${a.overallATSScore}/100)\n\n- **File**: ${a.fileName || "Active Resume"}\n- **Matched Keywords**: ${(a.matchedKeywords || []).slice(0, 8).join(", ") || "None matched"}\n- **Demonstrated Skills**: ${(a.demonstratedSkills || []).slice(0, 8).join(", ") || "See resume bullets"}\n- **Missing Elements**: ${(a.missingElements || []).join(", ") || "All core sections detected"}${notice}`;
      }
      if (d.find_matching_jobs?.topMatches) {
        const lines = d.find_matching_jobs.topMatches
          .map((m, idx) => `${idx + 1}. **${m.title}** at **${m.company}** — **${m.matchScore}%** (*${m.matchRating}*)\n   - Missing gaps: ${m.missingSkills.join(", ") || "Strong skill alignment"}`)
          .join("\n");
        return `### Top Job Matches\n\n${lines || "No open published roles found yet."}${notice}`;
      }
      if (d.summarize_authorized_applicants) {
        const sa = d.summarize_authorized_applicants;
        const lines = (sa.topApplicants || [])
          .map((a, idx) => `${idx + 1}. **${a.name}** — ${a.appliedRole} (${a.status}${a.matchScore !== null ? `, Match ${a.matchScore}%` : ""})`)
          .join("\n");
        return `### Authorized Applicants — ${sa.companyName}\n\nFound **${sa.totalAuthorizedApplicants}** application(s) in your organization:\n\n${lines || "No applications submitted yet."}${notice}`;
      }
    }

    return `I'm currently unable to reach the live Gemini model to answer **"${cleanQuery.slice(0, 80)}"** (${errorInfo?.message || "service unavailable"}). Your message is preserved — please click **Retry** or try again in a moment.`;
  }

  /**
   * Deterministic quality & safety validation on outgoing assistant response text.
   */
  sanitizeAndValidateAnswer(rawText = "") {
    let text = String(rawText || "").trim();
    // Strip accidental JSON wrapper if a model responds with {"answer": "..."}
    if (text.startsWith("{") && text.endsWith("}")) {
      try {
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed.answer === "string") {
          text = parsed.answer.trim();
        }
      } catch {
        // Not valid JSON, keep natural prose
      }
    }
    // Replace raw LaTeX arrow artifacts with Unicode → cleanly
    text = text.replace(/\$\\rightarrow\$/g, "→").replace(/\\rightarrow/g, "→");
    // Strip accidental Gemini API key echoes if ever injected
    text = text.replace(/AIza[0-9A-Za-z\-_]{20,}/g, "[REDACTED]");
    return text.trim();
  }

  suggestQuickFollowUps(intentResult, portalRole) {
    if (intentResult.fastPath === "greeting" || intentResult.fastPath === "capabilities") {
      return portalRole === "hirer"
        ? ["Summarize applicants for our open roles", "Explain Kubernetes vs Docker simply", "Draft a senior engineering job post"]
        : ["Analyze my resume", "Find jobs suitable for me", "Explain Python lists vs NumPy arrays"];
    }
    if (intentResult.mode === "MODE_B_RESUMEIQ") {
      return portalRole === "hirer"
        ? ["Compare top 2 candidates", "Diagnose pipeline bottlenecks", "Prepare interview questions"]
        : ["How can I improve my ATS score?", "Find jobs suitable for me", "Prepare me for an interview"];
    }
    return ["Make it simpler", "Give a practical example", "Go deeper into edge cases"];
  }

  /**
   * Unified entry point handling conversation loading, intent detection, tool invocation,
   * live Gemini chat (optionally streamed), persistence, and error handling.
   */
  async handleChatTurn({
    query = "",
    user,
    portalRole = "candidate",
    conversationId = null,
    history = [],
    model = "orbit-auto",
    stream = false,
    onToken = null,
    signal = null,
  }) {
    const startTime = Date.now();
    const rawQuery = typeof query === "string" ? query.trim() : "";

    if (!rawQuery) {
      return { status: 400, error: "Message cannot be empty. Please type a question or message." };
    }

    const boundedQuery = rawQuery.slice(0, MAX_MESSAGE_CHARS);
    const cleanQuery = this.prompts.sanitizeInput(boundedQuery);
    if (!cleanQuery) {
      return { status: 400, error: "Message contains no valid content after sanitization." };
    }

    // 1. Ensure/validate user-isolated conversation thread
    let activeConversationId = conversationId || null;
    if (activeConversationId) {
      const check = conversationStore.getConversationAuthorized(activeConversationId, user?.id);
      if (check.unauthorized) {
        return { status: 403, error: "Forbidden: You cannot access another user's conversation." };
      }
      if (check.notFound) {
        return { status: 404, error: "Conversation not found." };
      }
    } else if (user?.id) {
      const created = conversationStore.createConversation({
        userId: user.id,
        portalRole,
        title: cleanQuery,
      });
      activeConversationId = created.id;
    }

    // 2. Retrieve bounded window + prior summary cleanly
    const memoryWindow = conversationStore.getWindowForModel(activeConversationId, user?.id, history);
    if (memoryWindow.unauthorized) {
      return { status: 403, error: "Forbidden: Conversation access denied." };
    }

    // 3. Zero-cost Intent & Mode Classification
    const intentResult = intentClassifier.classify(cleanQuery, {
      role: portalRole,
      history: memoryWindow.history,
    });

    // 4. Persist user message immediately before AI call
    if (activeConversationId && user?.id) {
      conversationStore.appendMessage(activeConversationId, user.id, {
        role: "user",
        text: cleanQuery,
        meta: { intent: intentResult.intent, mode: intentResult.mode },
      });
    }

    // 5. Fast-path for simple greetings / thanks / goodbyes / capability queries
    if (intentResult.fastPath) {
      const answer = this.buildFastPathReply(intentResult.fastPath, {
        user,
        portalRole,
        query: cleanQuery,
      });

      if (stream && onToken) {
        onToken(answer, answer);
      }

      if (activeConversationId && user?.id) {
        conversationStore.appendMessage(activeConversationId, user.id, {
          role: "assistant",
          text: answer,
          meta: { engine: "conversational_fastpath", intent: intentResult.intent, mode: intentResult.mode },
        });
      }

      const latencyMs = Math.max(1, Date.now() - startTime);
      return {
        status: 200,
        payload: {
          conversationId: activeConversationId,
          answer,
          intent: intentResult.intent,
          mode: intentResult.mode,
          toolsUsed: [],
          insights: [],
          suggestedNextActions: this.suggestQuickFollowUps(intentResult, portalRole),
          modelUsed: "Orbit Fast Conversational Router",
          _engine: "conversational_fastpath",
          _latencyMs: latencyMs,
        },
      };
    }

    // 6. Execute RBAC-authorized tools ONLY when Mode B RESUMEIQ context is needed
    let toolBundle = null;
    if (intentResult.mode === "MODE_B_RESUMEIQ" && intentResult.needsTools.length > 0 && user?.id) {
      toolBundle = await orbitToolRegistry.executeToolPlan(
        intentResult.needsTools,
        { query: cleanQuery },
        { user, orchestrator: this.orchestrator }
      );
    }

    // 7. Build dynamic native systemInstruction
    const systemInstruction = buildOrbitSystemInstruction({
      portalRole,
      mode: intentResult.mode,
      intentCategory: intentResult.intent,
      conversationSummary: memoryWindow.summary,
      authorizedToolContext: toolBundle?.data || null,
    });

    const taskKey = portalRole === "hirer" ? "hiring_assistant" : "candidate_assistant";
    const taskCfg = this.router.getTaskConfig(taskKey, intentResult.complexity);
    const preferredModel = FRONTEND_MODEL_ALIAS_MAP[model] || null;

    let answerText = "";
    let engineUsed = "gemini";
    let modelUsed = preferredModel || taskCfg.models[0];
    let usageMetadata = null;
    let retries = 0;
    let aiErrorInfo = null;

    try {
      const chatArgs = {
        systemInstruction,
        history: memoryWindow.history,
        message: cleanQuery,
        candidateModels: taskCfg.models,
        preferredModel,
        temperature: intentResult.mode === "MODE_A_GENERAL" ? 0.7 : 0.45,
        maxOutputTokens: taskCfg.maxOutputTokens,
        timeoutMs: taskCfg.timeoutMs,
        signal,
      };

      const aiRes =
        stream && onToken
          ? await this.gemini.streamChat({
              ...chatArgs,
              onChunk: (delta, acc) => onToken(delta, acc),
            })
          : await this.gemini.generateChat(chatArgs);

      answerText = this.sanitizeAndValidateAnswer(aiRes.text);
      modelUsed = aiRes.modelUsed;
      usageMetadata = aiRes.usageMetadata;
      retries = aiRes.retries || 0;
    } catch (err) {
      aiErrorInfo = this.errorHandler.classifyError(err);
      engineUsed = "degraded_fallback";
      modelUsed = "deterministic_fallback";
      answerText = this.buildDegradedFallback({
        intentResult,
        cleanQuery,
        toolBundle,
        portalRole,
        errorInfo: aiErrorInfo,
      });
      if (stream && onToken) {
        onToken(answerText, answerText);
      }
    }

    if (!answerText) {
      answerText = "I received an empty response while processing your request. Please retry your message.";
      engineUsed = "degraded_fallback";
    }

    // 8. Persist assistant reply + usage tracking
    if (activeConversationId && user?.id) {
      conversationStore.appendMessage(activeConversationId, user.id, {
        role: "assistant",
        text: answerText,
        meta: {
          engine: engineUsed,
          modelUsed,
          intent: intentResult.intent,
          mode: intentResult.mode,
          toolsUsed: toolBundle?.invokedTools || [],
        },
      });
    }

    const latencyMs = Math.max(1, Date.now() - startTime);
    if (this.usageTracker) {
      this.usageTracker.logTransaction({
        task: `orbit_${intentResult.intent.toLowerCase()}`,
        promptVersion: ORBIT_PROMPT_VERSION,
        model: modelUsed,
        mode: engineUsed,
        promptText: `${systemInstruction}\n${cleanQuery}`,
        completionText: answerText,
        promptTokens: usageMetadata?.promptTokens || 0,
        completionTokens: usageMetadata?.completionTokens || 0,
        latencyMs,
        retries,
        validationPassed: !aiErrorInfo,
        qualityScore: aiErrorInfo ? 72 : 95,
        evidenceCoverage: toolBundle ? 95 : 100,
        success: !aiErrorInfo,
        userId: user?.id,
        tenantId: user?.companyId || null,
      });
    }

    const insights = [];
    if (toolBundle?.invokedTools?.length > 0) {
      insights.push(`Synced live via RESUMEIQ tools: ${toolBundle.invokedTools.join(", ")}`);
    }

    return {
      status: 200,
      payload: {
        conversationId: activeConversationId,
        answer: answerText,
        intent: intentResult.intent,
        mode: intentResult.mode,
        toolsUsed: toolBundle?.invokedTools || [],
        insights,
        relevantCandidates: toolBundle?.data?.summarize_authorized_applicants?.topApplicants || [],
        suggestedNextActions: this.suggestQuickFollowUps(intentResult, portalRole),
        errorNotice: aiErrorInfo ? { category: aiErrorInfo.category, retryable: aiErrorInfo.category !== "ABORTED" } : null,
        modelUsed,
        _engine: engineUsed,
        _latencyMs: latencyMs,
        _meta: {
          promptVersion: ORBIT_PROMPT_VERSION,
          intent: intentResult.intent,
          mode: intentResult.mode,
          model: modelUsed,
          latencyMs,
          tokenUsage: usageMetadata,
        },
      },
    };
  }
}
