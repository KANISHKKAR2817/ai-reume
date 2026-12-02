import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Columns3,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Loader2,
  User,
} from "lucide-react";

export default function RecruitmentPipeline({ onNavigate }) {
  const { token, user } = useAuth();
  const [pipeline, setPipeline] = useState({
    applied: [],
    underReview: [],
    shortlisted: [],
    interview: [],
    selected: [],
    rejected: [],
  });
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchPipeline = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/hirer/pipeline?jobId=${selectedJobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPipeline(data.pipeline);
      }

      // Load jobs
      const jobsRes = await fetch("/api/v1/hirer/jobs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        setJobs(jobsData.jobs || []);
      }
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPipeline();
  }, [selectedJobId, token]);

  const handleMoveCandidate = async (appId, nextStatus) => {
    try {
      const res = await fetch(`/api/v1/hirer/applications/${appId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus, note: `Moved to ${nextStatus} via Kanban board` }),
      });
      if (res.ok) {
        fetchPipeline();
      }
    } catch (e) {
      alert("Error moving candidate.");
    }
  };

  const columns = [
    { id: "applied", label: "Applied", color: "border-[#7667FF] text-[#7667FF]" },
    { id: "underReview", label: "Under Review", color: "border-[#5B4BF5] text-[#A78BFA]" },
    { id: "shortlisted", label: "Shortlisted", color: "border-[#38C9E8] text-[#38C9E8]" },
    { id: "interview", label: "Interview", color: "border-[#0EA5E9] text-[#38C9E8]" },
    { id: "selected", label: "Selected", color: "border-emerald-500 text-emerald-400" },
    { id: "rejected", label: "Rejected", color: "border-red-500 text-red-400" },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-400 mb-2">
              <Columns3 className="w-3.5 h-3.5" />
              <span>Visual Kanban Pipeline</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Recruitment Pipeline Board</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Track and advance applicants across each hiring stage. Every status update synchronizes candidate alerts.
            </p>
          </div>

          <div className="w-full sm:w-64">
            <label className="block text-[11px] font-medium uppercase text-slate-400 mb-1">Filter by Opening</label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl glass-input bg-[#101629]"
            >
              <option value="all">All Requisitions</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading pipeline board...</div>
      ) : (
        /* Kanban Columns Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4 overflow-x-auto pb-4">
          {columns.map((col) => {
            const cards = pipeline[col.id] || [];
            return (
              <div
                key={col.id}
                className="rounded-3xl glass-panel border border-white/10 p-4 space-y-3 min-w-[240px] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                    <span className={`text-xs font-bold uppercase tracking-wider ${col.color}`}>
                      {col.label}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white font-bold font-mono">
                      {cards.length}
                    </span>
                  </div>

                  {/* Cards inside column */}
                  <div className="space-y-3">
                    {cards.length === 0 ? (
                      <div className="py-8 text-center text-[11px] text-slate-500 italic">
                        No candidates
                      </div>
                    ) : (
                      cards.map((card) => (
                        <div
                          key={card.id}
                          className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-white/20 transition-all space-y-2 text-xs shadow-md"
                        >
                          <div className="flex items-center gap-2">
                            <img
                              src={card.candidateAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop"}
                              alt={card.candidateName}
                              className="w-8 h-8 rounded-xl object-cover border border-white/20 shrink-0"
                            />
                            <div className="min-w-0">
                              <h5 className="font-bold text-white truncate text-xs">{card.candidateName}</h5>
                              <p className="text-[10px] text-slate-400 truncate">{card.jobTitle}</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[10px] pt-1">
                            <span className="font-bold text-emerald-400 font-mono">{card.matchScore}% Match</span>
                            <span className="text-slate-500 font-mono">{card.experience || "5 yrs"}</span>
                          </div>

                          {/* Quick stage transition button */}
                          <div className="pt-2 border-t border-white/5 flex justify-end gap-1">
                            {col.id === "applied" && (
                              <button
                                type="button"
                                onClick={() => handleMoveCandidate(card.id, "Under Review")}
                                className="text-[10px] text-[#38C9E8] hover:underline"
                              >
                                Review →
                              </button>
                            )}
                            {col.id === "underReview" && (
                              <button
                                type="button"
                                onClick={() => handleMoveCandidate(card.id, "Shortlisted")}
                                className="text-[10px] text-emerald-400 hover:underline"
                              >
                                Shortlist →
                              </button>
                            )}
                            {col.id === "shortlisted" && (
                              <button
                                type="button"
                                onClick={() => handleMoveCandidate(card.id, "Interview")}
                                className="text-[10px] text-[#7667FF] hover:underline"
                              >
                                Schedule Interview →
                              </button>
                            )}
                            {col.id === "interview" && (
                              <button
                                type="button"
                                onClick={() => handleMoveCandidate(card.id, "Selected")}
                                className="text-[10px] text-emerald-400 hover:underline"
                              >
                                Offer →
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
