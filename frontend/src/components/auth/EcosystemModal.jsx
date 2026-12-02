import React, { useState } from "react";
import {
  X,
  Orbit,
  Zap,
  BarChart3,
  ShieldCheck,
  CheckCircle2,
  Users,
  Briefcase,
  FileSearch,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Layers,
  Cpu,
} from "lucide-react";
import TalentOrbitLogo from "../common/TalentOrbitLogo";

export default function EcosystemModal({ isOpen, onClose, onSelectRole }) {
  const [activeTab, setActiveTab] = useState("candidate"); // "candidate" | "hirer" | "neural-core"

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fadeIn select-none">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 dark:bg-black/85 backdrop-blur-md transition-opacity"
      />

      {/* Modal Dialog Card */}
      <div
        className="relative z-10 w-full max-w-4xl rounded-3xl bg-white dark:bg-[#0E1528] border border-slate-200 dark:border-[#4D8DFF]/30 p-6 sm:p-8 shadow-2xl overflow-hidden transition-all duration-300"
        style={{
          boxShadow:
            "0 30px 80px -15px rgba(0, 0, 0, 0.7), 0 0 50px rgba(77, 141, 255, 0.2)",
        }}
      >
        {/* Subtle Ambient Cosmic Haze */}
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-[#4D8DFF]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-[#9065FF]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-5 border-b border-slate-200 dark:border-white/10 relative z-10">
          <div className="flex items-center gap-3">
            <TalentOrbitLogo size="sm" showWordmark={true} showTagline={false} />
            <span className="hidden sm:inline text-slate-300 dark:text-slate-600 font-light">|</span>
            <span className="hidden sm:inline text-xs font-semibold text-slate-500 dark:text-[#A6B2CC] uppercase tracking-wider">
              Autonomous Ecosystem Architecture
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hero Title & Subtitle */}
        <div className="my-6 space-y-2 relative z-10 text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4D8DFF]/10 border border-[#4D8DFF]/30 text-xs font-semibold text-[#4D8DFF] dark:text-[#55E6FF]">
            <Orbit className="w-3.5 h-3.5 animate-spin" />
            <span>Unified Dual-Sided Recruitment Universe</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            How TalentOrbit Connects Talent & Opportunities
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A6B2CC] max-w-2xl leading-relaxed">
            TalentOrbit is an autonomous AI-powered platform replacing fragmented job boards and legacy ATS pipelines with continuous vector matching, deep resume optimization, and predictive hiring telemetry.
          </p>
        </div>

        {/* Interactive Architecture Selector Tabs */}
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-[#070B18] border border-slate-200 dark:border-white/10 mb-6 relative z-10">
          <button
            type="button"
            onClick={() => setActiveTab("candidate")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "candidate"
                ? "bg-gradient-to-r from-[#4D8DFF] to-[#9065FF] text-white shadow-md shadow-[#4D8DFF]/25"
                : "text-slate-600 dark:text-[#A6B2CC] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Candidate Career Universe</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("hirer")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "hirer"
                ? "bg-gradient-to-r from-[#4D8DFF] to-[#9065FF] text-white shadow-md shadow-[#4D8DFF]/25"
                : "text-slate-600 dark:text-[#A6B2CC] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Hirer Command Center</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("neural-core")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "neural-core"
                ? "bg-gradient-to-r from-[#4D8DFF] to-[#9065FF] text-white shadow-md shadow-[#4D8DFF]/25"
                : "text-slate-600 dark:text-[#A6B2CC] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Neural AI Engine</span>
          </button>
        </div>

        {/* Tab Content Panes */}
        <div className="relative z-10 min-h-[220px]">
          {activeTab === "candidate" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left animate-fadeIn">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#4D8DFF]/15 text-[#4D8DFF] dark:text-[#55E6FF] flex items-center justify-center font-bold">
                  <FileSearch className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  ATS Resume Audit & Builder
                </h4>
                <p className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed">
                  Real-time 100-point ATS compliance scoring, keyword optimization, and generative rewrite recommendations.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#9065FF]/15 text-[#9065FF] flex items-center justify-center font-bold">
                  <Orbit className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Orbital Job Matching
                </h4>
                <p className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed">
                  Deep vector embeddings calculate cosine similarity between your skills and verified employer requisitions.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  AI Interview Simulator
                </h4>
                <p className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed">
                  Interactive voice & technical mock interviews with personalized coaching, tone analysis, and model answers.
                </p>
              </div>
            </div>
          )}

          {activeTab === "hirer" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left animate-fadeIn">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#4D8DFF]/15 text-[#4D8DFF] dark:text-[#55E6FF] flex items-center justify-center font-bold">
                  <Layers className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Autonomous Bulk Screening
                </h4>
                <p className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed">
                  Screen hundreds of inbound resumes in seconds with verified skill extraction, experience timelines, and ranking.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#9065FF]/15 text-[#9065FF] flex items-center justify-center font-bold">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Candidate Comparison Matrix
                </h4>
                <p className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed">
                  Side-by-side radar analysis of candidate strengths, salary expectations, tech stacks, and team fit.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-[#55E6FF] flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Telemetry & Kanban Pipeline
                </h4>
                <p className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed">
                  Enterprise audit logs, pipeline velocity funnels, and structured feedback collection for hiring committees.
                </p>
              </div>
            </div>
          )}

          {activeTab === "neural-core" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left animate-fadeIn">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#4D8DFF]/15 text-[#4D8DFF] dark:text-[#55E6FF] flex items-center justify-center font-bold">
                  <Cpu className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Zero-Bias Vector Search
                </h4>
                <p className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed">
                  Neural embeddings evaluate actual competencies and proven project outputs, eliminating demographic biases.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#9065FF]/15 text-[#9065FF] flex items-center justify-center font-bold">
                  <Zap className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Synchronous Matching
                </h4>
                <p className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed">
                  As soon as a requisition is published, matching candidates in orbit receive priority interview fast-tracks.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  SOC 2 & GDPR Protected
                </h4>
                <p className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed">
                  Candidate resumes are never sold or exposed to public scrapers; contact details remain private until interview consent.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Live Ecosystem Stats Bar */}
        <div className="my-6 p-4 rounded-2xl bg-slate-100 dark:bg-[#070B18]/80 border border-slate-200 dark:border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center relative z-10">
          <div>
            <div className="text-xl sm:text-2xl font-black text-[#4D8DFF] dark:text-[#55E6FF]">
              98.4%
            </div>
            <div className="text-[10px] text-slate-500 dark:text-[#A6B2CC] uppercase font-bold tracking-wider mt-0.5">
              Average Match Rate
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-[#9065FF]">
              &lt; 3.2s
            </div>
            <div className="text-[10px] text-slate-500 dark:text-[#A6B2CC] uppercase font-bold tracking-wider mt-0.5">
              Deep Parse Speed
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-emerald-500">
              10,000+
            </div>
            <div className="text-[10px] text-slate-500 dark:text-[#A6B2CC] uppercase font-bold tracking-wider mt-0.5">
              Active Candidates
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              99.99%
            </div>
            <div className="text-[10px] text-slate-500 dark:text-[#A6B2CC] uppercase font-bold tracking-wider mt-0.5">
              Quantum Uptime
            </div>
          </div>
        </div>

        {/* Modal Footer CTA */}
        <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="text-xs text-slate-500 dark:text-[#A6B2CC] text-center sm:text-left">
            Ready to calibrate your trajectory? Select your portal below:
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectRole("candidate");
              }}
              className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-900 dark:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Explore as Candidate</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectRole("hirer");
              }}
              className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#4D8DFF] to-[#9065FF] hover:opacity-95 text-white font-semibold text-xs shadow-md shadow-[#4D8DFF]/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Enter as Hirer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
