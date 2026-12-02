import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import ApplicationTracker from "./ApplicationTracker";
import SavedJobs from "./SavedJobs";
import {
  Search,
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ArrowRight,
  Filter,
  Sparkles,
  Loader2,
  Building2,
  ExternalLink,
  Send,
} from "lucide-react";

export default function JobDiscovery({
  onNavigate,
  onSelectJobToMatch,
  initialTab = "browse",
  onTabChange,
  activeAppsCount = 0,
  savedJobsCount = 0,
  onSavedCountChange,
}) {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    if (onTabChange) onTabChange(tab);
  };
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [workMode, setWorkMode] = useState("All");
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [coverNote, setCoverNote] = useState("");
  const [applying, setApplying] = useState(false);
  const [notification, setNotification] = useState("");

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.append("query", searchQuery);
      if (workMode !== "All") params.append("workMode", workMode);

      const res = await fetch(`/api/v1/candidate/jobs?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
        if (data.jobs?.length > 0 && !selectedJob) {
          setSelectedJob(data.jobs[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [workMode]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleToggleSave = async (job) => {
    try {
      if (job.isSaved) {
        await fetch(`/api/v1/candidate/jobs/${job.id}/save`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        setJobs(jobs.map((j) => (j.id === job.id ? { ...j, isSaved: false } : j)));
      } else {
        await fetch(`/api/v1/candidate/jobs/${job.id}/save`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        setJobs(jobs.map((j) => (j.id === job.id ? { ...j, isSaved: true } : j)));
      }
      window.dispatchEvent(new CustomEvent("talentorbit_saved_jobs_updated"));
    } catch (e) {}
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!applyModalJob) return;
    setApplying(true);
    try {
      const res = await fetch(`/api/v1/candidate/jobs/${applyModalJob.id}/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ coverNote }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit application.");

      setNotification(`Application successfully submitted for ${applyModalJob.title}!`);
      setApplyModalJob(null);
      setCoverNote("");
      window.dispatchEvent(new CustomEvent("talentorbit_applications_updated"));
      setTimeout(() => setNotification(""), 4000);
      fetchJobs();
    } catch (err) {
      alert(err.message);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38C9E8]/10 border border-[#38C9E8]/30 text-xs font-semibold text-[#38C9E8] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#38C9E8]" />
              <span>Opportunities & Application Tracking</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Discover Opportunities</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Explore live requisitions, track your submitted applications, and manage saved bookmarks in one unified workspace.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-black/30 border border-white/10 self-start md:self-auto flex-wrap">
            <button
              type="button"
              onClick={() => handleSelectTab("browse")}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "browse"
                  ? "bg-gradient-to-r from-[#7667FF] to-[#38C9E8] text-slate-950 shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>All Opportunities</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab("applications")}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "applications"
                  ? "bg-gradient-to-r from-[#7667FF] to-[#38C9E8] text-slate-950 shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>My Applications</span>
              {activeAppsCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-mono rounded-full ${
                    activeTab === "applications" ? "bg-slate-950/20 text-slate-950" : "bg-white/10 text-cyan-300"
                  }`}
                >
                  {activeAppsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab("saved")}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "saved"
                  ? "bg-gradient-to-r from-[#7667FF] to-[#38C9E8] text-slate-950 shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved Jobs</span>
              {savedJobsCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-mono rounded-full ${
                    activeTab === "saved" ? "bg-slate-950/20 text-slate-950" : "bg-white/10 text-violet-300"
                  }`}
                >
                  {savedJobsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {notification && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notification}</span>
          </div>
        )}
      </div>

      {activeTab === "applications" ? (
        <ApplicationTracker onNavigate={onNavigate} />
      ) : activeTab === "saved" ? (
        <SavedJobs
          onNavigate={onNavigate}
          onCountChange={onSavedCountChange}
          onSelectJobToMatch={onSelectJobToMatch}
        />
      ) : (
        <>

      {/* Search & Filter Bar */}
      <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute inset-y-0 left-3 my-auto pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by job title, company, or technical skills..."
            className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl glass-input"
          />
        </div>

        <div className="flex items-center gap-2">
          {["All", "Remote", "Hybrid"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWorkMode(mode)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                workMode === mode
                  ? "bg-[#7667FF] text-white shadow-md"
                  : "bg-white/5 text-slate-400 hover:text-white border border-white/10"
              }`}
            >
              {mode}
            </button>
          ))}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl btn-luxury-primary text-xs font-semibold"
          >
            Filter
          </button>
        </div>
      </form>

      {/* Two Column Layout: Job Listings List + Detail Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Job Cards List */}
        <div className="lg:col-span-5 space-y-3">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading opportunities...</div>
          ) : jobs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 rounded-2xl glass-panel">
              No matching job requisitions found. Try adjusting your query or filter.
            </div>
          ) : (
            jobs.map((job) => (
              <div
                key={job.id}
                onClick={() => setSelectedJob(job)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                  selectedJob?.id === job.id
                    ? "bg-white/[0.08] border-[#38C9E8] shadow-lg shadow-[#38C9E8]/10"
                    : "bg-white/[0.03] border-white/10 hover:border-white/20 hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white hover:text-[#38C9E8] transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#38C9E8] mt-0.5">{job.company}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {job.location} • {job.workMode}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSave(job);
                      }}
                      className="p-1 text-slate-400 hover:text-amber-400"
                    >
                      {job.isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-amber-400 fill-amber-400" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                      {job.matchRate}% Match
                    </span>
                  </div>
                </div>

                <div className="text-xs font-mono font-bold text-emerald-400 mt-2">{job.salary}</div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {job.requiredSkills?.slice(0, 4).map((sk) => (
                    <span
                      key={sk}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300"
                    >
                      {sk}
                    </span>
                  ))}
                  {job.requiredSkills?.length > 4 && (
                    <span className="text-[9px] px-1 py-0.5 text-slate-500">
                      +{job.requiredSkills.length - 4}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right: Selected Job Details View */}
        <div className="lg:col-span-7">
          {selectedJob ? (
            <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-white/15 space-y-6 sticky top-24">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-[#38C9E8] uppercase tracking-wider">
                      {selectedJob.company}
                    </span>
                    <span className="text-slate-500">•</span>
                    <span className="text-xs text-slate-400">{selectedJob.employmentType || "Full-time"}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white">{selectedJob.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-300 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {selectedJob.location} ({selectedJob.workMode})
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">{selectedJob.salary}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setApplyModalJob(selectedJob)}
                    className="py-2.5 px-5 rounded-xl btn-luxury-primary text-xs font-semibold shadow-lg"
                  >
                    Apply Now
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectJobToMatch) onSelectJobToMatch(selectedJob);
                      onNavigate("job-matching");
                    }}
                    title="Deep AI Match Analysis"
                    className="py-2.5 px-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#38C9E8]"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Role Overview</h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {selectedJob.description}
                </p>
              </div>

              {/* Required Skills */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Required Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedJob.requiredSkills?.map((sk) => (
                    <span
                      key={sk}
                      className="text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[#38C9E8] font-mono"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Preferred Skills */}
              {selectedJob.preferredSkills?.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Preferred / Bonus Qualifications</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedJob.preferredSkills?.map((sk) => (
                      <span
                        key={sk}
                        className="text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300 font-mono"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Requisition Meta */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span>Posted: {selectedJob.postedDate}</span>
                <span>Active Openings: {selectedJob.openings || 1}</span>
                <span>Applicants: {selectedJob.applicantsCount || 0}</span>
              </div>
            </div>
          ) : (
            <div className="h-64 rounded-3xl glass-panel flex items-center justify-center text-xs text-slate-400">
              Select a job listing to view complete requirements.
            </div>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {applyModalJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl glass-panel p-6 border border-white/20 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Apply to {applyModalJob.title}</h3>
            <p className="text-xs text-slate-300">
              Your profile, latest ATS resume, and contact information will be submitted to {applyModalJob.company}.
            </p>

            <form onSubmit={handleApply} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Cover Note / Pitch (Optional)
                </label>
                <textarea
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Share why your background is a great fit for this position..."
                  className="w-full p-2.5 text-xs rounded-xl glass-input"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyModalJob(null)}
                  className="flex-1 py-2.5 rounded-xl border border-white/10 bg-white/5 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="flex-1 py-2.5 rounded-xl btn-luxury-primary text-xs font-semibold"
                >
                  {applying ? "Submitting..." : "Confirm Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
