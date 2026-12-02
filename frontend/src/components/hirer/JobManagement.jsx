import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Briefcase,
  PlusCircle,
  Users,
  Sparkles,
  Trash2,
  PauseCircle,
  PlayCircle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ChevronRight,
  Filter,
} from "lucide-react";

export default function JobManagement({ onNavigate, onSelectJobToScreen }) {
  const { token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/hirer/jobs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [token]);

  const handleToggleStatus = async (jobId, currentStatus) => {
    const nextStatus = currentStatus === "published" ? "paused" : "published";
    try {
      const res = await fetch(`/api/v1/hirer/jobs/${jobId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setJobs(jobs.map((j) => (j.id === jobId ? { ...j, status: nextStatus } : j)));
      }
    } catch (e) {}
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job requisition? This action cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/hirer/jobs/${jobId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setJobs(jobs.filter((j) => j.id !== jobId));
      }
    } catch (e) {}
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38C9E8]/10 border border-[#38C9E8]/30 text-xs font-semibold text-[#38C9E8] mb-2">
              <Briefcase className="w-3.5 h-3.5 text-[#38C9E8]" />
              <span>Requisition Portfolio</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Job Requisition Management</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Publish, pause, or screen candidates across your active technical openings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("create-job")}
            className="py-2.5 px-4 rounded-xl btn-luxury-primary text-xs font-semibold flex items-center gap-2 shadow-lg self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Opening</span>
          </button>
        </div>
      </div>

      {/* Requisitions Table */}
      <div className="rounded-3xl border border-white/10 glass-panel overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading requisitions...</div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 space-y-3">
            <p>No job requisitions created yet.</p>
            <button
              type="button"
              onClick={() => onNavigate("create-job")}
              className="py-2 px-4 rounded-xl btn-luxury-primary text-xs font-semibold"
            >
              Post First Requisition
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 uppercase text-slate-400 font-semibold border-b border-white/10">
                <tr>
                  <th className="p-4">Requisition Title</th>
                  <th className="p-4">Location & Mode</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Applicants</th>
                  <th className="p-4">AI Screening</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-white text-sm">{job.title}</div>
                      <div className="text-[11px] text-[#38C9E8] font-mono mt-0.5">{job.salary}</div>
                    </td>
                    <td className="p-4 text-slate-400">
                      {job.location} ({job.workMode || "Hybrid"})
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                          job.status === "published"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => onNavigate("applications")}
                        className="font-bold text-white hover:text-[#38C9E8] underline flex items-center gap-1"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{job.applicantsCount || 0} candidates</span>
                      </button>
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectJobToScreen) onSelectJobToScreen(job.id);
                          onNavigate("screening");
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#38C9E8]/10 hover:bg-[#38C9E8]/20 text-[#38C9E8] border border-[#38C9E8]/30 font-semibold flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>AI Bulk Screen</span>
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(job.id, job.status)}
                          title={job.status === "published" ? "Pause Requisition" : "Publish Requisition"}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                        >
                          {job.status === "published" ? (
                            <PauseCircle className="w-4 h-4 text-amber-400" />
                          ) : (
                            <PlayCircle className="w-4 h-4 text-emerald-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(job.id)}
                          title="Delete Requisition"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
