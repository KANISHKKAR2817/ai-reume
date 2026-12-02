import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Video,
  CheckCircle2,
  Sparkles,
  User,
  Briefcase,
  FileText,
  Star,
  Plus,
  Send,
  X,
  AlertCircle,
  HelpCircle,
  Award
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function InterviewIntelligence() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  // Scheduling Modal State
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [schedulingForm, setSchedulingForm] = useState({
    candidateId: "",
    candidateName: "",
    jobId: "",
    applicationId: "",
    date: "",
    time: "14:00",
    duration: "45 minutes",
    type: "Technical & System Architecture",
    notes: ""
  });
  const [scheduleLoading, setScheduleLoading] = useState(false);

  // AI Kit State
  const [showKitModal, setShowKitModal] = useState(false);
  const [kitLoading, setKitLoading] = useState(false);
  const [currentKit, setCurrentKit] = useState(null);

  // Scorecard State
  const [showScorecardModal, setShowScorecardModal] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [scorecardForm, setScorecardForm] = useState({
    technicalScore: 85,
    problemSolvingScore: 80,
    communicationScore: 90,
    recommendation: "Strong Hire",
    feedback: "",
    strengthsObserved: "",
    areasForGrowth: ""
  });
  const [scorecardLoading, setScorecardLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const { token } = useAuth();

  useEffect(() => {
    if (token) fetchInterviewsAndApps();
  }, [token]);

  const fetchInterviewsAndApps = async () => {
    setLoading(true);
    try {
      const [intRes, appRes] = await Promise.all([
        fetch("/api/v1/hirer/interviews", { credentials: "include", headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/v1/hirer/applications/all", { credentials: "include", headers: { Authorization: `Bearer ${token}` } })
      ]);
      const intData = await intRes.json();
      const appData = await appRes.json();

      if (intData.interviews) setInterviews(intData.interviews);
      if (appData.applications) setApplications(appData.applications);
    } catch (err) {
      console.error("Failed to load interviews:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSchedule = (app = null) => {
    if (app) {
      setSchedulingForm({
        candidateId: app.candidateId,
        candidateName: app.candidateName,
        jobId: app.jobId,
        applicationId: app.id,
        date: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
        time: "15:00",
        duration: "45 minutes",
        type: "Technical Evaluation",
        notes: `Focusing on ${app.jobTitle} core proficiencies and portfolio.`
      });
    } else {
      const firstApp = applications[0];
      setSchedulingForm({
        candidateId: firstApp ? firstApp.candidateId : "cand-default",
        candidateName: firstApp ? firstApp.candidateName : "Alex Mercer",
        jobId: firstApp ? firstApp.jobId : "job-1",
        applicationId: firstApp ? firstApp.id : "",
        date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
        time: "14:00",
        duration: "45 minutes",
        type: "Technical Architecture",
        notes: ""
      });
    }
    setShowScheduleModal(true);
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setScheduleLoading(true);
    try {
      const res = await fetch("/api/v1/hirer/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(schedulingForm)
      });
      const data = await res.json();
      if (res.ok) {
        setStatusMessage("✅ Interview scheduled successfully! Candidate notified.");
        setShowScheduleModal(false);
        fetchInterviewsAndApps();
        setTimeout(() => setStatusMessage(""), 4000);
      } else {
        alert(data.error || "Failed to schedule interview.");
      }
    } catch (err) {
      alert("Error scheduling interview: " + err.message);
    } finally {
      setScheduleLoading(false);
    }
  };

  const handleGenerateKit = async (intItem) => {
    setSelectedInterview(intItem);
    setShowKitModal(true);
    setKitLoading(true);
    try {
      const res = await fetch("/api/v1/hirer/interviews/generate-kit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          candidateName: intItem.candidateName,
          jobTitle: intItem.jobTitle,
          candidateSkills: ["React", "TypeScript", "Node.js", "System Design", "Cloud Services"]
        })
      });
      const data = await res.json();
      setCurrentKit(data);
    } catch (err) {
      console.error("Kit generation failed:", err);
    } finally {
      setKitLoading(false);
    }
  };

  const handleOpenScorecard = (intItem) => {
    setSelectedInterview(intItem);
    if (intItem.scorecard) {
      setScorecardForm({
        technicalScore: intItem.scorecard.technicalScore || 85,
        problemSolvingScore: intItem.scorecard.problemSolvingScore || 80,
        communicationScore: intItem.scorecard.communicationScore || 90,
        recommendation: intItem.scorecard.recommendation || "Strong Hire",
        feedback: intItem.scorecard.feedback || "",
        strengthsObserved: intItem.scorecard.strengthsObserved || "",
        areasForGrowth: intItem.scorecard.areasForGrowth || ""
      });
    } else {
      setScorecardForm({
        technicalScore: 85,
        problemSolvingScore: 80,
        communicationScore: 90,
        recommendation: "Strong Hire",
        feedback: "Demonstrated clear architectural vision and clean code principles.",
        strengthsObserved: "Crisp communication, deep JavaScript engine understanding.",
        areasForGrowth: "Could expand on high-availability distributed failover nuances."
      });
    }
    setShowScorecardModal(true);
  };

  const handleSaveScorecard = async (e) => {
    e.preventDefault();
    setScorecardLoading(true);
    try {
      const res = await fetch(`/api/v1/hirer/interviews/${selectedInterview.id}/scorecard`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          scorecard: {
            ...scorecardForm,
            evaluatedAt: new Date().toISOString()
          }
        })
      });
      if (res.ok) {
        setStatusMessage("✅ Candidate scorecard and assessment recorded.");
        setShowScorecardModal(false);
        fetchInterviewsAndApps();
        setTimeout(() => setStatusMessage(""), 4000);
      }
    } catch (err) {
      alert("Error saving scorecard: " + err.message);
    } finally {
      setScorecardLoading(false);
    }
  };

  const filteredInterviews = interviews.filter((i) => {
    if (filter === "completed") return !!i.scorecard;
    if (filter === "upcoming") return !i.scorecard;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#101629]/90 to-[#18213f]/80 p-6 rounded-2xl border border-white/10 backdrop-blur-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#7667FF]/15 text-[#7667FF] border border-[#7667FF]/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Assisted Evaluation Hub
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Interview Intelligence & Scorecards</h2>
          <p className="text-sm text-slate-400 mt-1">
            Conduct rigorous, bias-reduced interviews powered by tailored Gemini kits and structured team scorecards.
          </p>
        </div>
        <button
          onClick={() => handleOpenSchedule()}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-[#7667FF] to-[#38C9E8] shadow-lg shadow-[#7667FF]/25 hover:opacity-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Schedule Interview
        </button>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          {statusMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            filter === "all" ? "bg-white/10 text-white font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          All Sessions ({interviews.length})
        </button>
        <button
          onClick={() => setFilter("upcoming")}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            filter === "upcoming" ? "bg-white/10 text-white font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          Upcoming ({interviews.filter((i) => !i.scorecard).length})
        </button>
        <button
          onClick={() => setFilter("completed")}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            filter === "completed" ? "bg-white/10 text-white font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          Completed & Scored ({interviews.filter((i) => !!i.scorecard).length})
        </button>
      </div>

      {/* Interview Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-white/5 animate-pulse border border-white/5"></div>
          ))}
        </div>
      ) : filteredInterviews.length === 0 ? (
        <div className="text-center py-16 p-8 rounded-2xl bg-[#101629]/60 border border-white/10">
          <Calendar className="w-12 h-12 text-slate-500 mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-medium text-white mb-1">No interviews scheduled yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-5">
            Coordinate interview slots with shortlisted candidates to kick off multi-stage evaluations.
          </p>
          <button
            onClick={() => handleOpenSchedule()}
            className="px-4 py-2 rounded-xl bg-[#7667FF] text-white text-xs font-medium hover:bg-[#6857f0] transition-colors"
          >
            Schedule First Interview
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredInterviews.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-[#101629]/80 border border-white/10 hover:border-[#7667FF]/40 transition-all flex flex-col justify-between group shadow-lg"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7667FF]/20 to-[#38C9E8]/20 border border-[#7667FF]/30 flex items-center justify-center text-[#7667FF] font-semibold text-sm">
                      {item.candidateName?.slice(0, 2).toUpperCase() || "CA"}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white group-hover:text-[#38C9E8] transition-colors">
                        {item.candidateName}
                      </h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Briefcase className="w-3 h-3 text-[#7667FF]" />
                        {item.jobTitle}
                      </p>
                    </div>
                  </div>
                  {item.scorecard ? (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      Scored • {item.scorecard.recommendation}
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                      Scheduled
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-black/20 border border-white/5 text-xs text-slate-300 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#38C9E8]" />
                    <span>{item.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#7667FF]" />
                    <span>{item.time} ({item.duration || "45m"})</span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2 text-slate-400">
                    <Video className="w-3.5 h-3.5 text-purple-400" />
                    <span>{item.type || "Technical Discussion"}</span>
                  </div>
                </div>

                {item.scorecard && (
                  <div className="p-3 rounded-xl bg-[#7667FF]/10 border border-[#7667FF]/20 mb-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Technical Mastery</span>
                      <span className="text-white font-semibold">{item.scorecard.technicalScore}/100</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Communication & Culture</span>
                      <span className="text-white font-semibold">{item.scorecard.communicationScore}/100</span>
                    </div>
                    {item.scorecard.feedback && (
                      <p className="text-[11px] text-slate-300 italic pt-1 border-t border-white/5">
                        "{item.scorecard.feedback}"
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                <button
                  onClick={() => handleGenerateKit(item)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#38C9E8] bg-[#38C9E8]/10 hover:bg-[#38C9E8]/20 border border-[#38C9E8]/30 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Question Kit
                </button>
                <button
                  onClick={() => handleOpenScorecard(item)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
                >
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  {item.scorecard ? "Edit Scorecard" : "Complete Scorecard"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SCHEDULE MODAL */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-[#101629] border border-white/15 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#7667FF]" />
                Schedule Candidate Interview
              </h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Select Candidate Application</label>
                <select
                  value={schedulingForm.applicationId}
                  onChange={(e) => {
                    const selApp = applications.find((a) => a.id === e.target.value);
                    if (selApp) {
                      setSchedulingForm({
                        ...schedulingForm,
                        applicationId: selApp.id,
                        candidateId: selApp.candidateId,
                        candidateName: selApp.candidateName,
                        jobId: selApp.jobId
                      });
                    }
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#7667FF]"
                >
                  {applications.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.candidateName} — {a.jobTitle}
                    </option>
                  ))}
                  {applications.length === 0 && (
                    <option value="">No applications found (will use demo profile)</option>
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={schedulingForm.date}
                    onChange={(e) => setSchedulingForm({ ...schedulingForm, date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#7667FF]"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Time</label>
                  <input
                    type="time"
                    required
                    value={schedulingForm.time}
                    onChange={(e) => setSchedulingForm({ ...schedulingForm, time: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#7667FF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Duration</label>
                  <select
                    value={schedulingForm.duration}
                    onChange={(e) => setSchedulingForm({ ...schedulingForm, duration: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#7667FF]"
                  >
                    <option value="30 minutes">30 minutes (Screening)</option>
                    <option value="45 minutes">45 minutes (Standard)</option>
                    <option value="60 minutes">60 minutes (Deep Dive)</option>
                    <option value="90 minutes">90 minutes (System Architecture)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Session Type</label>
                  <select
                    value={schedulingForm.type}
                    onChange={(e) => setSchedulingForm({ ...schedulingForm, type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#7667FF]"
                  >
                    <option value="Technical & System Architecture">Technical Architecture</option>
                    <option value="Live Coding & Algorithms">Live Coding</option>
                    <option value="Behavioral & Leadership">Behavioral & Leadership</option>
                    <option value="Executive Final Round">Executive Final Round</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Interviewer Notes & Objectives</label>
                <textarea
                  rows={3}
                  value={schedulingForm.notes}
                  onChange={(e) => setSchedulingForm({ ...schedulingForm, notes: e.target.value })}
                  placeholder="Specific topics, code challenges, or background checks..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#7667FF]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={scheduleLoading}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#7667FF] to-[#38C9E8] text-white font-medium hover:opacity-95 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {scheduleLoading ? "Scheduling..." : "Send Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI INTERVIEW KIT MODAL */}
      {showKitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 rounded-2xl bg-[#101629] border border-[#7667FF]/30 shadow-2xl space-y-5 custom-scrollbar">
            <div className="flex items-start justify-between pb-3 border-b border-white/10">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs text-[#38C9E8] font-semibold mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Gemini-Powered Interview Kit
                </div>
                <h3 className="text-lg font-bold text-white">
                  Targeted Questions: {selectedInterview?.candidateName}
                </h3>
                <p className="text-xs text-slate-400">Position: {selectedInterview?.jobTitle}</p>
              </div>
              <button
                onClick={() => setShowKitModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {kitLoading ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-10 h-10 border-2 border-[#7667FF] border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-sm text-slate-300">Synthesizing tailored behavioral and technical questions...</p>
              </div>
            ) : currentKit ? (
              <div className="space-y-5 text-xs">
                {/* Questions */}
                <div>
                  <h4 className="font-semibold text-white uppercase tracking-wider text-[11px] mb-3 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-[#7667FF]" />
                    Recommended Question Set
                  </h4>
                  <div className="space-y-3">
                    {currentKit.questions?.map((q, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">
                            Q{idx + 1}: {q.question}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] bg-[#7667FF]/20 text-[#7667FF]">
                            {q.category}
                          </span>
                        </div>
                        <p className="text-slate-400">
                          <strong className="text-slate-300">Look For:</strong> {q.whatToLookFor}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rubrics */}
                {currentKit.rubric && (
                  <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2">
                    <h4 className="font-semibold text-white uppercase tracking-wider text-[11px] flex items-center gap-2">
                      <Award className="w-4 h-4 text-emerald-400" />
                      Evaluation Rubric Criteria
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300">
                      {Object.entries(currentKit.rubric).map(([k, val], i) => (
                        <div key={i} className="p-2.5 rounded-lg bg-white/5">
                          <span className="font-medium text-white capitalize">{k}:</span> {val}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Red Flags to probe */}
                {currentKit.redFlags && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
                    <strong className="block text-xs text-amber-200 mb-1 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" /> Potential Gaps / Red Flags to Probe:
                    </strong>
                    <ul className="list-disc list-inside space-y-1 text-[11px]">
                      {currentKit.redFlags.map((rf, idx) => (
                        <li key={idx}>{rf}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : null}

            <div className="pt-3 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setShowKitModal(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors"
              >
                Close Kit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCORECARD MODAL */}
      {showScorecardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl bg-[#101629] border border-white/15 shadow-2xl space-y-4 custom-scrollbar">
            <div className="flex items-start justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" />
                  Candidate Scorecard: {selectedInterview?.candidateName}
                </h3>
                <p className="text-xs text-slate-400">{selectedInterview?.jobTitle}</p>
              </div>
              <button
                onClick={() => setShowScorecardModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveScorecard} className="space-y-4 text-xs">
              {/* Sliders */}
              <div className="space-y-3 p-4 rounded-xl bg-black/30 border border-white/10">
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>Technical Architecture & Code Competency</span>
                    <span className="font-bold text-white">{scorecardForm.technicalScore}%</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="100"
                    value={scorecardForm.technicalScore}
                    onChange={(e) => setScorecardForm({ ...scorecardForm, technicalScore: Number(e.target.value) })}
                    className="w-full accent-[#7667FF] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>System Problem Solving & Analytical Thinking</span>
                    <span className="font-bold text-white">{scorecardForm.problemSolvingScore}%</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="100"
                    value={scorecardForm.problemSolvingScore}
                    onChange={(e) => setScorecardForm({ ...scorecardForm, problemSolvingScore: Number(e.target.value) })}
                    className="w-full accent-[#38C9E8] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>Communication & Collaborative Fit</span>
                    <span className="font-bold text-white">{scorecardForm.communicationScore}%</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="100"
                    value={scorecardForm.communicationScore}
                    onChange={(e) => setScorecardForm({ ...scorecardForm, communicationScore: Number(e.target.value) })}
                    className="w-full accent-purple-400 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Hiring Recommendation</label>
                <select
                  value={scorecardForm.recommendation}
                  onChange={(e) => setScorecardForm({ ...scorecardForm, recommendation: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white font-medium focus:outline-none focus:border-[#7667FF]"
                >
                  <option value="Strong Hire">Strong Hire (Top 5%)</option>
                  <option value="Hire">Hire (Meets & Exceeds Bar)</option>
                  <option value="Lean Hire">Lean Hire (Needs Mentorship)</option>
                  <option value="Lean No Hire">Lean No Hire</option>
                  <option value="Strong No Hire">Strong No Hire</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Key Strengths Demonstrated</label>
                <textarea
                  rows={2}
                  value={scorecardForm.strengthsObserved}
                  onChange={(e) => setScorecardForm({ ...scorecardForm, strengthsObserved: e.target.value })}
                  placeholder="E.g., fast comprehension of distributed race conditions..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#7667FF]"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Areas For Improvement / Follow-up</label>
                <textarea
                  rows={2}
                  value={scorecardForm.areasForGrowth}
                  onChange={(e) => setScorecardForm({ ...scorecardForm, areasForGrowth: e.target.value })}
                  placeholder="E.g., needs to tighten up automated E2E testing depth..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#7667FF]"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Executive Summary & Notes</label>
                <textarea
                  rows={3}
                  value={scorecardForm.feedback}
                  onChange={(e) => setScorecardForm({ ...scorecardForm, feedback: e.target.value })}
                  placeholder="Summary for hiring committee..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#7667FF]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowScorecardModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={scorecardLoading}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#7667FF] to-[#38C9E8] text-white font-medium hover:opacity-95 disabled:opacity-50 transition-all"
                >
                  {scorecardLoading ? "Saving..." : "Submit Scorecard"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
