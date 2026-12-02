import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  MapPin,
  Trash2,
  ArrowRight,
  Sparkles,
  Search,
  Building2,
  DollarSign,
  Clock,
  CheckCircle2,
  ExternalLink,
  X,
  ChevronRight,
  Filter,
  Award,
  Send,
  Zap,
  Check,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

export default function SavedJobs({ onNavigate, onCountChange, onSelectJobToMatch }) {
  const { user, token } = useAuth();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest"); // "newest" | "match" | "salary"

  // Drawer & Modal States
  const [selectedJobForDrawer, setSelectedJobForDrawer] = useState(null);
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [coverNote, setCoverNote] = useState("");
  const [submittingApply, setSubmittingApply] = useState(false);
  const [generatingPitch, setGeneratingPitch] = useState(false);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = "success") => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchSaved = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [savedRes, appsRes] = await Promise.all([
        fetch("/api/v1/candidate/jobs/saved/all", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/v1/candidate/applications", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (savedRes.ok) {
        const data = await savedRes.json();
        const jobs = data.savedJobs || [];
        setSavedJobs(jobs);
        if (onCountChange) onCountChange(jobs.length);
      }

      if (appsRes.ok) {
        const appsData = await appsRes.json();
        const appliedIds = new Set((appsData.applications || []).map((a) => a.jobId));
        setAppliedJobIds(appliedIds);
      }
    } catch (e) {
      console.error("Failed to load saved positions:", e);
    } finally {
      setLoading(false);
    }
  }, [token, onCountChange]);

  useEffect(() => {
    fetchSaved();

    const handleSavedUpdated = () => fetchSaved();
    window.addEventListener("talentorbit_saved_jobs_updated", handleSavedUpdated);
    return () => {
      window.removeEventListener("talentorbit_saved_jobs_updated", handleSavedUpdated);
    };
  }, [fetchSaved]);

  // Remove Bookmark
  const handleRemoveBookmark = async (e, jobId, jobTitle) => {
    if (e) e.stopPropagation();
    try {
      await fetch(`/api/v1/candidate/jobs/${jobId}/save`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const updated = savedJobs.filter((j) => j.id !== jobId);
      setSavedJobs(updated);
      if (onCountChange) onCountChange(updated.length);

      if (selectedJobForDrawer && selectedJobForDrawer.id === jobId) {
        setSelectedJobForDrawer(null);
      }

      window.dispatchEvent(new CustomEvent("talentorbit_saved_jobs_updated"));
      showToast(`Removed "${jobTitle || "Job"}" from bookmarks`, "info");
    } catch (e) {
      showToast("Failed to remove bookmark", "error");
    }
  };

  // Submit Job Application
  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!applyModalJob) return;

    setSubmittingApply(true);
    try {
      const res = await fetch(`/api/v1/candidate/jobs/${applyModalJob.id}/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          coverNote,
          resumeSummary: user?.profile?.headline || "Experienced Technical Candidate",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit application.");
      }

      setAppliedJobIds((prev) => new Set([...prev, applyModalJob.id]));
      window.dispatchEvent(new CustomEvent("talentorbit_applications_updated"));
      showToast(`Application successfully sent to ${applyModalJob.company}!`, "success");
      setApplyModalJob(null);
      setCoverNote("");
    } catch (err) {
      showToast(err.message || "Error submitting application", "error");
    } finally {
      setSubmittingApply(false);
    }
  };

  // Generate AI Pitch helper
  const handleGenerateAIPitch = () => {
    if (!applyModalJob) return;
    setGeneratingPitch(true);
    setTimeout(() => {
      const candidateName = user?.fullName || "Candidate";
      const userSkills = user?.profile?.skills?.slice(0, 3).join(", ") || "Full-Stack Architecture & AI Systems";
      const note = `Hello ${applyModalJob.company} Hiring Team,\n\nI am thrilled to apply for the ${applyModalJob.title} opening. With hands-on expertise in ${userSkills}, I have designed and delivered low-latency distributed platforms and agentic workflows that align directly with this role's mission.\n\nMy background and verified ATS track record make me confident I can drive high velocity for your engineering squads from day one. I would love the opportunity to discuss how my skill set can accelerate your trajectory.\n\nBest regards,\n${candidateName}`;
      setCoverNote(note);
      setGeneratingPitch(false);
    }, 450);
  };

  // Filtered and Sorted Jobs
  const filteredJobs = useMemo(() => {
    let result = [...savedJobs];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (j) =>
          j.title?.toLowerCase().includes(q) ||
          j.company?.toLowerCase().includes(q) ||
          j.location?.toLowerCase().includes(q) ||
          j.requiredSkills?.some((s) => s.toLowerCase().includes(q))
      );
    }

    if (workModeFilter !== "All") {
      result = result.filter(
        (j) => j.workMode?.toLowerCase() === workModeFilter.toLowerCase()
      );
    }

    if (sortBy === "match") {
      result.sort((a, b) => (b.matchRate || 85) - (a.matchRate || 85));
    } else if (sortBy === "salary") {
      result.sort((a, b) => (b.salaryRange?.max || 0) - (a.salaryRange?.max || 0));
    } else {
      // newest saved first
      result.sort((a, b) => new Date(b.savedAt || 0) - new Date(a.savedAt || 0));
    }

    return result;
  }, [savedJobs, searchQuery, workModeFilter, sortBy]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fadeIn select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900/95 dark:bg-[#0E1528]/95 border border-slate-700 dark:border-cyan-500/30 text-white text-xs font-semibold shadow-2xl backdrop-blur-xl animate-bounce">
          {toastMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0" />
          )}
          <span>{toastMessage.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border border-indigo-500/25 dark:border-white/[0.08] shadow-xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-[11px] font-mono font-semibold text-cyan-300">
              <Bookmark className="w-3.5 h-3.5 text-cyan-400" />
              <span>Career Trajectory Vault</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Saved Opportunities</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                {savedJobs.length} Bookmarked
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Curate target high-gravity positions, evaluate ATS compatibility vectors, and submit direct verified applications whenever you are ready.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => onNavigate("find-jobs")}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-semibold shadow-[0_0_20px_rgba(99,102,241,0.35)] flex items-center gap-2 transition-all cursor-pointer group"
            >
              <span>Explore More Openings</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Search, WorkMode Filter & Sort Controls */}
      <div className="p-4 rounded-2xl bg-white/70 dark:bg-[#0B1020]/70 backdrop-blur-xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute inset-y-0 left-3.5 my-auto pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved positions by role, company, or tech stack..."
            className="w-full pl-10 pr-4 py-2 rounded-xl text-xs sm:text-[13px] bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-3 my-auto text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {["All", "Remote", "Hybrid", "Onsite"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWorkModeFilter(mode)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                workModeFilter === mode
                  ? "bg-indigo-500/20 text-indigo-600 dark:text-cyan-300 border border-indigo-500/30 dark:border-cyan-400/30 font-semibold shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-mono text-slate-400 hidden lg:inline">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest Bookmarked</option>
            <option value="match">Highest Match Score</option>
            <option value="salary">Compensation Tier</option>
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="p-16 text-center space-y-3 rounded-3xl bg-white/50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06]">
          <div className="w-8 h-8 mx-auto rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-xs font-mono text-slate-400">Calibrating saved opportunity vault...</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="p-12 sm:p-16 text-center space-y-4 rounded-3xl bg-white/60 dark:bg-[#0B1020]/60 backdrop-blur-xl border border-dashed border-slate-300 dark:border-white/10">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 dark:text-cyan-400 flex items-center justify-center shadow-inner">
            <Bookmark className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {searchQuery ? "No matching saved positions" : "No bookmarked positions yet"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {searchQuery
                ? `No bookmarked positions match "${searchQuery}". Try adjusting your keywords or clearing the filter.`
                : "Browse verified opportunities and click the bookmark icon to save roles for quick reference and application."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (searchQuery) setSearchQuery("");
              else onNavigate("find-jobs");
            }}
            className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-semibold shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
          >
            {searchQuery ? (
              <span>Clear Search Query</span>
            ) : (
              <>
                <Briefcase className="w-4 h-4" />
                <span>Discover Opportunities</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
          {filteredJobs.map((job) => {
            const hasApplied = appliedJobIds.has(job.id);
            const matchScore = job.matchRate || job.match || 86;

            return (
              <div
                key={job.id}
                onClick={() => setSelectedJobForDrawer(job)}
                className="group relative p-5 rounded-3xl bg-white/80 dark:bg-[#0E1424]/80 backdrop-blur-xl border border-slate-200/90 dark:border-white/[0.08] hover:border-cyan-400/40 dark:hover:border-cyan-400/40 shadow-sm hover:shadow-[0_8px_30px_rgba(34,211,238,0.12)] transition-all duration-200 flex flex-col justify-between cursor-pointer"
              >
                {/* Top Row: Company Avatar + Remove Bookmark */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-violet-500/15 to-cyan-500/20 border border-indigo-400/30 flex items-center justify-center font-display font-bold text-sm text-indigo-600 dark:text-cyan-300 shrink-0 shadow-xs">
                        {(job.company || "Company").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate flex items-center gap-1.5">
                          <span>{job.company}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-400" />
                          <span className="text-cyan-600 dark:text-cyan-400 font-mono text-[11px]">
                            {job.department || "Engineering"}
                          </span>
                        </p>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-cyan-500 dark:group-hover:text-cyan-400 transition-colors">
                          {job.title}
                        </h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleRemoveBookmark(e, job.id, job.title)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                      title="Remove from saved jobs"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Badges Row: Location, WorkMode, Compensation */}
                  <div className="flex flex-wrap items-center gap-2 mt-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.04] text-[11px] font-medium text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-white/[0.06]">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{job.location}</span>
                    </span>

                    <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-[10.5px] font-mono font-medium border border-indigo-500/20">
                      {job.workMode || "Remote"}
                    </span>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-mono font-bold border border-emerald-500/20">
                      {job.salary || "$160,000 – $210,000"}
                    </span>
                  </div>

                  {/* Match Score Indicator */}
                  <div className="mt-4 p-2.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Semantic Fit</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono font-bold text-cyan-500 dark:text-cyan-400">{matchScore}%</span>
                      <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                          style={{ width: `${matchScore}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Skills preview tags */}
                  {job.requiredSkills && job.requiredSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {job.requiredSkills.slice(0, 3).map((sk) => (
                        <span
                          key={sk}
                          className="px-2 py-0.5 rounded-md text-[10.5px] font-mono bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border border-slate-200/50 dark:border-white/[0.05]"
                        >
                          {sk}
                        </span>
                      ))}
                      {job.requiredSkills.length > 3 && (
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono text-slate-400">
                          +{job.requiredSkills.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedJobForDrawer(job);
                    }}
                    className="flex-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-white/10 hover:border-cyan-400/40 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all text-center cursor-pointer"
                  >
                    View Details
                  </button>

                  {hasApplied ? (
                    <div className="flex-1 py-2 px-3 rounded-xl bg-emerald-500/15 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-1.5 border border-emerald-500/30">
                      <Check className="w-3.5 h-3.5" />
                      <span>Applied</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setApplyModalJob(job);
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer group"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== QUICK APPLY MODAL ==================== */}
      {applyModalJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-xl rounded-3xl bg-slate-900 border border-slate-700 dark:border-white/15 p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider">
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Verified Application</span>
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{applyModalJob.title}</h3>
                <p className="text-xs text-slate-400">
                  {applyModalJob.company} • {applyModalJob.location} ({applyModalJob.workMode})
                </p>
              </div>

              <button
                type="button"
                onClick={() => setApplyModalJob(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile & ATS Readiness Preview */}
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-white shadow-xs">
                  {user?.fullName?.slice(0, 2).toUpperCase() || "ME"}
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{user?.fullName || "Candidate"}</p>
                  <p className="text-[11px] text-slate-400 font-mono">ATS Ready: {user?.profile?.atsScore || 94}% Score</p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-xl text-xs font-mono font-bold bg-cyan-400/15 text-cyan-300 border border-cyan-400/30">
                {applyModalJob.matchRate || 86}% Fit
              </span>
            </div>

            {/* Cover Note Section with AI Pitch Generator */}
            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-200">Personalized Pitch / Cover Note</label>
                  <button
                    type="button"
                    onClick={handleGenerateAIPitch}
                    disabled={generatingPitch}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{generatingPitch ? "Synthesizing Pitch..." : "Generate AI Pitch"}</span>
                  </button>
                </div>

                <textarea
                  rows={5}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Introduce your relevant accomplishments or click 'Generate AI Pitch' for a tailored technical introduction..."
                  className="w-full p-3 rounded-2xl bg-black/40 border border-white/10 text-xs sm:text-[13px] text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30 transition-all resize-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyModalJob(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 hover:bg-white/5 transition-all cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submittingApply}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-semibold shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submittingApply ? (
                    <>
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Transmitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Application</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== JOB DETAILS DRAWER ==================== */}
      {selectedJobForDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl h-full bg-slate-900 border-l border-white/10 p-6 sm:p-8 overflow-y-auto space-y-6 shadow-2xl flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[10.5px] font-mono uppercase font-bold bg-cyan-400/10 text-cyan-300 border border-cyan-400/25">
                      {selectedJobForDrawer.workMode || "Remote"}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {selectedJobForDrawer.department || "Engineering"}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight">{selectedJobForDrawer.title}</h2>
                  <p className="text-sm font-semibold text-cyan-400">{selectedJobForDrawer.company}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedJobForDrawer(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                  <p className="text-[11px] font-mono text-slate-400">Compensation</p>
                  <p className="text-sm font-bold text-emerald-400 font-mono mt-0.5">
                    {selectedJobForDrawer.salary || "$175,000 – $220,000"}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                  <p className="text-[11px] font-mono text-slate-400">Location</p>
                  <p className="text-sm font-bold text-white mt-0.5 truncate">{selectedJobForDrawer.location}</p>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">About the Position</h4>
                <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                  {selectedJobForDrawer.description ||
                    "Lead the engineering and deployment of mission-critical architecture. Collaborate with product design and machine learning teams to ship scalable, high-throughput cloud microservices."}
                </p>
              </div>

              {/* Responsibilities */}
              {selectedJobForDrawer.responsibilities && selectedJobForDrawer.responsibilities.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">Key Responsibilities</h4>
                  <ul className="space-y-2">
                    {selectedJobForDrawer.responsibilities.map((resp, i) => (
                      <li key={i} className="text-xs sm:text-[13px] text-slate-300 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Required Qualifications & Skills */}
              <div className="space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">Required Stack & Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedJobForDrawer.requiredSkills || ["TypeScript", "Next.js", "Python", "Vector DBs"]).map((sk) => (
                    <span
                      key={sk}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/25"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="pt-6 border-t border-white/10 flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => handleRemoveBookmark(e, selectedJobForDrawer.id, selectedJobForDrawer.title)}
                className="py-2.5 px-4 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove Bookmark</span>
              </button>

              {appliedJobIds.has(selectedJobForDrawer.id) ? (
                <div className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-2 border border-emerald-500/30">
                  <Check className="w-4 h-4" />
                  <span>Application Submitted</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const job = selectedJobForDrawer;
                    setSelectedJobForDrawer(null);
                    setApplyModalJob(job);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-semibold shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Apply to Position</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
