import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Sparkles,
  ArrowRight,
  RefreshCw,
  Check,
  Copy,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  TrendingUp,
} from "lucide-react";

export default function ResumeEnhancer() {
  const { user, token } = useAuth();
  const [summary, setSummary] = useState(user?.profile?.bio || "");
  const [bulletsText, setBulletsText] = useState(
    "Responsible for managing backend microservices and database updates.\nHelped with deployment pipelines and bug fixes.\nWorked on frontend components in React."
  );
  const [jobDescription, setJobDescription] = useState("");
  const [targetRole, setTargetRole] = useState(user?.profile?.targetRole || "Staff AI Engineer");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [acceptedBullets, setAcceptedBullets] = useState({});

  const toggleAccept = (idx) => {
    setAcceptedBullets((prev) => ({
      ...prev,
      [idx]: prev[idx] === "accepted" ? null : "accepted",
    }));
  };

  const toggleReject = (idx) => {
    setAcceptedBullets((prev) => ({
      ...prev,
      [idx]: prev[idx] === "rejected" ? null : "rejected",
    }));
  };

  const handleEnhance = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const bullets = bulletsText.split("\n").filter((b) => b.trim().length > 0);
      const res = await fetch("/api/v1/candidate/resume/enhance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          summary,
          bullets,
          jobDescription,
          targetRole,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to enhance content.");

      setResult(data);
    } catch (err) {
      alert("Enhancement error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38C9E8]/10 border border-[#38C9E8]/30 text-xs font-semibold text-[#38C9E8] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#38C9E8]" />
              <span>Generative Bullet & Summary Transformer</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">AI Resume Enhancer</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Turn passive responsibilities into metric-driven accomplishments using STAR methodology and high-impact action verbs.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Input Form */}
        <div className="lg:col-span-5 space-y-4">
          <form onSubmit={handleEnhance} className="p-6 rounded-3xl glass-panel border border-white/15 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#7667FF]" />
              <span>Input Draft Content</span>
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Target Desired Role</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Staff AI Systems Engineer"
                className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Current Professional Summary</label>
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Paste current summary draft..."
                className="w-full p-2.5 text-xs rounded-xl glass-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Experience Bullets to Enhance (One per line)
              </label>
              <textarea
                rows={5}
                value={bulletsText}
                onChange={(e) => setBulletsText(e.target.value)}
                placeholder="One bullet point per line..."
                className="w-full p-2.5 text-xs rounded-xl glass-input font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Target Job Description (Optional)
              </label>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste target job post to align keywords and technical requirements..."
                className="w-full p-2.5 text-xs rounded-xl glass-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl btn-luxury-primary text-xs font-semibold flex items-center justify-center gap-2 shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing High-Impact Rewrites...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate AI Enhancements</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Output Results */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="space-y-6">
              {/* Summary Comparison */}
              <div className="p-6 rounded-3xl glass-panel border border-white/15 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#7667FF]" />
                    <span>Enhanced Executive Summary</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleCopy(result.enhancedSummary, "summary")}
                    className="text-xs text-[#38C9E8] hover:underline flex items-center gap-1 font-semibold"
                  >
                    {copiedIdx === "summary" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedIdx === "summary" ? "Copied" : "Copy"}</span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs sm:text-sm text-emerald-200 leading-relaxed font-medium">
                  {result.enhancedSummary}
                </div>

                {result.summaryChangesExplanation && (
                  <p className="text-[11px] text-slate-400 italic">
                    Strategy: {result.summaryChangesExplanation}
                  </p>
                )}
              </div>

              {/* Enhanced Bullets */}
              <div className="p-6 rounded-3xl glass-panel border border-white/15 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#38C9E8]" />
                  <span>Before & After Bullet Rewrites ({result.enhancedBullets?.length})</span>
                </h4>

                <div className="space-y-4">
                  {result.enhancedBullets?.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5 text-xs relative"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Bullet Point #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.enhanced, idx)}
                          className="text-[11px] text-[#38C9E8] hover:underline flex items-center gap-1 font-semibold"
                        >
                          {copiedIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedIdx === idx ? "Copied" : "Copy Rewrite"}</span>
                        </button>
                      </div>

                      {/* Before */}
                      <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-slate-300">
                        <span className="font-bold text-red-400 mr-1.5">Original:</span>
                        <span>{item.original}</span>
                      </div>

                      {/* After */}
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 font-medium">
                        <span className="font-bold text-emerald-400 mr-1.5">Enhanced:</span>
                        <span>{item.enhanced}</span>
                      </div>

                      {/* Metadata Pill & XYZ Framework */}
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 pt-1">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-mono">
                          Action Verb: <strong className="text-slate-900 dark:text-white">{item.actionVerbUsed}</strong>
                        </span>
                        {item.quantifiedImpact && (
                          <span className="px-2 py-0.5 rounded-md bg-[#7667FF]/15 text-[#6366F1] dark:text-[#A78BFA] border border-[#7667FF]/25 font-semibold">
                            Impact: {item.quantifiedImpact}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-mono">
                          XYZ Framework
                        </span>
                      </div>

                      {/* Accept / Reject Controls */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/10 text-xs">
                        <span className="text-[11px] text-slate-500">
                          Status: {acceptedBullets[idx] === "accepted" ? (
                            <span className="text-emerald-500 font-bold">Accepted ✓</span>
                          ) : acceptedBullets[idx] === "rejected" ? (
                            <span className="text-red-500 font-bold">Rejected ✗</span>
                          ) : (
                            <span className="text-slate-400">Pending Review</span>
                          )}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleReject(idx)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              acceptedBullets[idx] === "rejected"
                                ? "bg-red-500 text-white"
                                : "bg-slate-100 dark:bg-white/5 hover:bg-red-500/10 text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            Keep Original
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleAccept(idx)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              acceptedBullets[idx] === "accepted"
                                ? "bg-emerald-500 text-white"
                                : "bg-slate-100 dark:bg-white/5 hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            }`}
                          >
                            Accept Suggestion
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Added Keywords */}
              {result.tailoredKeywordsAdded?.length > 0 && (
                <div className="p-5 rounded-2xl glass-panel border border-white/10 space-y-2">
                  <span className="text-xs font-bold text-white">Keywords Successfully Integrated:</span>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {result.tailoredKeywordsAdded.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-mono text-emerald-300"
                      >
                        ✓ {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full min-h-[380px] p-8 rounded-3xl glass-panel border border-white/10 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-[#38C9E8]" />
              </div>
              <h4 className="text-base font-bold text-white">No Enhancements Generated Yet</h4>
              <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed">
                Provide draft bullet points on the left to transform them into powerful, metric-backed accomplishments.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
