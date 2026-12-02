import React, { useState, useRef, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Sparkles,
  Send,
  Square,
  Loader2,
  User,
  Zap,
  Copy,
  Check,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  ChevronDown,
  ShieldCheck,
  TrendingUp,
  Brain,
  MessageSquare,
  Briefcase,
  Users,
  Target,
  Code2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Download,
  X,
  ExternalLink,
  ArrowUpRight,
  Lightbulb,
  Wand2,
  Plus,
  Trash2,
  PanelLeft,
  AlertCircle,
  BookOpen,
} from "lucide-react";

function escapeHtmlEntity(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Inline formatting for **bold**, *italic*, `code` (HTML-escaped first to prevent XSS)
function formatInline(text) {
  if (!text) return "";
  const escaped = escapeHtmlEntity(text);
  return escaped
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="text-slate-300">$1</em>')
    .replace(
      /`([^`]+)`/g,
      '<code class="px-1.5 py-0.5 rounded bg-white/[0.08] text-cyan-300 font-mono text-[11.5px] border border-white/[0.06]">$1</code>'
    );
}

// Markdown Parser Helper supporting headings, bold, italic, code blocks, lists, quotes & tables
function RenderMarkdown({ content, isStreaming = false }) {
  if (!content) return null;

  const [copiedCodeIdx, setCopiedCodeIdx] = useState(null);

  const handleCopyCode = (code, idx) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeIdx(idx);
    setTimeout(() => setCopiedCodeIdx(null), 2000);
  };

  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-[13px] leading-relaxed text-slate-200">
      {parts.map((part, partIdx) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const lines = part.slice(3, -3).trim().split("\n");
          const firstLine = lines[0]?.trim() || "";
          const hasLang = /^[a-zA-Z0-9_+#-]+$/.test(firstLine);
          const lang = hasLang ? firstLine : "code";
          const code = (hasLang ? lines.slice(1) : lines).join("\n");

          return (
            <div
              key={partIdx}
              className="my-3 rounded-xl overflow-hidden border border-white/10 bg-[#080D1E]/95 shadow-lg"
            >
              <div className="flex items-center justify-between px-3.5 py-1.5 bg-white/[0.04] border-b border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="uppercase text-cyan-400 font-semibold">{lang}</span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(code, partIdx)}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Copy code"
                >
                  {copiedCodeIdx === partIdx ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3.5 overflow-x-auto font-mono text-xs text-slate-200 leading-normal selection:bg-indigo-500/40">
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        const lines = part.split("\n");
        const elements = [];
        let inTable = false;
        let tableRows = [];

        const flushTable = () => {
          if (tableRows.length > 0) {
            elements.push(
              <div key={`table-${elements.length}`} className="my-3 overflow-x-auto rounded-xl border border-white/10">
                <table className="min-w-full divide-y divide-white/10 text-xs text-left">
                  <tbody className="divide-y divide-white/[0.06]">
                    {tableRows.map((row, rIdx) => {
                      const isHeader = rIdx === 0;
                      return (
                        <tr
                          key={rIdx}
                          className={isHeader ? "bg-white/[0.06] font-semibold text-white" : "hover:bg-white/[0.02]"}
                        >
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3 py-2 text-slate-200">
                              <span dangerouslySetInnerHTML={{ __html: formatInline(cell.trim()) }} />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
            tableRows = [];
          }
          inTable = false;
        };

        lines.forEach((line, lineIdx) => {
          const trimmed = line.trim();

          if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
            inTable = true;
            if (!/^\|(\s*:?-+:?\s*\|)+$/.test(trimmed)) {
              const cells = trimmed
                .slice(1, -1)
                .split("|")
                .map((c) => c.trim());
              tableRows.push(cells);
            }
            return;
          } else if (inTable) {
            flushTable();
          }

          if (!trimmed) {
            elements.push(<div key={`br-${lineIdx}`} className="h-1.5" />);
            return;
          }

          if (trimmed.startsWith("### ")) {
            elements.push(
              <h4 key={lineIdx} className="text-sm font-bold text-white mt-3 mb-1 flex items-center gap-1.5 font-display">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed.slice(4)) }} />
              </h4>
            );
          } else if (trimmed.startsWith("#### ")) {
            elements.push(
              <h5 key={lineIdx} className="text-xs font-bold text-cyan-300 mt-2.5 mb-1 font-display">
                <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed.slice(5)) }} />
              </h5>
            );
          } else if (trimmed.startsWith("> ")) {
            elements.push(
              <blockquote
                key={lineIdx}
                className="my-2 pl-3.5 pr-3 py-2 rounded-r-xl border-l-2 border-cyan-400 bg-cyan-500/[0.06] text-xs text-slate-200 italic"
              >
                <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed.slice(2)) }} />
              </blockquote>
            );
          } else if (/^[-*]\s/.test(trimmed)) {
            elements.push(
              <div key={lineIdx} className="flex items-start gap-2 ml-1 my-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed.slice(2)) }} />
              </div>
            );
          } else if (/^\d+\.\s/.test(trimmed)) {
            const match = trimmed.match(/^(\d+)\.\s(.*)$/);
            elements.push(
              <div key={lineIdx} className="flex items-start gap-2 ml-1 my-1">
                <span className="text-[11px] font-mono font-bold text-indigo-400 shrink-0 mt-0.5">
                  {match ? match[1] : "1"}.
                </span>
                <span dangerouslySetInnerHTML={{ __html: formatInline(match ? match[2] : trimmed) }} />
              </div>
            );
          } else if (trimmed === "---") {
            elements.push(<hr key={lineIdx} className="border-white/[0.08] my-2" />);
          } else {
            elements.push(
              <p key={lineIdx} className="my-1">
                <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }} />
              </p>
            );
          }
        });

        if (inTable) flushTable();

        return <React.Fragment key={partIdx}>{elements}</React.Fragment>;
      })}
      {isStreaming && (
        <span className="inline-block w-2 h-4 ml-1 align-middle bg-cyan-400 animate-pulse rounded-sm" />
      )}
    </div>
  );
}

// Navigation action mapping
function detectPlatformNavigation(actionText = "") {
  const lower = actionText.toLowerCase();
  if (lower.includes("analyzer") || lower.includes("ats") || lower.includes("upload")) {
    return { route: "resume-analyzer", label: "Open Resume Analyzer" };
  }
  if (lower.includes("builder") || lower.includes("xyz") || lower.includes("rewrite")) {
    return { route: "resume-builder", label: "Open Resume Builder" };
  }
  if (lower.includes("interview") && (lower.includes("prep") || lower.includes("mock") || lower.includes("practice"))) {
    return { route: "interview-prep", label: "Launch Interview Prep" };
  }
  if (lower.includes("skill gap") || lower.includes("missing skills") || lower.includes("roadmap")) {
    return { route: "skill-gap", label: "Open Skill Gap Analyzer" };
  }
  if (lower.includes("compare")) return { route: "comparison", label: "Open Candidate Compare" };
  if (lower.includes("jobs") || lower.includes("matching")) return { route: "find-jobs", label: "Discover Opportunities" };
  return null;
}

export default function OrbitAIChat({ role = "candidate", onNavigate }) {
  const { user, token } = useAuth();
  const isCandidate = role === "candidate";
  const basePrefix = isCandidate ? "/api/v1/candidate" : "/api/v1/hirer";

  const MODELS = [
    {
      id: "orbit-auto",
      name: "Orbit Auto (Fastest Gemini)",
      badge: "RECOMMENDED",
      desc: "Dual-mode routing across live verified Gemini Flash models with instant greetings",
    },
    {
      id: "gemini-3.5-flash-lite",
      name: "Google Gemini 3.5 Flash Lite",
      badge: "SUB-SECOND",
      desc: "Low-latency conversational chat, coding, explanations & RESUMEIQ tool synthesis",
    },
    {
      id: "gemini-3-flash-preview",
      name: "Google Gemini 3 Flash Preview",
      badge: "DEEP REASONING",
      desc: "Complex technical walkthroughs, architecture reviews, and deep career analysis",
    },
    {
      id: "gemini-flash-lite-latest",
      name: "Google Gemini Flash Lite Latest",
      badge: "LIVE ALIAS",
      desc: "Continuously updated Google Gemini Flash Lite conversational endpoint",
    },
  ];

  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [showModelPicker, setShowModelPicker] = useState(false);

  // Conversations & Active Chat State
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [showHistorySidebar, setShowHistorySidebar] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [feedbackState, setFeedbackState] = useState({});
  const [speakingId, setSpeakingId] = useState(null);
  const [isRecording, setIsRecording] = useState(false);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const abortControllerRef = useRef(null);

  const authHeaders = useCallback(
    () => ({
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token]
  );

  const loadConversations = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${basePrefix}/orbit-ai/conversations`, {
        credentials: "include",
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations || []);
      }
    } catch {
      // Non-blocking
    }
  }, [basePrefix, token, authHeaders]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  }, [input]);

  // Speech Recognition (Voice Input)
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsRecording(false);
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Voice speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch {
        setIsRecording(false);
      }
    }
  };

  const toggleSpeech = (id, text) => {
    if (!window.speechSynthesis) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanSpeech = text.replace(/[*_#`|>]/g, "").replace(/\[.*?\]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.rate = 1.05;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  const selectConversation = async (convId) => {
    if (loading || !convId) return;
    try {
      const res = await fetch(`${basePrefix}/orbit-ai/conversations/${convId}`, {
        credentials: "include",
        headers: authHeaders(),
      });
      if (!res.ok) return;
      const data = await res.json();
      const conv = data.conversation;
      setConversationId(conv.id);
      setMessages(
        (conv.messages || []).map((m) => ({
          id: m.id,
          role: m.role,
          text: m.text,
          engine: m.meta?.engine,
          modelUsed: m.meta?.modelUsed,
          mode: m.meta?.mode,
          intent: m.meta?.intent,
          toolsUsed: m.meta?.toolsUsed || [],
          timestamp: new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }))
      );
      setShowHistorySidebar(false);
    } catch {
      // Ignore transient load error
    }
  };

  const handleNewChat = () => {
    if (loading && abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeakingId(null);
    setConversationId(null);
    setMessages([]);
    setLoading(false);
  };

  const handleDeleteConversation = async (e, convId) => {
    e.stopPropagation();
    try {
      const res = await fetch(`${basePrefix}/orbit-ai/conversations/${convId}`, {
        method: "DELETE",
        credentials: "include",
        headers: authHeaders(),
      });
      if (res.ok) {
        setConversations((prev) => prev.filter((c) => c.id !== convId));
        if (conversationId === convId) {
          handleNewChat();
        }
      }
    } catch {
      // Non-blocking
    }
  };

  const handleClearActiveConversation = async () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeakingId(null);
    if (conversationId) {
      try {
        await fetch(`${basePrefix}/orbit-ai/conversations/${conversationId}/clear`, {
          method: "POST",
          credentials: "include",
          headers: authHeaders(),
        });
      } catch {}
    }
    setMessages([]);
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
  };

  const sendMessageInternal = async (queryText, { appendUser = true, replaceLastAssistant = false } = {}) => {
    const query = String(queryText || "").trim();
    if (!query || loading) return;

    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeakingId(null);

    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg = {
      id: `usr-${Date.now()}`,
      role: "user",
      text: query,
      timestamp: nowLabel,
    };
    const streamMsgId = `bot-${Date.now()}`;
    const placeholderBot = {
      id: streamMsgId,
      role: "assistant",
      text: "",
      isStreaming: true,
      timestamp: nowLabel,
    };

    setMessages((prev) => {
      const base = replaceLastAssistant && prev[prev.length - 1]?.role === "assistant"
        ? prev.slice(0, -1)
        : prev;
      return appendUser ? [...base, userMsg, placeholderBot] : [...base, placeholderBot];
    });

    if (appendUser) {
      setInput("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    }
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const streamEndpoint = `${basePrefix}/orbit-ai/chat/stream`;
    const historySlice = messages.slice(-12).map((m) => ({ role: m.role, text: m.text }));

    try {
      const res = await fetch(streamEndpoint, {
        method: "POST",
        credentials: "include",
        signal: controller.signal,
        headers: authHeaders(),
        body: JSON.stringify({
          message: query,
          conversationId,
          model: selectedModel,
          history: historySlice,
        }),
      });

      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload.error || `Orbit AI request failed (${res.status})`);
      }

      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("text/event-stream") && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let currentEvent = "message";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) {
              currentEvent = "message";
              continue;
            }
            if (line.startsWith("event:")) {
              currentEvent = line.slice(6).trim();
              continue;
            }
            if (line.startsWith("data:")) {
              const payloadStr = line.slice(5).trim();
              if (!payloadStr) continue;
              let payload;
              try {
                payload = JSON.parse(payloadStr);
              } catch {
                continue;
              }

              if (currentEvent === "delta") {
                setMessages((prev) =>
                  prev.map((m) => (m.id === streamMsgId ? { ...m, text: payload.accumulated || (m.text + (payload.delta || "")) } : m))
                );
              } else if (currentEvent === "done") {
                if (payload.conversationId) setConversationId(payload.conversationId);
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === streamMsgId
                      ? {
                          ...m,
                          isStreaming: false,
                          text: payload.answer || m.text || "I have processed your request.",
                          relevantCandidates: payload.relevantCandidates || [],
                          insights: payload.insights || [],
                          suggestedNextActions: payload.suggestedNextActions || [],
                          toolsUsed: payload.toolsUsed || [],
                          intent: payload.intent,
                          mode: payload.mode,
                          engine: payload._engine || "gemini",
                          modelUsed: payload.modelUsed || "Gemini",
                          latencyMs: payload._latencyMs,
                          errorNotice: payload.errorNotice || null,
                          retryPrompt: payload.errorNotice ? query : null,
                        }
                      : m
                  )
                );
              } else if (currentEvent === "error") {
                throw new Error(payload.error || "Stream error occurred");
              }
            }
          }
        }
      } else {
        const data = await res.json();
        if (data.conversationId) setConversationId(data.conversationId);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === streamMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  text: data.answer || "Completed.",
                  relevantCandidates: data.relevantCandidates || [],
                  insights: data.insights || [],
                  suggestedNextActions: data.suggestedNextActions || [],
                  toolsUsed: data.toolsUsed || [],
                  intent: data.intent,
                  mode: data.mode,
                  engine: data._engine || "gemini",
                  modelUsed: data.modelUsed,
                  latencyMs: data._latencyMs,
                  errorNotice: data.errorNotice || null,
                  retryPrompt: data.errorNotice ? query : null,
                }
              : m
          )
        );
      }

      loadConversations();
    } catch (err) {
      const aborted = err.name === "AbortError" || err.message?.includes("aborted");
      setMessages((prev) =>
        prev.map((m) =>
          m.id === streamMsgId
            ? {
                ...m,
                isStreaming: false,
                text: aborted
                  ? (m.text ? `${m.text}\n\n*(Generation stopped)*` : "*(Response generation stopped)*")
                  : `Could not reach Orbit AI: ${err.message || "Temporary connection error."}`,
                isError: !aborted,
                retryPrompt: query,
              }
            : m
        )
      );
      // Preserve input text on hard failure so user can easily edit/retry
      if (!aborted && appendUser) {
        setInput((prev) => prev || query);
      }
    } finally {
      abortControllerRef.current = null;
      setLoading(false);
    }
  };

  const handleSend = (customPrompt = null) => {
    const query = (customPrompt !== null ? customPrompt : input).trim();
    if (!query) return;
    sendMessageInternal(query, { appendUser: true, replaceLastAssistant: false });
  };

  const handleRegenerate = (assistantIdx) => {
    if (loading) return;
    let targetPrompt = null;
    for (let i = assistantIdx - 1; i >= 0; i--) {
      if (messages[i]?.role === "user") {
        targetPrompt = messages[i].text;
        break;
      }
    }
    if (targetPrompt) {
      sendMessageInternal(targetPrompt, { appendUser: false, replaceLastAssistant: assistantIdx === messages.length - 1 });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFeedback = async (id, type) => {
    setFeedbackState((prev) => ({ ...prev, [id]: type }));
    if (!token) return;
    try {
      await fetch("/api/v1/shared/ai/feedback", {
        method: "POST",
        credentials: "include",
        headers: authHeaders(),
        body: JSON.stringify({
          task: isCandidate ? "candidate_assistant" : "hiring_assistant",
          rating: type === "up" ? 5 : 2,
          helpful: type === "up",
          targetId: id,
        }),
      });
    } catch {}
  };

  const handleExportChat = () => {
    if (messages.length === 0) return;
    const transcript = messages
      .map((m) => `### ${m.role === "user" ? "You" : "Orbit AI"} (${m.timestamp})\n\n${m.text}\n`)
      .join("\n---\n\n");
    const blob = new Blob([transcript], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Orbit-AI-${role}-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Dual-Mode Welcome Bento Cards (General AI + RESUMEIQ Intelligence)
  const candidateBentoCards = [
    {
      icon: Code2,
      color: "text-cyan-400 bg-cyan-500/10 border-cyan-400/25",
      title: "Programming & Technical Q&A",
      desc: "Write code, debug errors, explain algorithms, or break down frameworks step by step.",
      prompt: "Explain Python NumPy arrays with a simple code example",
    },
    {
      icon: FileText,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-400/25",
      title: "Analyze My Resume & ATS Score",
      desc: "Inspect your uploaded resume against ATS rubrics and find missing keywords.",
      prompt: "Analyze my resume and tell me how to improve my ATS score",
    },
    {
      icon: Briefcase,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-400/25",
      title: "Find Suitable Jobs",
      desc: "Match your skills and experience with active RESUMEIQ engineering openings.",
      prompt: "Find jobs suitable for me",
    },
    {
      icon: BookOpen,
      color: "text-violet-400 bg-violet-500/10 border-violet-400/25",
      title: "Interview Prep & Learning",
      desc: "Practice STAR answers, system design, or ask general questions on any topic.",
      prompt: "Prepare me for a technical interview",
    },
  ];

  const hirerBentoCards = [
    {
      icon: Users,
      color: "text-cyan-400 bg-cyan-500/10 border-cyan-400/25",
      title: "Summarize Authorized Applicants",
      desc: "Rank and review applicants within your company's active requisitions.",
      prompt: "Summarize applicants for our open roles",
    },
    {
      icon: TrendingUp,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-400/25",
      title: "Pipeline Bottleneck Diagnostics",
      desc: "Inspect stage conversion counts and pending Under Review queues.",
      prompt: "Diagnose current application pipeline bottlenecks",
    },
    {
      icon: Wand2,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-400/25",
      title: "Writing & Job Descriptions",
      desc: "Draft crisp role specs, outreach emails, or candidate feedback notes.",
      prompt: "Draft an engineering interview scorecard rubric",
    },
    {
      icon: Code2,
      color: "text-violet-400 bg-violet-500/10 border-violet-400/25",
      title: "General & Technical Companion",
      desc: "Ask programming, cloud architecture, or everyday productivity questions.",
      prompt: "Explain the difference between Docker and Kubernetes simply",
    },
  ];

  const bentoCards = isCandidate ? candidateBentoCards : hirerBentoCards;

  const quickActions = isCandidate
    ? [
        { label: "Say Hello", prompt: "Hello" },
        { label: "Analyze Resume", prompt: "Analyze my resume" },
        { label: "Improve ATS", prompt: "How can I improve my ATS score?" },
        { label: "Find Matching Jobs", prompt: "Find suitable jobs for me" },
        { label: "Python Example", prompt: "Explain Python lists vs NumPy arrays" },
      ]
    : [
        { label: "Top Applicants", prompt: "Who are our top candidates?" },
        { label: "Pipeline Status", prompt: "Summarize current pipeline stages" },
        { label: "Interview Kit", prompt: "Generate technical interview questions for our open role" },
        { label: "General Help", prompt: "What can you do?" },
      ];

  return (
    <div className="flex h-[calc(100vh-6.5rem)] max-w-6xl mx-auto rounded-3xl bg-slate-900/90 dark:bg-[#070B19]/95 border border-white/[0.09] shadow-2xl overflow-hidden backdrop-blur-2xl relative">
      {/* CONVERSATION HISTORY SIDEBAR */}
      {showHistorySidebar && (
        <aside className="w-68 shrink-0 border-r border-white/[0.08] bg-[#050814]/95 flex flex-col z-20">
          <div className="p-3.5 border-b border-white/[0.08] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleNewChat}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-slate-950 font-semibold text-xs hover:brightness-110 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHistorySidebar(false)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              title="Close history"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {conversations.length === 0 ? (
              <p className="text-[11px] text-slate-500 text-center py-8 px-3">
                Your saved conversations will appear here.
              </p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c.id}
                  onClick={() => selectConversation(c.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && selectConversation(c.id)}
                  className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left cursor-pointer transition-all ${
                    conversationId === c.id
                      ? "bg-indigo-500/20 border border-indigo-400/30 text-white"
                      : "hover:bg-white/[0.05] text-slate-300 border border-transparent"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{c.title}</p>
                    <p className="text-[10px] text-slate-500 font-mono truncate">
                      {c.messageCount} msgs
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteConversation(e, c.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-400 hover:text-rose-400 transition cursor-pointer"
                    title="Delete conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      {/* MAIN CHAT CANVAS */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 1. TOP HEADER BAR */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/[0.08] bg-white/[0.02]">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowHistorySidebar((p) => !p)}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white transition cursor-pointer"
              title="Toggle conversation history"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-cyan-400 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-bold text-white tracking-tight">Orbit AI</h2>
                <span className="px-1.5 py-0.5 text-[9.5px] font-mono font-semibold rounded bg-cyan-500/15 text-cyan-300 border border-cyan-400/25">
                  CHAT & RESUMEIQ
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                General Conversational Assistant + {isCandidate ? "Career Intelligence" : "Hiring Intelligence"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Active Model Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowModelPicker((prev) => !prev)}
                className="h-8 px-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] text-xs font-mono text-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Brain className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden md:inline">
                  {MODELS.find((m) => m.id === selectedModel)?.name.split(" (")[0]}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {showModelPicker && (
                <div className="absolute right-0 mt-1.5 w-76 rounded-2xl bg-slate-900 dark:bg-[#0C1224] border border-white/10 shadow-2xl p-2 z-50">
                  <p className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Select Gemini Model Tier
                  </p>
                  <div className="space-y-1 mt-1">
                    {MODELS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setSelectedModel(m.id);
                          setShowModelPicker(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl transition-all cursor-pointer ${
                          selectedModel === m.id
                            ? "bg-indigo-500/20 border border-indigo-400/30 text-white"
                            : "hover:bg-white/[0.05] text-slate-300 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{m.name}</span>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/[0.06] text-cyan-300 shrink-0">
                            {m.badge}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-slate-400 mt-0.5">{m.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleExportChat}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                title="Export Markdown transcript"
              >
                <Download className="w-4 h-4" />
              </button>
            )}

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearActiveConversation}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                title="Clear messages"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleNewChat}
              className="h-8 px-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-white inline-flex items-center gap-1 cursor-pointer"
              title="Start new conversation"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">New Chat</span>
            </button>
          </div>
        </div>

        {/* 2. CHAT FEED OR EMPTY STATE */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6">
          {messages.length === 0 ? (
            <div className="max-w-3xl mx-auto h-full flex flex-col justify-center items-center text-center py-6 sm:py-10 space-y-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-500 via-cyan-400 to-violet-600 flex items-center justify-center text-white shadow-2xl shadow-cyan-500/30">
                  <Sparkles className="w-8 h-8" />
                </div>
                <div className="absolute -inset-2 rounded-3xl bg-cyan-400/20 blur-xl -z-10" />
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Hi {user?.fullName?.split(" ")[0] || "there"} — what can I help with?
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
                  Ask everyday questions, write code, learn new concepts, or tap directly into your RESUMEIQ resume, jobs, and recruitment tools.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left pt-2">
                {bentoCards.map((card, cIdx) => {
                  const CardIcon = card.icon;
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => handleSend(card.prompt)}
                      className="group p-4 rounded-2xl bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.08] hover:border-cyan-400/40 transition-all text-left flex flex-col justify-between gap-2.5 cursor-pointer shadow-sm hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${card.color}`}>
                          <CardIcon className="w-4 h-4" />
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {card.title}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{card.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            messages.map((msg, mIdx) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 sm:gap-4 max-w-3xl ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs font-bold ${
                      isUser
                        ? "bg-gradient-to-tr from-indigo-500 to-cyan-400 text-white shadow-md shadow-indigo-500/20"
                        : "bg-white/[0.07] border border-white/[0.1] text-cyan-400"
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4 text-cyan-400" />}
                  </div>

                  <div className="space-y-2 max-w-[85%] sm:max-w-[90%]">
                    <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-slate-400">
                      <span className="font-semibold text-white">{isUser ? "You" : "Orbit AI"}</span>
                      {!isUser && msg.mode && (
                        <span className="px-1.5 py-0.2 rounded bg-white/[0.06] text-slate-300 border border-white/[0.08]">
                          {msg.mode === "MODE_B_RESUMEIQ" ? "RESUMEIQ Tools" : "General AI"}
                        </span>
                      )}
                      {msg.modelUsed && (
                        <span className="px-1.5 py-0.2 rounded border bg-cyan-500/15 text-cyan-300 border-cyan-400/30 inline-flex items-center gap-1">
                          <span>{msg.modelUsed}</span>
                        </span>
                      )}
                      {msg.latencyMs && <span className="text-slate-500">{msg.latencyMs}ms</span>}
                      <span className="text-slate-500">• {msg.timestamp}</span>
                    </div>

                    <div
                      className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                        isUser
                          ? "bg-indigo-600/20 border-indigo-500/30 text-white shadow-md shadow-indigo-600/10"
                          : msg.isError
                          ? "bg-rose-500/10 border-rose-500/30 text-rose-200"
                          : "bg-white/[0.035] hover:bg-white/[0.045] border-white/[0.08] text-slate-200 shadow-sm"
                      }`}
                    >
                      {msg.isStreaming && !msg.text ? (
                        <div className="flex items-center gap-2.5 text-xs text-slate-300">
                          <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                          <span>Orbit AI is thinking...</span>
                        </div>
                      ) : (
                        <RenderMarkdown content={msg.text} isStreaming={msg.isStreaming} />
                      )}

                      {msg.retryPrompt && !msg.isStreaming && (
                        <div className="mt-3 pt-3 border-t border-white/[0.08] flex items-center gap-2">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <button
                            type="button"
                            onClick={() =>
                              sendMessageInternal(msg.retryPrompt, { appendUser: false, replaceLastAssistant: true })
                            }
                            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Retry request</span>
                          </button>
                        </div>
                      )}

                      {msg.relevantCandidates && msg.relevantCandidates.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-white/[0.08] space-y-2">
                          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                            Authorized Candidate Dossiers
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {msg.relevantCandidates.map((c) => (
                              <div
                                key={c.id}
                                className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                                  <p className="text-[10px] text-slate-400 truncate">{c.appliedRole}</p>
                                </div>
                                {c.matchScore !== null && c.matchScore !== undefined && (
                                  <span className="px-2 py-0.5 text-xs font-mono font-bold rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 shrink-0">
                                    {c.matchScore}%
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {msg.insights && msg.insights.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-white/[0.08] space-y-1">
                          <p className="text-[10.5px] font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>Verified Context</span>
                          </p>
                          <ul className="space-y-1 text-xs text-slate-300">
                            {msg.insights.map((ins, iIdx) => (
                              <li key={iIdx} className="flex items-start gap-1.5">
                                <span className="text-cyan-400 mt-0.5">•</span>
                                <span>{ins}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {msg.suggestedNextActions && msg.suggestedNextActions.length > 0 && !msg.isStreaming && (
                        <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex flex-wrap gap-1.5">
                          {msg.suggestedNextActions.map((action, aIdx) => {
                            const nav = detectPlatformNavigation(action);
                            return (
                              <div key={aIdx} className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleSend(action)}
                                  className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-cyan-500/15 border border-white/[0.08] hover:border-cyan-400/30 transition-all cursor-pointer text-left"
                                >
                                  {action}
                                </button>
                                {nav && onNavigate && (
                                  <button
                                    type="button"
                                    onClick={() => onNavigate(nav.route)}
                                    className="px-2 py-1 rounded-lg text-[10.5px] font-mono font-semibold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/25 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <span>{nav.label}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {!isUser && !msg.isStreaming && msg.text && (
                      <div className="flex items-center gap-2 pt-1 pl-1 text-slate-400 text-xs">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="p-1 rounded hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRegenerate(mIdx)}
                          disabled={loading}
                          className="p-1 rounded hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer disabled:opacity-40"
                          title="Regenerate response"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleSpeech(msg.id, msg.text)}
                          className={`p-1 rounded transition-colors cursor-pointer ${
                            speakingId === msg.id ? "text-cyan-400 bg-cyan-500/15" : "hover:text-white hover:bg-white/[0.06]"
                          }`}
                          title={speakingId === msg.id ? "Stop Read Aloud" : "Read Aloud"}
                        >
                          {speakingId === msg.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleFeedback(msg.id, "up")}
                          className={`p-1 rounded transition-colors cursor-pointer ${
                            feedbackState[msg.id] === "up" ? "text-cyan-400" : "hover:text-white hover:bg-white/[0.06]"
                          }`}
                          title="Helpful response"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFeedback(msg.id, "down")}
                          className={`p-1 rounded transition-colors cursor-pointer ${
                            feedbackState[msg.id] === "down" ? "text-rose-400" : "hover:text-white hover:bg-white/[0.06]"
                          }`}
                          title="Needs improvement"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 3. INPUT CONSOLE */}
        <div className="p-3 sm:p-4 border-t border-white/[0.08] bg-white/[0.02] space-y-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <span className="text-[10px] font-mono text-slate-400 shrink-0 px-1">QUICK:</span>
            {quickActions.map((qa, qIdx) => (
              <button
                key={qIdx}
                type="button"
                onClick={() => handleSend(qa.prompt)}
                disabled={loading}
                className="px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap bg-white/[0.03] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/[0.06] hover:border-cyan-400/30 transition-all cursor-pointer disabled:opacity-40"
              >
                {qa.label}
              </button>
            ))}
          </div>

          <div className="relative rounded-2xl bg-white/[0.04] border border-white/[0.1] focus-within:border-cyan-400/50 focus-within:ring-2 focus-within:ring-cyan-400/20 transition-all">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isRecording
                  ? "Listening to voice... Speak now."
                  : isCandidate
                  ? "Message Orbit AI — ask anything, write code, or analyze your resume & jobs..."
                  : "Message Orbit AI — ask general questions or query your company's talent pipeline..."
              }
              className="w-full pl-4 pr-28 py-3 bg-transparent text-xs sm:text-[13px] text-white placeholder:text-slate-500 focus:outline-none resize-none leading-relaxed"
            />

            <div className="absolute right-2.5 bottom-2 flex items-center gap-1">
              {input.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setInput("")}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                  title="Clear input"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={toggleRecording}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  isRecording
                    ? "bg-rose-500/20 text-rose-400 animate-pulse border border-rose-400/30"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.08]"
                }`}
                title={isRecording ? "Stop listening" : "Voice dictation"}
              >
                {isRecording ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4" />}
              </button>

              {loading ? (
                <button
                  type="button"
                  onClick={handleStopGeneration}
                  className="w-8 h-8 rounded-xl bg-rose-500/90 hover:bg-rose-500 flex items-center justify-center text-white transition-all cursor-pointer shadow-md"
                  title="Stop generation"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={!input.trim()}
                  className="w-8 h-8 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 hover:brightness-110 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center text-slate-950 transition-all cursor-pointer shadow-md shadow-cyan-500/20"
                  title="Send message (Enter)"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-1">
            <span className="hidden sm:inline">Enter to send • Shift + Enter for new line • Live streaming enabled</span>
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>User-Isolated History • Gemini Dual-Mode</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
