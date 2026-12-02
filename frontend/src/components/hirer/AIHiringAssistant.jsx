import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Sparkles,
  Send,
  Loader2,
  Bot,
  User,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Briefcase,
  Users,
  Zap,
} from "lucide-react";

export default function AIHiringAssistant({ onNavigate }) {
  const { user, token } = useAuth();
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: "m-welcome",
      role: "assistant",
      text: `Hello ${user?.fullName || "Recruiter"}! I am your RESUMEIQ Talent Intelligence Assistant for ${user?.companyName || "Nexus Intelligence Labs"}. How can I assist your hiring pipeline today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      insights: [
        "Company tenant security active • Zero cross-company data leakage",
        "Deterministic heuristic fallbacks armed if upstream models experience high load",
      ],
      suggestedNextActions: [
        "Find candidates matching active requisitions",
        "Diagnose application pipeline bottlenecks",
        "Summarize applicant skill distributions",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend = null) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    const userMsg = {
      id: `usr-${Date.now()}`,
      role: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/v1/hirer/assistant/chat", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: query,
          conversationId,
          history: messages.slice(-10).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reach AI Hiring Assistant");
      if (data.conversationId) setConversationId(data.conversationId);

      const botMsg = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        text: data.answer || "I have analyzed your organization's recruitment data.",
        relevantCandidates: data.relevantCandidates || [],
        insights: data.insights || [],
        suggestedNextActions: data.suggestedNextActions || [],
        engine: data._engine,
        latencyMs: data._latencyMs,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          role: "assistant",
          text: `Notice: ${err.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Find candidates matching active openings",
    "Identify current pipeline bottlenecks",
    "Compare shortlisted applicants",
    "Show AI recommendation summary",
  ];

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-slate-200 dark:border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7667FF]/10 border border-[#7667FF]/30 text-xs font-semibold text-[#6366F1] dark:text-[#A78BFA] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#7667FF]" />
              <span>Multi-Tenant Conversational Intelligence</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              AI Hiring Assistant
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-xl">
              Query your candidates, analyze talent pipeline velocity, and generate structured scorecards using tenant-isolated intelligence.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Strict Company Isolation Active</span>
          </div>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="rounded-3xl glass-panel border border-slate-200 dark:border-white/15 flex flex-col h-[600px] overflow-hidden shadow-xl">
        {/* Messages Scroll Area */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${
                msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                  msg.role === "user"
                    ? "bg-[#7667FF] text-white shadow-md"
                    : "bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10"
                }`}
              >
                {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-[#38C9E8]" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed space-y-2.5 ${
                  msg.role === "user"
                    ? "bg-[#7667FF] text-white rounded-tr-none shadow-md"
                    : "bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 rounded-tl-none"
                }`}
              >
                <div className="flex items-center justify-between gap-3 text-[10px] opacity-75">
                  <span className="font-semibold">{msg.role === "user" ? "You" : "TalentOrbit AI"}</span>
                  <span>{msg.timestamp}</span>
                </div>

                <p className="whitespace-pre-line">{msg.text}</p>

                {/* Candidate Highlight Cards */}
                {msg.relevantCandidates?.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <span className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider block">
                      Top Matched Applicants:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {msg.relevantCandidates.map((c, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs space-y-1 shadow-xs"
                        >
                          <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                            <span>{c.name}</span>
                            <span className="text-[#3B82F6] dark:text-[#38C9E8] font-mono">{c.matchScore}% Match</span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">{c.keyHighlight}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Insights Pills */}
                {msg.insights?.length > 0 && (
                  <div className="pt-1.5 space-y-1">
                    {msg.insights.map((ins, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/5"
                      >
                        <Zap className="w-3 h-3 text-[#3B82F6] dark:text-[#38C9E8] shrink-0" />
                        <span>{ins}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Suggested Next Actions */}
                {msg.suggestedNextActions?.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      Recommended Next Actions:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestedNextActions.map((act, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleSend(act)}
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-[#6366F1] dark:text-[#A78BFA] transition-colors cursor-pointer text-left"
                        >
                          → {act}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 max-w-md mr-auto">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-[#38C9E8]" />
              </div>
              <div className="p-4 rounded-2xl rounded-tl-none bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 text-xs flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-[#7667FF]" />
                <span>Auditing company recruitment data and generating insights...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-4 py-2 border-t border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-black/20 flex items-center gap-2 overflow-x-auto text-xs no-scrollbar">
          <span className="text-[10px] uppercase font-bold text-slate-400 shrink-0">Quick Queries:</span>
          {quickPrompts.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(p)}
              disabled={loading}
              className="px-2.5 py-1 rounded-xl bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white shrink-0 transition-colors cursor-pointer shadow-xs"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#070B18]/80">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about candidates, active requisitions, pipeline bottlenecks, or scorecards..."
              disabled={loading}
              className="flex-1 px-4 py-3 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white outline-none focus:border-[#7667FF]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-3 rounded-xl btn-luxury-primary text-white shadow-md disabled:opacity-50 cursor-pointer shrink-0"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
