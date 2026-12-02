import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Map,
  Sparkles,
  CheckCircle2,
  Calendar,
  Award,
  ArrowRight,
  Loader2,
  Clock,
  Target,
} from "lucide-react";

export default function CareerRoadmap() {
  const { user, token } = useAuth();
  const [currentRole, setCurrentRole] = useState(user?.profile?.headline || "Senior Software Engineer");
  const [targetRole, setTargetRole] = useState(user?.profile?.targetRole || "Principal / Staff AI Architect");
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRoadmap = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/candidate/career-roadmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentRole, targetRole }),
      });
      if (res.ok) {
        const data = await res.json();
        setRoadmap(data);
      }
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, [token]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchRoadmap();
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-xs font-semibold text-[#A78BFA] mb-2">
              <Map className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span>Multi-Stage Career Strategy</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">AI Strategic Career Roadmap</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Map out a clear 12-month trajectory from your current role to executive technical authority.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 w-full md:w-auto">
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="Target Milestone Role..."
              className="px-3.5 py-2 text-xs rounded-xl glass-input w-full md:w-64"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl btn-luxury-primary text-xs font-semibold shrink-0"
            >
              Update Trajectory
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#7667FF]" />
          <span>Generating multi-stage architectural career progression...</span>
        </div>
      ) : roadmap ? (
        <div className="space-y-6">
          {/* Overview Card */}
          <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#38C9E8] mb-1">
                <span>{roadmap.currentRole}</span>
                <ArrowRight className="w-3.5 h-3.5" />
                <span>{roadmap.targetRole}</span>
              </div>
              <h3 className="text-xl font-extrabold text-white">
                Estimated Timeline: {roadmap.estimatedDuration}
              </h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed max-w-2xl">
                {roadmap.careerAdviceSummary}
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-[#7667FF]/15 border border-[#7667FF]/30 flex items-center justify-center text-[#7667FF] shrink-0">
              <Target className="w-7 h-7" />
            </div>
          </div>

          {/* Timeline Stages */}
          <div className="space-y-6 relative before:absolute before:inset-0 before:left-5 before:w-0.5 before:bg-gradient-to-b before:from-[#7667FF] before:via-[#38C9E8] before:to-transparent">
            {roadmap.stages?.map((stage) => (
              <div key={stage.stageNumber} className="relative flex items-start gap-5 pl-2">
                <div className="w-10 h-10 rounded-full bg-[#101629] border-2 border-[#7667FF] text-white flex items-center justify-center font-bold text-sm shrink-0 z-10 shadow-lg shadow-[#7667FF]/20">
                  {stage.stageNumber}
                </div>

                <div className="flex-1 p-6 rounded-3xl glass-panel border border-white/15 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h4 className="text-base font-bold text-white">{stage.title}</h4>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#38C9E8] font-mono font-medium self-start sm:self-auto">
                      {stage.timeframe}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {stage.focusDescription}
                  </p>

                  {/* Milestones */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Key Execution Milestones:
                    </span>
                    <ul className="space-y-1 text-xs text-slate-200">
                      {stage.milestones?.map((m, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tangible Deliverable */}
                  {stage.recommendedDeliverable && (
                    <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs">
                      <span className="font-bold text-[#A78BFA] mr-1.5">Core Proof Deliverable:</span>
                      <span className="text-slate-300">{stage.recommendedDeliverable}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
