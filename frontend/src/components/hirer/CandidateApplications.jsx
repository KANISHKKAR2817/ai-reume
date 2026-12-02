import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  XCircle,
  Eye,
  MessageSquare,
  Sparkles,
  ChevronDown,
  Loader2,
  GitCompare,
} from "lucide-react";

export default function CandidateApplications({ onNavigate }) {
  const { token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedApp, setSelectedApp] = useState(null);
  const [recruiterNote, setRecruiterNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/hirer/applications/all", {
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

  const handleUpdateStatus = async (appId, newStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/v1/hirer/applications/${appId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus, note: recruiterNote }),
      });
      if (res.ok) {
        setApplications(applications.map((a) => (a.id === appId ? { ...a, status: newStatus, recruiterNotes: recruiterNote || a.recruiterNotes } : a)));
        if (selectedApp?.id === appId) {
          setSelectedApp({ ...selectedApp, status: newStatus, recruiterNotes: recruiterNote || selectedApp.recruiterNotes });
        }
        setRecruiterNote("");
      }
    } catch (e) {
      alert("Error updating status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filtered = applications.filter((app) => {
    const matchesSearch =
      app.candidateName?.toLowerCase().includes(search.toLowerCase()) ||
      app.jobTitle?.toLowerCase().includes(search.toLowerCase()) ||
      app.skills?.some((s) => s.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === "all" || app.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7667FF]/10 border border-[#7667FF]/30 text-xs font-semibold text-[#A78BFA] mb-2">
              <Users className="w-3.5 h-3.5 text-[#7667FF]" />
              <span>Applicant Intelligence Pipeline</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Candidate Application Management</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Review inbound technical resumes, record recruiter notes, and advance candidates through interview milestones.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("comparison")}
              className="py-2.5 px-3.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition-all flex items-center gap-1.5"
            >
              <GitCompare className="w-3.5 h-3.5 text-[#38C9E8]" />
              <span>Compare Top Candidates</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute inset-y-0 left-3 my-auto pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate name, role, or skills..."
            className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl glass-input"
          />
        </div>

        <div className="flex items-center gap-2">
          {["all", "applied", "under review", "shortlisted", "interview"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                statusFilter === st
                  ? "bg-[#7667FF] text-white shadow-md"
                  : "bg-white/5 text-slate-400 hover:text-white border border-white/10"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Applications Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading applicants...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-xs text-slate-400 rounded-3xl glass-panel border border-white/10">
          No candidate applications found matching this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <div
              key={app.id}
              className="p-6 rounded-3xl glass-card-interactive border border-white/15 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={app.candidateAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop"}
                    alt={app.candidateName}
                    className="w-12 h-12 rounded-2xl object-cover border border-white/20 shadow-md"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white">{app.candidateName}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                        {app.matchScore || 95}% AI Match
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Applied for: <strong className="text-white">{app.jobTitle}</strong> ({app.experience || "5+ yrs"})
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {app.candidateEmail} • Applied {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Status Badge + Change Quick Action */}
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-xs px-3 py-1 rounded-xl bg-[#7667FF]/20 text-[#A78BFA] border border-[#7667FF]/30 font-bold">
                    {app.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedApp(selectedApp?.id === app.id ? null : app)}
                    className="py-1.5 px-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 transition-colors"
                  >
                    {selectedApp?.id === app.id ? "Hide Details" : "Evaluate Dossier"}
                  </button>
                </div>
              </div>

              {/* Skills Chips */}
              <div className="flex flex-wrap gap-1.5">
                {app.skills?.map((sk) => (
                  <span
                    key={sk}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300 font-mono"
                  >
                    {sk}
                  </span>
                ))}
              </div>

              {/* Recruiter Notes if present */}
              {app.recruiterNotes && (
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-slate-300">
                  <span className="font-bold text-[#38C9E8] mr-1.5">Recruiter Note:</span>
                  <span>{app.recruiterNotes}</span>
                </div>
              )}

              {/* Expanded Evaluation & Action Drawer */}
              {selectedApp?.id === app.id && (
                <div className="pt-4 border-t border-white/10 space-y-4 animate-fadeIn">
                  {app.coverNote && (
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
                      <span className="font-bold text-white block mb-1">Candidate Cover Note:</span>
                      <p className="text-slate-300 leading-relaxed">{app.coverNote}</p>
                    </div>
                  )}

                  {/* Move Status Action Bar */}
                  <div className="p-4 rounded-2xl bg-[#101629] border border-white/10 space-y-3">
                    <span className="text-xs font-bold text-white uppercase tracking-wider block">
                      Advance Candidate Stage:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {["Under Review", "Shortlisted", "Interview", "Selected", "Rejected"].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleUpdateStatus(app.id, st)}
                          disabled={updatingStatus}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                            app.status === st
                              ? "bg-white text-slate-900 shadow"
                              : "bg-white/5 text-slate-300 hover:text-white border border-white/10"
                          }`}
                        >
                          Move to {st}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <input
                        type="text"
                        value={recruiterNote}
                        onChange={(e) => setRecruiterNote(e.target.value)}
                        placeholder="Add internal recruiter feedback notes..."
                        className="flex-1 px-3 py-1.5 text-xs rounded-xl glass-input"
                      />
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(app.id, app.status)}
                        disabled={!recruiterNote.trim()}
                        className="px-4 py-1.5 rounded-xl bg-[#38C9E8] hover:bg-[#0EA5E9] text-[#080B16] text-xs font-bold"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
