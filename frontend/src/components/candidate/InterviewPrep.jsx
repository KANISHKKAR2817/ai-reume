import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  MessageSquareCode,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Award,
  ArrowRight,
  Loader2,
  Send,
  HelpCircle,
  Lightbulb,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Copy,
  Check,
  RotateCcw,
  Timer,
  Tag,
  ChevronRight,
  TrendingUp,
  Brain,
  ShieldCheck,
  ExternalLink,
  Target,
  FileCheck2,
  Search,
  Briefcase,
  Building2,
  MapPin,
  ChevronDown,
  X,
  Zap,
} from "lucide-react";

export default function InterviewPrep({ onNavigate }) {
  const { user, token } = useAuth();

  // Role Configuration & Quick Benchmarks
  const QUICK_PICKS = [
    "Senior AI / Full-Stack Engineer",
    "Staff AI Platform Architect",
    "Autonomous Multi-Agent Lead",
    "Distributed Systems Engineer",
    "Lead Machine Learning Engineer",
  ];

  const userTargetRole = user?.profile?.targetRole?.trim();
  const [roleTitle, setRoleTitle] = useState(userTargetRole || QUICK_PICKS[0]);
  const [prepData, setPrepData] = useState(null);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Platform Jobs List & Role Search State
  const [availableJobs, setAvailableJobs] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const searchContainerRef = useRef(null);
  const inputRef = useRef(null);

  // Answering & Evaluation
  const [userAnswer, setUserAnswer] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [copiedModelAnswer, setCopiedModelAnswer] = useState(false);

  // Audio & Timer
  const [speakingId, setSpeakingId] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const recognitionRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const clientPrepCacheRef = useRef(new Map());

  // 1. Fetch available platform jobs
  useEffect(() => {
    async function fetchJobs() {
      try {
        const res = await fetch("/api/v1/candidate/jobs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const jobsList = data.jobs || [];
          setAvailableJobs(jobsList);
          const matched = jobsList.find(
            (j) => j.title.toLowerCase() === roleTitle.toLowerCase()
          );
          if (matched) setSelectedJob(matched);
        }
      } catch (e) {
        console.error("Failed to load platform jobs:", e);
      }
    }
    if (token) fetchJobs();
  }, [token]);

  // Close dropdown on outside click or escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // 2. Fetch Question Set
  const fetchQuestions = async (customRole = null, customJD = null) => {
    const roleToUse = (customRole || roleTitle || "").trim();
    const jdToUse = customJD !== null ? customJD : (selectedJob?.description || "");
    const cacheKey = `${roleToUse.toLowerCase()}:::${jdToUse.slice(0, 150).toLowerCase()}`;

    // Instant retrieval if cached in client session
    if (clientPrepCacheRef.current.has(cacheKey)) {
      const cached = clientPrepCacheRef.current.get(cacheKey);
      setPrepData(cached);
      if (cached.questions?.length > 0) {
        setSelectedQuestion(cached.questions[0]);
      }
      setLoadingQuestions(false);
      setFeedback(null);
      setErrorMsg(null);
      setUserAnswer("");
      return;
    }

    setLoadingQuestions(true);
    setFeedback(null);
    setErrorMsg(null);
    setUserAnswer("");

    try {
      const res = await fetch("/api/v1/candidate/interview/prepare", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ roleTitle: roleToUse, jobDescription: jdToUse }),
      });
      if (res.ok) {
        const data = await res.json();
        clientPrepCacheRef.current.set(cacheKey, data);
        setPrepData(data);
        if (data.questions?.length > 0) {
          setSelectedQuestion(data.questions[0]);
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        setErrorMsg(errJson.error || "Unable to load interview questions for this role.");
      }
    } catch (e) {
      console.error("Failed to load interview questions:", e);
      setErrorMsg("Network error loading questions. Please try again.");
    } finally {
      setLoadingQuestions(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [token]);

  // Sync if targetRole becomes available
  useEffect(() => {
    if (userTargetRole && roleTitle !== userTargetRole && !prepData) {
      setRoleTitle(userTargetRole);
      fetchQuestions(userTargetRole);
    }
  }, [userTargetRole]);

  const handleSelectJob = (job) => {
    setRoleTitle(job.title);
    setSelectedJob(job);
    setIsDropdownOpen(false);
    fetchQuestions(job.title, job.description);
  };

  const handleSubmitRole = (e) => {
    if (e) e.preventDefault();
    setIsDropdownOpen(false);
    fetchQuestions(roleTitle, selectedJob?.description || "");
  };

  const handleClearRole = () => {
    setRoleTitle("");
    setSelectedJob(null);
    if (inputRef.current) inputRef.current.focus();
    setIsDropdownOpen(true);
  };

  const handleQuickPick = (pickRole) => {
    setRoleTitle(pickRole);
    setIsDropdownOpen(false);
    const matched = availableJobs.find((j) => j.title.toLowerCase() === pickRole.toLowerCase());
    setSelectedJob(matched || null);
    fetchQuestions(pickRole, matched?.description || "");
  };

  // Filter jobs based on role search query with token fallback
  const query = (roleTitle || "").trim().toLowerCase();
  const filteredJobs = React.useMemo(() => {
    if (!availableJobs || availableJobs.length === 0) return [];
    if (!query) return availableJobs;

    const exactMatches = availableJobs.filter(
      (j) =>
        j.title.toLowerCase().includes(query) ||
        j.company?.toLowerCase().includes(query) ||
        (j.department && j.department.toLowerCase().includes(query)) ||
        j.requiredSkills?.some((s) => s.toLowerCase().includes(query))
    );

    if (exactMatches.length > 0) return exactMatches;

    // Token matching so e.g. "Staff AI Engineer" matches "Staff AI / LLM Systems Engineer"
    const queryWords = query.split(/\s+/).filter((w) => w.length > 2 && !["the", "for", "and", "lead", "engineer"].includes(w));
    if (queryWords.length > 0) {
      const tokenMatches = availableJobs.filter((j) => {
        const text = `${j.title} ${j.company} ${j.department || ""} ${(j.requiredSkills || []).join(" ")}`.toLowerCase();
        return queryWords.some((word) => text.includes(word));
      });
      if (tokenMatches.length > 0) return tokenMatches;
    }

    return availableJobs;
  }, [availableJobs, query]);

  // 2. Stopwatch Timer for Realistic Answering
  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerIntervalRef.current);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [isTimerRunning]);

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const remainder = sec % 60;
    return `${mins}:${remainder < 10 ? "0" : ""}${remainder}`;
  };

  // 3. Speech Recognition (Voice Input)
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let currentTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setUserAnswer(currentTranscript);
      };

      recognition.onerror = (e) => {
        setIsRecording(false);
        setIsTimerRunning(false);
        if (e.error === "not-allowed") {
          setErrorMsg("Microphone access was denied. Please allow microphone permissions in your browser.");
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    setErrorMsg(null);
    if (!recognitionRef.current) {
      setErrorMsg("Voice speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari, or type your answer.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setIsTimerRunning(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
        setIsTimerRunning(true);
      } catch (e) {
        setIsRecording(false);
        setErrorMsg("Could not start microphone recording. Please check permissions.");
      }
    }
  };

  // 4. Text-to-Speech (Interviewer & Model Audio)
  const toggleSpeech = (id, text) => {
    if (!window.speechSynthesis) return;

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanSpeech = text.replace(/[*_#`|>]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  // 5. Evaluate Answer
  const handleEvaluate = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    if (!selectedQuestion) return;

    if (!userAnswer || userAnswer.trim().length < 15) {
      setErrorMsg("Please enter a more detailed answer for AI evaluation (minimum 15 characters).");
      return;
    }

    if (evaluating) return;

    // Stop recording and timer
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
    setIsTimerRunning(false);

    setEvaluating(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/v1/candidate/interview/evaluate-answer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question: selectedQuestion.question,
          submittedAnswer: userAnswer.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Evaluation failed.");

      setFeedback(data);
    } catch (err) {
      setErrorMsg(err.message || "Unable to evaluate answer. Please try again.");
    } finally {
      setEvaluating(false);
    }
  };

  const handleCopyModelAnswer = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedModelAnswer(true);
    setTimeout(() => setCopiedModelAnswer(false), 2000);
  };

  // Filter questions by category
  const categories = ["all", ...new Set(prepData?.questions?.map((q) => q.category) || [])];
  const filteredQuestions = (prepData?.questions || []).filter(
    (q) => selectedCategory === "all" || q.category === selectedCategory
  );

  // Check if answer mentions key points
  const checkHit = (point) => {
    if (!userAnswer) return false;
    const words = point.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    const answerLower = userAnswer.toLowerCase();
    return words.some((w) => answerLower.includes(w));
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fadeIn select-none">
      {/* 1. TOP HERO BANNER & ROLE SEARCH BAR WITH ACTIVE JOBS DROPDOWN */}
      <div className="p-6 sm:p-7 rounded-3xl glass-panel relative overflow-visible border border-white/10 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-20">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-xs font-semibold text-cyan-300">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>STAR Method & High-Signal Technical Simulation</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display tracking-tight">
              AI Mock Interview Simulator
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Calibrated against senior FAANG & enterprise benchmarks. Search active platform jobs or custom roles to generate targeted technical and behavioral challenges.
            </p>
          </div>

          {/* Interactive Role Search & Platform Jobs Dropdown */}
          <div ref={searchContainerRef} className="relative w-full lg:w-auto">
            <form onSubmit={handleSubmitRole} className="flex items-center gap-2">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={roleTitle}
                  onClick={() => setIsDropdownOpen(true)}
                  onFocus={() => setIsDropdownOpen(true)}
                  onChange={(e) => {
                    setRoleTitle(e.target.value);
                    setIsDropdownOpen(true);
                  }}
                  placeholder="Click to browse active jobs or type role..."
                  className="pl-9 pr-14 py-2.5 text-xs rounded-xl glass-input w-full border border-white/15 focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/40 transition-all text-white placeholder-slate-400 cursor-pointer"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {roleTitle && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearRole();
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsDropdownOpen((prev) => !prev);
                    }}
                    className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title="Toggle jobs dropdown"
                  >
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isDropdownOpen ? "rotate-180 text-cyan-400" : ""
                      }`}
                    />
                  </button>
                </div>

                {/* JOBS DROPDOWN MENU - ANCHORED DIRECTLY TO INPUT */}
                {isDropdownOpen && (
                  <div
                    className="absolute left-0 top-full mt-2 w-full sm:w-[440px] z-[100] rounded-2xl bg-[#0B1124] border border-cyan-500/30 shadow-2xl p-2.5 max-h-[380px] overflow-y-auto backdrop-blur-2xl animate-fadeIn space-y-1.5"
                    style={{
                      boxShadow: "0 20px 50px -10px rgba(0, 0, 0, 0.8), 0 0 30px rgba(34, 211, 238, 0.15)",
                    }}
                  >
                    <div className="flex items-center justify-between px-2 py-1.5 border-b border-white/[0.08] text-[11px]">
                      <span className="font-mono text-cyan-300 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Active Platform Jobs ({filteredJobs.length})</span>
                      </span>
                      <span className="text-slate-400 text-[10px]">Click any role to load interview questions</span>
                    </div>

                    <div className="divide-y divide-white/[0.04]">
                      {filteredJobs.length > 0 ? (
                        filteredJobs.map((job) => {
                          const isSelected = selectedJob?.id === job.id || roleTitle.toLowerCase() === job.title.toLowerCase();
                          return (
                            <div
                              key={job.id}
                              onClick={() => handleSelectJob(job)}
                              className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-start justify-between gap-3 group ${
                                isSelected
                                  ? "bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 border border-cyan-400/40 text-white"
                                  : "hover:bg-white/[0.06] border border-transparent text-slate-300"
                              }`}
                            >
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                                    {job.title}
                                  </span>
                                  {job.workMode && (
                                    <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">
                                      {job.workMode}
                                    </span>
                                  )}
                                  {isSelected && (
                                    <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                                      Active
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                  <span className="flex items-center gap-1 text-slate-300">
                                    <Building2 className="w-3 h-3 text-slate-500" />
                                    {job.company}
                                  </span>
                                  {job.location && (
                                    <span className="flex items-center gap-1 text-slate-400">
                                      • <MapPin className="w-2.5 h-2.5 text-slate-500" />
                                      {job.location}
                                    </span>
                                  )}
                                </div>

                                {job.requiredSkills && job.requiredSkills.length > 0 && (
                                  <div className="flex flex-wrap gap-1 pt-1">
                                    {job.requiredSkills.slice(0, 3).map((skill, idx) => (
                                      <span
                                        key={idx}
                                        className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                                      >
                                        {skill}
                                      </span>
                                    ))}
                                    {job.requiredSkills.length > 3 && (
                                      <span className="text-[9px] font-mono text-slate-500 self-center">
                                        +{job.requiredSkills.length - 3} more
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div className="shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="px-2 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-[10.5px] font-semibold flex items-center gap-1">
                                  <span>Practice</span>
                                  <ArrowRight className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-4 text-center space-y-2">
                          <p className="text-xs text-slate-400">
                            No platform jobs directly match &quot;{roleTitle}&quot;.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setIsDropdownOpen(false);
                              fetchQuestions(roleTitle);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Target className="w-3.5 h-3.5" />
                            <span>Practice &quot;{roleTitle}&quot; as Custom Role</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loadingQuestions || !roleTitle.trim()}
                className="px-3.5 py-2.5 rounded-xl btn-luxury-primary text-xs font-semibold shrink-0 cursor-pointer flex items-center gap-1.5"
                title="Prepare interview questions for this role"
              >
                {loadingQuestions ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Zap className="w-3.5 h-3.5" />
                )}
                <span>Prepare Set</span>
              </button>
            </form>
          </div>
        </div>

        {/* Quick-Pick Job Role Chips */}
        <div className="mt-4 pt-3.5 border-t border-white/[0.08] flex items-center gap-2 flex-wrap text-xs relative z-10">
          <span className="text-slate-400 text-[11px] font-mono flex items-center gap-1 shrink-0">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            Quick Benchmarks:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PICKS.map((role) => {
              const isSelected = roleTitle.toLowerCase() === role.toLowerCase();
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleQuickPick(role)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                    isSelected
                      ? "bg-cyan-500/25 text-cyan-300 border border-cyan-400/50 font-semibold shadow-sm shadow-cyan-500/10"
                      : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/[0.06]"
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE: QUESTIONS RAIL & ANSWERING WORKBENCH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: QUESTION SELECTION RAIL (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/35 font-semibold"
                    : "bg-white/[0.03] hover:bg-white/[0.06] text-slate-400 border border-white/[0.06]"
                }`}
              >
                {cat === "all" ? "All Questions" : cat}
              </button>
            ))}
          </div>

          {/* Questions Feed */}
          {loadingQuestions ? (
            <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-center space-y-2">
              <Loader2 className="w-5 h-5 animate-spin text-cyan-400 mx-auto" />
              <p className="text-xs text-slate-400">Calibrating interview question set...</p>
            </div>
          ) : filteredQuestions.length > 0 ? (
            <div className="space-y-2.5">
              {filteredQuestions.map((q, idx) => {
                const isSelected = selectedQuestion?.id === q.id;
                return (
                  <div
                    key={q.id || idx}
                    onClick={() => {
                      setSelectedQuestion(q);
                      setFeedback(null);
                      setUserAnswer("");
                      setTimerSeconds(0);
                      setIsTimerRunning(false);
                      if (window.speechSynthesis) window.speechSynthesis.cancel();
                      setSpeakingId(null);
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 group ${
                      isSelected
                        ? "bg-white/[0.07] border-cyan-400/50 shadow-lg shadow-cyan-500/10"
                        : "bg-white/[0.025] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-400/25">
                        {q.category}
                      </span>
                      <span className="text-[10.5px] text-slate-500 font-mono">Q{idx + 1}</span>
                    </div>

                    <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors leading-relaxed">
                      {q.question}
                    </h4>

                    <div className="flex items-center justify-between text-[10.5px] text-slate-400 pt-0.5">
                      <span className="truncate">
                        {q.keyPointsToHit?.length || 3} key architectural concepts
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors shrink-0" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-center space-y-2">
              <p className="text-xs text-slate-400">No questions available in this category.</p>
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="text-xs text-cyan-400 hover:underline cursor-pointer"
              >
                Show All Questions
              </button>
            </div>
          )}

          {/* Tips Card */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-cyan-400 font-semibold text-[11px] font-mono">
              <Lightbulb className="w-3.5 h-3.5" />
              <span>ORBIT INTERVIEW TIPS</span>
            </div>
            <ul className="space-y-1 text-slate-400 text-[11px] leading-relaxed">
              <li>• Target 120–220 words for concise 2-minute answers.</li>
              <li>• Always anchor on measurable metrics (%, $, latency, throughput).</li>
              <li>• Frame challenges objectively with constructive resolution.</li>
            </ul>
          </div>
        </div>

        {/* RIGHT COLUMN: PRACTICE CONSOLE & EVALUATION (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {loadingQuestions ? (
            <div className="p-6 sm:p-7 rounded-3xl glass-panel border border-white/10 shadow-2xl space-y-6 animate-pulse">
              <div className="space-y-3 pb-4 border-b border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-32 bg-white/10 rounded-md"></div>
                  <div className="h-6 w-24 bg-white/10 rounded-xl"></div>
                </div>
                <div className="h-6 w-3/4 bg-white/10 rounded-lg"></div>
                <div className="h-14 w-full bg-white/[0.03] rounded-xl border border-white/5"></div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="h-4 w-28 bg-white/10 rounded-md"></div>
                  <div className="h-4 w-16 bg-white/10 rounded-md"></div>
                </div>
                <div className="h-40 w-full bg-white/[0.025] rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
                  <p className="text-xs text-slate-400 font-mono">Calibrating interview question workbench...</p>
                </div>
              </div>
            </div>
          ) : selectedQuestion ? (
            <div className="p-6 sm:p-7 rounded-3xl glass-panel border border-white/10 shadow-2xl space-y-6">
              {/* Question Header & Audio Read-Aloud */}
              <div className="space-y-3 pb-4 border-b border-white/[0.08]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-cyan-300 font-semibold flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Domain: {selectedQuestion.category}</span>
                  </span>

                  {/* Interviewer Audio Read-Aloud */}
                  <button
                    type="button"
                    onClick={() => toggleSpeech(selectedQuestion.id, selectedQuestion.question)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-mono transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                      speakingId === selectedQuestion.id
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/35"
                        : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/[0.08]"
                    }`}
                    title="Listen to Interviewer speak this question"
                  >
                    {speakingId === selectedQuestion.id ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Mute</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Listen to Question</span>
                      </>
                    )}
                  </button>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white font-display leading-snug">
                  {selectedQuestion.question}
                </h3>

                <div className="p-3 rounded-xl bg-white/[0.025] border border-white/[0.06] text-xs text-slate-300 leading-relaxed">
                  <span className="font-semibold text-white">Why Interviewers Ask This: </span>
                  <span className="text-slate-400">{selectedQuestion.whyAsked}</span>
                </div>

                {/* Key Points To Hit Live Tracker */}
                {selectedQuestion.keyPointsToHit && selectedQuestion.keyPointsToHit.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      Key Architectural Concepts to Hit:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedQuestion.keyPointsToHit.map((point, pIdx) => {
                        const hit = checkHit(point);
                        return (
                          <span
                            key={pIdx}
                            className={`px-2 py-0.5 rounded-lg text-[10.5px] font-mono transition-all flex items-center gap-1 ${
                              hit
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 font-semibold"
                                : "bg-white/[0.03] text-slate-400 border border-white/[0.06]"
                            }`}
                          >
                            {hit ? <Check className="w-3 h-3 text-emerald-400" /> : <Tag className="w-3 h-3 text-slate-500" />}
                            <span>{point}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Answering Console (Text & Live Speech Dictation) */}
              <form onSubmit={handleEvaluate} className="space-y-3.5">
                {/* Inline Error Toast */}
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-300 flex items-center justify-between gap-2 animate-fadeIn">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setErrorMsg(null)}
                      className="text-rose-400 hover:text-white text-xs font-mono px-1.5 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-400 uppercase text-[11px] font-semibold">
                      Your Technical Answer
                    </span>
                    {/* Live Stopwatch Timer */}
                    <div className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-400/20">
                      <Timer className="w-3 h-3" />
                      <span>{formatTimer(timerSeconds)}</span>
                    </div>
                  </div>

                  <span className="text-[11px] font-mono text-slate-400">
                    {userAnswer.split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>

                <div className="relative rounded-2xl bg-white/[0.03] border border-white/10 focus-within:border-cyan-400/50 focus-within:ring-2 focus-within:ring-cyan-400/20 transition-all">
                  <textarea
                    rows={6}
                    value={userAnswer}
                    onChange={(e) => {
                      setUserAnswer(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                      if (!isTimerRunning && e.target.value.length > 0) {
                        setIsTimerRunning(true);
                      }
                    }}
                    placeholder={
                      isRecording
                        ? "Listening... Speak your answer now using STAR (Situation, Task, Action, Result)..."
                        : "Structure your answer using STAR: Situation, Task, Action taken, and Quantified Result..."
                    }
                    className="w-full p-4 text-xs sm:text-[13px] bg-transparent text-white placeholder:text-slate-500 focus:outline-none resize-none leading-relaxed"
                  />
                </div>

                {userAnswer.length > 0 && userAnswer.trim().length < 15 && (
                  <p className="text-[11px] text-amber-400/90 font-mono flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                    <span>Answer must be at least 15 characters for AI evaluation ({userAnswer.trim().length}/15).</span>
                  </p>
                )}

                {/* Controls Bar: Voice Dictation + Evaluation Submission */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    {/* Voice Dictation Button */}
                    <button
                      type="button"
                      onClick={toggleRecording}
                      className={`h-9 px-3 rounded-xl text-xs font-mono font-medium transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                        isRecording
                          ? "bg-rose-500/25 text-rose-300 border border-rose-400/40 animate-pulse"
                          : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/[0.09]"
                      }`}
                      title={isRecording ? "Stop voice dictation" : "Record answer with microphone"}
                    >
                      {isRecording ? <MicOff className="w-3.5 h-3.5 text-rose-400" /> : <Mic className="w-3.5 h-3.5 text-cyan-400" />}
                      <span>{isRecording ? "Listening (Stop)" : "Voice Answer"}</span>
                    </button>

                    {userAnswer.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserAnswer("");
                          setTimerSeconds(0);
                          setIsTimerRunning(false);
                          setFeedback(null);
                          setErrorMsg(null);
                        }}
                        className="h-9 px-2.5 rounded-xl text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                        title="Clear answer"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={evaluating || !userAnswer.trim() || userAnswer.trim().length < 15}
                    className="h-9 px-4 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-indigo-400 hover:brightness-110 shadow-md shadow-cyan-500/20 disabled:opacity-35 disabled:pointer-events-none inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {evaluating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Evaluating STAR Metrics...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit for AI Evaluation</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* 3. EVALUATION FEEDBACK SCORECARD */}
              {feedback && (
                <div className="p-6 rounded-2xl bg-slate-950/80 border border-cyan-400/30 space-y-5 animate-fadeIn shadow-2xl">
                  {/* Top Score Banner */}
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300">
                        <Award className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-sm text-white">Answer Evaluation Score</h4>
                        <p className="text-[11px] text-slate-400 font-mono">
                          Calibrated against senior technical bar
                        </p>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="font-display text-3xl font-extrabold text-emerald-400 tabular-nums">
                        {feedback.overallScore}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">/ 100</span>
                    </div>
                  </div>

                  {/* 4-Dimension STAR Progress Meters */}
                  {feedback.starMethodAssessment && (
                    <div className="space-y-3">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        STAR Method Analysis:
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {[
                          { label: "Situation", val: feedback.starMethodAssessment.situationScore },
                          { label: "Task", val: feedback.starMethodAssessment.taskScore },
                          { label: "Action", val: feedback.starMethodAssessment.actionScore },
                          { label: "Result", val: feedback.starMethodAssessment.resultScore },
                        ].map((dim) => (
                          <div key={dim.label} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[10.5px] font-mono uppercase text-slate-400">{dim.label}</span>
                              <span className="font-mono font-bold text-white">{dim.val}%</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full"
                                style={{ width: `${Math.min(100, dim.val || 75)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                        {feedback.starMethodAssessment.feedback}
                      </p>
                    </div>
                  )}

                  {/* Strengths & Areas to Improve */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {feedback.strengths && feedback.strengths.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-emerald-500/[0.05] border border-emerald-400/20 space-y-1.5">
                        <span className="font-mono font-bold text-emerald-400 text-[11px] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Key Strengths:</span>
                        </span>
                        <ul className="space-y-1 text-slate-300 text-[11px]">
                          {feedback.strengths.map((str, sIdx) => (
                            <li key={sIdx} className="flex items-start gap-1.5">
                              <span className="text-emerald-400 mt-0.5">•</span>
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {feedback.areasForImprovement && feedback.areasForImprovement.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-amber-500/[0.05] border border-amber-400/20 space-y-1.5">
                        <span className="font-mono font-bold text-amber-400 text-[11px] flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Areas to Improve:</span>
                        </span>
                        <ul className="space-y-1 text-slate-300 text-[11px]">
                          {feedback.areasForImprovement.map((imp, iIdx) => (
                            <li key={iIdx} className="flex items-start gap-1.5">
                              <span className="text-amber-400 mt-0.5">•</span>
                              <span>{imp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Refined Model Answer with Audio Playback */}
                  {feedback.modelAnswerRefinement && (
                    <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-400/25 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5 font-display">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Refined Model Answer (Google & Meta L6 Benchmark)</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleSpeech("model-answer", feedback.modelAnswerRefinement)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                            title="Listen to Model Delivery"
                          >
                            {speakingId === "model-answer" ? (
                              <VolumeX className="w-3.5 h-3.5 text-cyan-300" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5 text-slate-400 hover:text-cyan-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyModelAnswer(feedback.modelAnswerRefinement)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                            title="Copy model answer"
                          >
                            {copiedModelAnswer ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed font-mono italic p-2 rounded-lg bg-black/25">
                        &quot;{feedback.modelAnswerRefinement}&quot;
                      </p>
                    </div>
                  )}

                  {/* Deep-Dive with Orbit AI CTA */}
                  {onNavigate && (
                    <div className="pt-2 flex items-center justify-between text-xs">
                      <span className="text-slate-400 text-[11px]">
                        Want to practice follow-up edge cases or write real architecture diagrams?
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate("orbit-ai")}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/25 inline-flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <span>Deep-Dive with Orbit AI</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 rounded-3xl glass-panel border border-white/10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-400/25 flex items-center justify-center text-cyan-300 mx-auto">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Select an Interview Question</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Choose any technical, behavioral, or system design challenge from the left panel to test your response under realistic timed conditions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
