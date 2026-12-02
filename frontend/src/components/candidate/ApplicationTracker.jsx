import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  FolderGit2,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Building2,
  MapPin,
} from "lucide-react";

export default function ApplicationTracker({ onNavigate }) {
  const { token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // "all" | "active" | "interview"
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/candidate/applications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setApplications(data.applications || []);
      }
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [token]);

  const handleWithdraw = async (appId) => {
    if (!window.confirm("Are you sure you wish to withdraw this application?")) return;
    try {
      const res = await fetch(`/api/v1/candidate/applications/${appId}/withdraw`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchApplications();
      }
    } catch (e) {
      alert("Error withdrawing application.");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Shortlisted":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
      case "Interview":
        return "bg-[#38C9E8]/20 text-[#38C9E8] border-[#38C9E8]/30";
      case "Selected":
        return "bg-purple-500/20 text-purple-300 border-purple-500/30";
      case "Under Review":
        return "bg-[#7667FF]/20 text-[#A78BFA] border-[#7667FF]/30";
      case "Rejected":
        return "bg-red-500/20 text-red-300 border-red-500/30";
      case "Withdrawn":
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
      default:
        return "bg-blue-500/20 text-blue-300 border-blue-500/30";
    }
  };

  const filtered = applications.filter((app) => {
    if (filter === "active") return app.status !== "Rejected" && app.status !== "Withdrawn";
    if (filter === "interview") return app.status === "Interview";
    return true;
  });

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7667FF]/10 border border-[#7667FF]/30 text-xs font-semibold text-[#A78BFA] mb-2">
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>Real-Time Requisition Tracker</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Application Pipeline & Decisions</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Track the live recruiter status of your job submissions, upcoming interview rounds, and recruiter notes.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/30 border border-white/10 text-xs self-start sm:self-auto">
            {["all", "active", "interview"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition-all ${
                  filter === f ? "bg-[#7667FF] text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading your applications...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-xs text-slate-400 rounded-3xl glass-panel border border-white/10">
          No applications found for this filter. Browse opportunities to submit your first application.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <div
              key={app.id}
              className="p-6 rounded-3xl glass-card-interactive border border-white/15 space-y-4 relative"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">{app.jobTitle}</h3>
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border ${getStatusBadge(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#38C9E8] mt-0.5">{app.company}</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Applied {new Date(app.appliedAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Status Timeline History */}
              {app.statusHistory?.length > 0 && (
                <div className="p-3 rounded-2xl bg-black/30 border border-white/5 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Status Progression:
                  </span>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {app.statusHistory.map((step, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-white font-medium">
                          {step.status}
                        </span>
                        {idx < app.statusHistory.length - 1 && (
                          <span className="text-slate-600">→</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recruiter Notes or Interview Details */}
              {app.recruiterNotes && (
                <div className="p-3 rounded-xl bg-[#38C9E8]/10 border border-[#38C9E8]/20 text-xs text-slate-200">
                  <span className="font-bold text-[#38C9E8] mr-1">Recruiter Update:</span>
                  <span>{app.recruiterNotes}</span>
                </div>
              )}

              {/* Actions Footer */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-400">
                  <span>Match Score: <strong className="text-white">{app.matchScore}%</strong></span>
                  <span>•</span>
                  <span>ATS Score: <strong className="text-white">{app.atsScore}%</strong></span>
                </div>

                {app.status !== "Withdrawn" && app.status !== "Rejected" && (
                  <button
                    type="button"
                    onClick={() => handleWithdraw(app.id)}
                    className="text-xs text-slate-500 hover:text-red-400 transition-colors"
                  >
                    Withdraw Application
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
