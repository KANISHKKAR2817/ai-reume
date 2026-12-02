import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  GitCompare,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Award,
  Users,
  ChevronRight,
  ArrowRight,
} from "lucide-react";

export default function CandidateComparison({ onNavigate }) {
  const { token } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadComparison() {
      try {
        const res = await fetch("/api/v1/hirer/applications/compare", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({}),
        });
        if (res.ok) {
          const data = await res.json();
          setCandidates(data.comparison || []);
          setJob(data.job || null);
        }
      } catch (e) {
      } finally {
        setLoading(false);
      }
    }
    loadComparison();
  }, [token]);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7667FF]/10 border border-[#7667FF]/30 text-xs font-semibold text-[#A78BFA] mb-2">
              <GitCompare className="w-3.5 h-3.5 text-[#7667FF]" />
              <span>Side-by-Side Matrix</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Candidate Comparison Matrix</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Compare multiple shortlisted applicants side-by-side against required requisition competencies.
            </p>
          </div>

          {job && (
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Target Requisition</span>
              <span className="text-xs font-bold text-white">{job.title}</span>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading candidate matrix...</div>
      ) : candidates.length === 0 ? (
        <div className="p-12 text-center text-xs text-slate-400 rounded-3xl glass-panel border border-white/10">
          No candidates available for comparison. Shortlist applicants first.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Card Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {candidates.map((cand) => (
              <div
                key={cand.id}
                className="p-6 rounded-3xl glass-card-interactive border border-white/15 space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <img
                      src={cand.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop"}
                      alt={cand.name}
                      className="w-12 h-12 rounded-2xl object-cover border border-white/20"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-white">{cand.name}</h4>
                      <p className="text-xs text-slate-400">{cand.headline}</p>
                    </div>
                  </div>

                  <div className="mt-4 p-3 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Semantic Match:</span>
                      <span className="font-bold text-emerald-400">{cand.matchScore}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">ATS Baseline:</span>
                      <span className="font-bold text-white">{cand.atsScore}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Experience:</span>
                      <span className="font-medium text-slate-200">{cand.experience}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Rating:</span>
                      <span className="font-bold text-[#A78BFA]">{cand.recommendationTag}</span>
                    </div>
                  </div>

                  {/* Matched Skills */}
                  <div className="mt-4 space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-300 block">Matched Skills ({cand.matchedSkills?.length}):</span>
                    <div className="flex flex-wrap gap-1">
                      {cand.matchedSkills?.map((s, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  {cand.missingSkills?.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-400 block">Missing:</span>
                      <div className="flex flex-wrap gap-1">
                        {cand.missingSkills?.map((s, i) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono">
                            - {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate("pipeline")}
                  className="w-full mt-2 py-2 px-3 rounded-xl btn-luxury-primary text-xs font-semibold"
                >
                  Proceed with Candidate
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
