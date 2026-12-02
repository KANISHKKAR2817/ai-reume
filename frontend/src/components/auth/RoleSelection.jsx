import React, { useState } from "react";
import { User, Briefcase, Building2, Users, CheckCircle2, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";

export default function RoleSelection({ onSelectRole, onNavigate }) {
  const [selectedRole, setSelectedRole] = useState("candidate"); // "candidate" | "hirer"

  const roles = [
    {
      id: "candidate",
      title: "I'm looking for opportunities",
      badge: "Candidate Career Universe",
      accent: "from-[#4D8DFF] to-[#9065FF]",
      borderActive: "border-[#4D8DFF] shadow-[#4D8DFF]/25",
      icon: (
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#4D8DFF] to-[#9065FF] p-2.5 text-white flex items-center justify-center shadow-lg shadow-[#4D8DFF]/30">
          <Briefcase className="w-6 h-6" />
        </div>
      ),
      description:
        "Discover high-impact jobs, optimize your resume against ATS algorithms, bridge skill gaps, and master AI-evaluated mock interviews.",
      features: [
        "AI Resume Deep Analysis",
        "Targeted Job Discovery",
        "ATS Score Optimization",
        "Personalized Career Development",
        "Interview Intelligence & Prep",
      ],
      cta: "Continue as Candidate",
    },
    {
      id: "hirer",
      title: "I'm hiring talent",
      badge: "Recruiter Command Center",
      accent: "from-[#9065FF] to-[#55E6FF]",
      borderActive: "border-[#55E6FF] shadow-[#55E6FF]/25",
      icon: (
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#9065FF] to-[#55E6FF] p-2.5 text-white flex items-center justify-center shadow-lg shadow-[#55E6FF]/30">
          <Building2 className="w-6 h-6" />
        </div>
      ),
      description:
        "Discover pre-qualified candidates, streamline inbound resumes with deep neural screening, and accelerate time-to-offer.",
      features: [
        "Smart Job & Requisition Management",
        "Autonomous AI Candidate Matching",
        "Multimodal Resume Screening",
        "Candidate Interview Intelligence",
        "Predictive Hiring Analytics",
      ],
      cta: "Continue as Hirer",
    },
  ];

  return (
    <div className="w-full max-w-xl mx-auto select-none">
      {/* Header */}
      <div className="mb-6 text-left">
        <button
          type="button"
          onClick={() => onNavigate("login")}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mb-4 transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
          <span>Back to sign in</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-[#101A32]/80 border border-slate-200 dark:border-[#4D8DFF]/30 text-xs font-medium text-slate-800 dark:text-slate-300 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#4D8DFF] dark:text-[#55E6FF]" />
          <span>Calibrate Your Career Universe</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          How will you use TalentOrbit?
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A6B2CC] mt-1">
          Select your objective so we can calibrate your platform capabilities.
        </p>
      </div>

      {/* Role Selection Cards */}
      <div className="grid grid-cols-1 gap-4 mb-6">
        {roles.map((r) => {
          const isSelected = selectedRole === r.id;
          return (
            <div
              key={r.id}
              onClick={() => setSelectedRole(r.id)}
              className={`p-5 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden border backdrop-blur-xl text-left ${
                isSelected
                  ? `bg-white dark:bg-white/[0.07] ${r.borderActive} shadow-xl scale-[1.01]`
                  : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:bg-slate-100 dark:hover:bg-white/[0.04]"
              }`}
            >
              {isSelected && (
                <div
                  className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-br ${r.accent} opacity-15 rounded-full blur-xl pointer-events-none`}
                />
              )}

              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  {r.icon}
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#4D8DFF] dark:text-[#55E6FF]">
                      {r.badge}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {r.title}
                    </h3>
                  </div>
                </div>

                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    isSelected
                      ? "border-[#4D8DFF] dark:border-[#55E6FF] bg-[#4D8DFF] dark:bg-[#55E6FF]"
                      : "border-slate-400 dark:border-slate-500 bg-transparent"
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white dark:bg-[#070B18]" />}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                {r.description}
              </p>

              {/* Feature List */}
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {r.features.map((feat) => (
                  <div key={feat} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4D8DFF] dark:text-[#55E6FF] shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Action CTA */}
      <button
        type="button"
        onClick={() => onSelectRole(selectedRole)}
        className="w-full py-3.5 px-6 rounded-xl btn-cosmic-primary text-sm font-semibold flex items-center justify-center gap-2 group shadow-xl cursor-pointer"
      >
        <span>
          {selectedRole === "candidate" ? "Continue as Candidate" : "Continue as Hirer"}
        </span>
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </button>
    </div>
  );
}
