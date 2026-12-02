import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  FileSearch,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Award,
  Loader2,
  ChevronRight,
  Filter,
} from "lucide-react";

export default function AIScreening({ initialJobId = null, onNavigate }) {
  const { token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId || "job-1");
  const [screeningReport, setScreeningReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await fetch("/api/v1/hirer/jobs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setJobs(data.jobs || []);
          if (!initialJobId && data.jobs?.length > 0) {
            setSelectedJobId(data.jobs[0].id);
          }
        }
      } catch (e) {}
    }
    loadJobs();
  }, [token]);

  const handleRunScreening = async (jobIdToScreen) => {
    const targetId = jobIdToScreen || selectedJobId;
    if (!targetId) return;

    setLoading(true);
    setScreeningReport(null);
    try {
      const res = await fetch(`/api/v1/hirer/screening/${targetId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setScreeningReport(data.report);
      }
    } catch (e) {
      alert("Screening execution error.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedJobId) {
      handleRunScreening(selectedJobId);
    }
  }, [selectedJobId]);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38C9E8]/10 border border-[#38C9E8]/30 text-xs font-semibold text-[#38C9E8] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#38C9E8]" />
              <span>Multi-Dimensional Evidence Scoring</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">AI Bulk Resume Screening</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Audit applicant pools across skill coverage, experience relevance, and project credentials.
            </p>
          </div>

          <div className="w-full sm:w-64">
            <label className="block text-[11px] font-medium uppercase text-slate-400 mb-1">Select Requisition</label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl glass-input bg-[#101629]"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.applicantsCount || 0} applicants)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#38C9E8]" />
          <span>Evaluating candidate evidence with Gemini Multimodal Screening...</span>
        </div>
      ) : screeningReport ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-[#7667FF]" />
              <span>
                Screening Results for {screeningReport.jobTitle} ({screeningReport.evaluations?.length} evaluated)
              </span>
            </h3>
            <button
              type="button"
              onClick={() => handleRunScreening(selectedJobId)}
              className="text-xs text-[#38C9E8] hover:underline font-semibold"
            >
              Re-run Evaluation
            </button>
          </div>

          <div className="space-y-4">
            {screeningReport.evaluations?.map((cand) => (
              <div
                key={cand.candidateId}
                className="p-6 rounded-3xl glass-card-interactive border border-white/15 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h4 className="text-base font-bold text-white">{cand.candidateName}</h4>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                        {cand.overallMatch}% Match
                      </span>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#7667FF]/20 text-[#A78BFA] border border-[#7667FF]/30 font-semibold">
                        {cand.recommendation}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {cand.recruiterSummary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate("pipeline")}
                    className="py-1.5 px-3 rounded-xl btn-luxury-primary text-xs font-semibold self-start sm:self-auto shrink-0"
                  >
                    View in Pipeline
                  </button>
                </div>

                {/* Dimension Scores Grid */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
                    <div className="text-[10px] text-slate-400 uppercase">Skill Coverage</div>
                    <div className="text-base font-black text-[#38C9E8] mt-0.5">
                      {cand.dimensionScores?.skillCoverage}%
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
                    <div className="text-[10px] text-slate-400 uppercase">Experience Depth</div>
                    <div className="text-base font-black text-white mt-0.5">
                      {cand.dimensionScores?.experienceDepth}%
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
                    <div className="text-[10px] text-slate-400 uppercase">Project Fit</div>
                    <div className="text-base font-black text-[#7667FF] mt-0.5">
                      {cand.dimensionScores?.projectRelevance}%
                    </div>
                  </div>
                </div>

                {/* Evidence & Gaps Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                    <span className="font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Matching Evidence:</span>
                    </span>
                    <ul className="space-y-1 text-slate-300 pl-4 list-disc">
                      {cand.matchingEvidence?.map((ev, i) => (
                        <li key={i}>{ev}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1">
                    <span className="font-bold text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Interview Probe Gaps:</span>
                    </span>
                    <ul className="space-y-1 text-slate-300 pl-4 list-disc">
                      {cand.potentialGaps?.map((gap, i) => (
                        <li key={i}>{gap}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
