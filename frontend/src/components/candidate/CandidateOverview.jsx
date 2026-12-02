import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import {
  Sparkles,
  TrendingUp,
  FileScan,
  Briefcase,
  CheckCircle2,
  Bookmark,
  ArrowRight,
  Award,
  Zap,
  CalendarCheck2,
  ChevronRight,
  Compass,
  Activity,
  Play,
  Cpu,
  X,
  FileText,
  Download,
  AlertCircle,
  Search,
  Wand2,
  LayoutGrid,
  Map,
  MessageSquareCode,
  Send,
  SunMoon,
  BarChart3,
  Upload,
  Loader2,
  RefreshCw,
} from "lucide-react";

export default function CandidateOverview({
  onNavigate,
  onOpenAtsModal: externalOpenAtsModal,
  onOpenCmdPalette: externalOpenCmdPalette,
}) {
  const { user, token, updateProfile } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  // -------------------------------------------------------------
  // 1. STATE & DATA
  // -------------------------------------------------------------
  const [funnelStages, setFunnelStages] = useState([
    {
      id: "applied",
      label: "Applied",
      count: 1,
      pct: 100,
      color: "#60A5FA",
      gradient: "from-blue-500 to-blue-400",
      note: "Submitted in last 14 days",
    },
    {
      id: "review",
      label: "Review",
      count: 1,
      pct: 100,
      color: "#A78BFA",
      gradient: "from-violet-500 to-purple-400",
      note: "Recruiter reviewed resume",
    },
    {
      id: "shortlist",
      label: "Shortlist",
      count: 1,
      pct: 100,
      color: "#38BDF8",
      gradient: "from-sky-500 to-cyan-400",
      note: "Top 10% candidate pool",
    },
    {
      id: "interview",
      label: "Interview",
      count: 1,
      pct: 100,
      color: "#22D3EE",
      gradient: "from-cyan-500 to-teal-400",
      note: "Technical loop queued",
    },
    {
      id: "selected",
      label: "Selected",
      count: 2,
      pct: 100,
      color: "#10B981",
      gradient: "from-emerald-500 to-emerald-400",
      note: "Historical high-match selections",
    },
  ]);

  const [jobsData, setJobsData] = useState([
    {
      id: "job-2",
      title: "Lead Full-Stack Architect (AI Native)",
      company: "Aether AI Cloud",
      location: "New York, NY",
      workMode: "Remote",
      salary: "$185,000 – $235,000",
      equity: "0.25% – 0.45% Equity",
      match: 86,
      tags: ["Next.js", "LLM Agents", "System Design"],
      saved: true,
      applied: false,
      posted: "2h ago",
      summary:
        "Architect the next-generation AI-native developer cloud platform. Lead a 6-engineer squad building low-latency streaming agent workflows and real-time collaborative workspaces.",
      vectorBreakdown: [
        { label: "Semantic Resume Similarity", score: 91 },
        { label: "Full-Stack & GenAI Stack Fit", score: 88 },
        { label: "Seniority & Architecture Scope", score: 84 },
        { label: "Compensation Alignment", score: 95 },
      ],
      matchedSkills: [
        "Next.js",
        "TypeScript",
        "LLM Agents",
        "System Design",
        "PostgreSQL",
        "Edge Functions",
      ],
      missingSkills: ["Rust WASM"],
    },
    {
      id: "job-1",
      title: "Staff AI / LLM Systems Engineer",
      company: "NeuralFlow Technologies",
      location: "San Francisco, CA",
      workMode: "Remote",
      salary: "$175,000 – $220,000",
      equity: "0.20% – 0.40% Equity",
      match: 84,
      tags: ["Python", "PyTorch", "vLLM", "Distributed Systems"],
      saved: false,
      applied: false,
      posted: "4h ago",
      summary:
        "Lead the scaling of speculative decoding and tensor parallel inference for frontier open models deployed across multi-cloud GPU clusters.",
      vectorBreakdown: [
        { label: "Semantic Resume Similarity", score: 88 },
        { label: "LLM & Inference Stack Fit", score: 89 },
        { label: "Systems & Seniority Scope", score: 82 },
        { label: "Compensation Alignment", score: 91 },
      ],
      matchedSkills: ["Python", "PyTorch", "CUDA", "FastAPI", "Ray"],
      missingSkills: ["Triton Kernel Ops"],
    },
    {
      id: "job-4",
      title: "Autonomous Multi-Agent Systems Lead",
      company: "Nexus Intelligence Labs",
      location: "San Francisco, CA",
      workMode: "Hybrid",
      salary: "$190,000 – $245,000",
      equity: "0.35% – 0.60% Equity",
      match: 80,
      tags: ["Multi-Agent", "Python", "RAG"],
      saved: false,
      applied: false,
      posted: "1d ago",
      summary:
        "Spearhead autonomous orchestration pipelines, tool-calling evaluation harnesses, and enterprise RAG retrieval engines powering Fortune 500 automation workflows.",
      vectorBreakdown: [
        { label: "Semantic Resume Similarity", score: 87 },
        { label: "Agentic & RAG Stack Fit", score: 83 },
        { label: "Seniority & Leadership Scope", score: 79 },
        { label: "Compensation Alignment", score: 96 },
      ],
      matchedSkills: ["Multi-Agent", "Python", "RAG", "Vector DBs", "Eval Pipelines"],
      missingSkills: ["CUDA Optimization", "Ray Serve"],
    },
  ]);

  const [currentFilter, setCurrentFilter] = useState("All");
  const [currentChartMode, setCurrentChartMode] = useState("bars"); // 'bars' | 'funnel'
  const [activeApplicationsCount, setActiveApplicationsCount] = useState(2);

  // Overlay state
  const [selectedDrawerJob, setSelectedDrawerJob] = useState(null);
  const [isAtsModalOpen, setIsAtsModalOpen] = useState(false);
  const [atsScanning, setAtsScanning] = useState(false);
  const [modalScanProgress, setModalScanProgress] = useState(0);
  const [modalScanPhase, setModalScanPhase] = useState("");
  const [modalScanElapsed, setModalScanElapsed] = useState("0.0");
  const [latestAnalysis, setLatestAnalysis] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const modalFileInputRef = useRef(null);
  const [isCmdPaletteOpen, setIsCmdPaletteOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [cmdSelectedIndex, setCmdSelectedIndex] = useState(0);

  // Toasts
  const [toasts, setToasts] = useState([]);

  // Panel Refs for Smooth Scrolling
  const opportunitiesPanelRef = useRef(null);
  const funnelPanelRef = useRef(null);
  const cmdInputRef = useRef(null);

  // Fetch latest verified ATS resume analysis
  const fetchLatestAnalysis = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/v1/candidate/resume/analysis/latest", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.analysis) {
          setLatestAnalysis(data.analysis);
        }
      }
    } catch (e) {
      console.warn("Could not fetch latest analysis:", e);
    }
  };

  // Load live data from candidate dashboard API if available
  useEffect(() => {
    async function fetchDashboard() {
      if (!token) return;
      try {
        const [dashRes, savedRes] = await Promise.all([
          fetch("/api/v1/candidate/dashboard", { headers: { Authorization: `Bearer ${token}` } }),
          fetch("/api/v1/candidate/jobs/saved/all", { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (dashRes.ok) {
          const data = await dashRes.json();
          if (data.latestAnalysis) {
            setLatestAnalysis(data.latestAnalysis);
          }
          if (data.applicationStatusCounts) {
            setFunnelStages((prev) =>
              prev.map((s) => {
                if (s.id === "applied") return { ...s, count: data.applicationStatusCounts.applied || s.count };
                if (s.id === "review") return { ...s, count: data.applicationStatusCounts.underReview || s.count };
                if (s.id === "shortlist") return { ...s, count: data.applicationStatusCounts.shortlisted || s.count };
                if (s.id === "interview") return { ...s, count: data.applicationStatusCounts.interview || s.count };
                if (s.id === "selected") return { ...s, count: data.applicationStatusCounts.selected || s.count };
                return s;
              })
            );
          }
          if (data.stats?.applicationsSubmitted !== undefined) {
            setActiveApplicationsCount(data.stats.applicationsSubmitted);
          }
        }

        if (savedRes.ok) {
          const savedData = await savedRes.json();
          const savedIds = (savedData.savedJobs || []).map((j) => j.id);
          setJobsData((prev) =>
            prev.map((j) => ({
              ...j,
              saved: savedIds.includes(j.id),
            }))
          );
        }
      } catch (e) {}
    }
    fetchDashboard();
    fetchLatestAnalysis();

    // Listen to real-time events across studio / dashboard / profile
    const handleAnalysisEvent = (e) => {
      if (e.detail?.analysis) {
        setLatestAnalysis(e.detail.analysis);
      }
    };
    const handleProfileEvent = () => {
      fetchDashboard();
    };
    window.addEventListener("talentorbit:resume-analyzed", handleAnalysisEvent);
    window.addEventListener("talentorbit:profile-updated", handleProfileEvent);
    return () => {
      window.removeEventListener("talentorbit:resume-analyzed", handleAnalysisEvent);
      window.removeEventListener("talentorbit:profile-updated", handleProfileEvent);
    };
  }, [token]);

  // Derived real-time dynamic ATS scores and tier calculations
  const currentAtsScore =
    latestAnalysis?.overall_score ??
    latestAnalysis?.ats_compatibility?.score ??
    user?.profile?.atsScore ??
    0;

  const getScoreTier = (score) => {
    if (score >= 90) {
      return {
        label: "Top 5% Cosmic Tier",
        desc: "Exceeds 98% of candidate resumes with deep architectural signal and quantified impact.",
        color: "text-emerald-600 dark:text-emerald-400",
        badgeBg: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
        grad: "from-cyan-400 to-emerald-400",
      };
    }
    if (score >= 80) {
      return {
        label: "Top 15% Orbital Tier",
        desc: "Strong ATS parser legibility and well-structured technical competencies.",
        color: "text-cyan-600 dark:text-cyan-400",
        badgeBg: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/25",
        grad: "from-indigo-400 to-cyan-400",
      };
    }
    if (score >= 70) {
      return {
        label: "Stratosphere Tier",
        desc: "Meets baseline ATS benchmarks, but lacks key quantified business metrics.",
        color: "text-indigo-600 dark:text-indigo-400",
        badgeBg: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25",
        grad: "from-violet-400 to-indigo-400",
      };
    }
    return {
      label: "Sub-Orbital Tier (Needs Polish)",
      desc: "ATS parsers may struggle with formatting or missing contact/experience sections.",
      color: "text-amber-600 dark:text-amber-400",
      badgeBg: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25",
      grad: "from-amber-400 to-orange-400",
    };
  };

  const scoreTier = getScoreTier(currentAtsScore);
  const ringCircumference = 113.1; // 2 * PI * 18
  const ringOffset =
    currentAtsScore > 0
      ? ringCircumference - (ringCircumference * Math.min(100, Math.max(0, currentAtsScore))) / 100
      : ringCircumference;

  // Derived profile completion score calculation
  const calculateProfileScore = (prof = {}) => {
    let score = 0;
    const missing = [];
    if (prof.headline && prof.headline.trim().length >= 3) score += 12;
    else missing.push("Add headline");
    if (prof.targetRole && prof.targetRole.trim().length >= 3) score += 10;
    else missing.push("Set target role");
    if (prof.location && prof.location.trim().length >= 2) score += 8;
    else missing.push("Add location");
    if ((prof.bio && prof.bio.trim().length >= 30) || (prof.careerObjective && prof.careerObjective.trim().length >= 30)) score += 15;
    else missing.push("Enrich summary");
    if (prof.skills && prof.skills.length >= 3) score += 20;
    else missing.push("Add 3+ skills");
    if (prof.experience && prof.experience.length > 0) score += 15;
    else missing.push("Add work history");
    if (prof.education && prof.education.length > 0) score += 10;
    else missing.push("Add education");
    if (prof.portfolio || prof.github || prof.linkedin) score += 10;
    else missing.push("Add portfolio link");

    const finalScore = Math.min(100, Math.max(prof.profileCompletion || 0, score));
    return {
      score: finalScore,
      nextStep: missing.length > 0 ? `Next: ${missing[0]}` : "Top 5% Recruiter-Ready",
    };
  };

  const { score: profileScore, nextStep: profileNextStep } = calculateProfileScore(user?.profile || {});

  const getSegmentFill = (segIndex, score) => {
    const segStart = segIndex * 20;
    if (score >= segStart + 20) return 100;
    if (score <= segStart) return 0;
    return Math.round(((score - segStart) / 20) * 100);
  };

  // Toast Dispatcher
  const showToast = (message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Upload and analyze resume directly from modal
  const handleUploadResumeFile = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setUploadingResume(true);
    setAtsScanning(true);

    const startT = Date.now();
    setModalScanProgress(15);
    setModalScanPhase("Extracting text & verifying section typography...");
    setModalScanElapsed("0.0");

    const pTimer = setInterval(() => {
      const elapsed = (Date.now() - startT) / 1000;
      setModalScanElapsed(elapsed.toFixed(1));
      if (elapsed < 0.8) {
        setModalScanProgress(Math.min(32, Math.round(15 + elapsed * 25)));
        setModalScanPhase("Parsing document structure & detecting sections...");
      } else if (elapsed < 2.0) {
        setModalScanProgress(Math.min(68, Math.round(32 + (elapsed - 0.8) * 30)));
        setModalScanPhase("Auditing 20/20/20/15/15/10 ATS Rubric...");
      } else if (elapsed < 3.2) {
        setModalScanProgress(Math.min(88, Math.round(68 + (elapsed - 2.0) * 16)));
        setModalScanPhase("Benchmarking keywords & quantified metrics...");
      } else {
        setModalScanProgress(Math.min(96, Math.round(88 + (elapsed - 3.2) * 2)));
        setModalScanPhase("Synthesizing executive score & recommendations...");
      }
    }, 80);

    try {
      const formData = new FormData();
      formData.append("resume", selectedFile);

      const res = await fetch("/api/v1/candidate/resume/analyze", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to analyze resume.");

      setModalScanProgress(100);
      setModalScanPhase("Audit Complete!");
      setLatestAnalysis(data.analysis);
      if (data.user && updateProfile) {
        updateProfile(data.user);
      }
      window.dispatchEvent(new CustomEvent("talentorbit:resume-analyzed", { detail: data }));
      showToast(`Resume audited successfully: ${data.analysis.overall_score}% ATS score!`, "success");
    } catch (err) {
      showToast(err.message || "Error analyzing resume.", "error");
    } finally {
      clearInterval(pTimer);
      setUploadingResume(false);
      setAtsScanning(false);
      if (modalFileInputRef.current) {
        modalFileInputRef.current.value = "";
      }
    }
  };

  // ATS Modal Opener
  const handleOpenAtsModal = () => {
    setIsAtsModalOpen(true);
    if (!latestAnalysis) {
      fetchLatestAnalysis();
    }
  };

  // Scroll to panels with gentle glow pulse
  const focusOpportunities = () => {
    if (opportunitiesPanelRef.current) {
      opportunitiesPanelRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      opportunitiesPanelRef.current.classList.add("ring-2", "ring-indigo-500/50");
      setTimeout(() => {
        opportunitiesPanelRef.current?.classList.remove("ring-2", "ring-indigo-500/50");
      }, 1400);
    }
  };

  const scrollToFunnel = () => {
    if (funnelPanelRef.current) {
      funnelPanelRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      funnelPanelRef.current.classList.add("ring-2", "ring-indigo-500/50");
      setTimeout(() => {
        funnelPanelRef.current?.classList.remove("ring-2", "ring-indigo-500/50");
      }, 1400);
    }
  };

  // Toggle Saved Job
  const toggleSaveJob = async (e, jobId) => {
    if (e) e.stopPropagation();
    const currentJob = jobsData.find((j) => j.id === jobId);
    const nextSaved = currentJob ? !currentJob.saved : true;

    setJobsData((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          showToast(
            nextSaved ? `Saved "${j.title}"` : `Removed from Saved Jobs`,
            nextSaved ? "success" : "info"
          );
          return { ...j, saved: nextSaved };
        }
        return j;
      })
    );
    if (selectedDrawerJob && selectedDrawerJob.id === jobId) {
      setSelectedDrawerJob((prev) => (prev ? { ...prev, saved: nextSaved } : null));
    }

    if (token) {
      try {
        await fetch(`/api/v1/candidate/jobs/${jobId}/save`, {
          method: nextSaved ? "POST" : "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        window.dispatchEvent(new CustomEvent("talentorbit_saved_jobs_updated"));
      } catch (err) {
        console.error("Save job error:", err);
      }
    }
  };

  // Quick Apply
  const quickApply = async (jobId) => {
    const job = jobsData.find((j) => j.id === jobId);
    if (!job || job.applied) return;

    setJobsData((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, applied: true } : j))
    );
    if (selectedDrawerJob && selectedDrawerJob.id === jobId) {
      setSelectedDrawerJob((prev) => (prev ? { ...prev, applied: true } : null));
    }

    setActiveApplicationsCount((prev) => prev + 1);
    setFunnelStages((prev) =>
      prev.map((stage) =>
        stage.id === "applied" ? { ...stage, count: stage.count + 1 } : stage
      )
    );

    if (token) {
      try {
        await fetch(`/api/v1/candidate/jobs/${jobId}/apply`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ coverNote: "Quick Applied via Career Universe." }),
        });
        window.dispatchEvent(new CustomEvent("talentorbit_applications_updated"));
      } catch (err) {
        console.error("Quick apply error:", err);
      }
    }

    showToast(`Quick Applied to ${job.company}! Trajectory updated.`, "success");
  };

  // Filtered Jobs
  const filteredJobs =
    currentFilter === "All"
      ? jobsData
      : jobsData.filter((j) => j.workMode === currentFilter);

  // Command Palette Items
  const commandItems = [
    {
      group: "Quick Actions",
      title: currentAtsScore > 0 ? `Run ATS Resume Audit (${currentAtsScore}% Score)` : "Upload Resume & Run ATS Audit",
      icon: Sparkles,
      action: handleOpenAtsModal,
    },
    {
      group: "Quick Actions",
      title: "Toggle Dark / Light Theme",
      icon: SunMoon,
      action: () => {
        toggleTheme();
        showToast(`Switched theme`, "info");
      },
    },
    {
      group: "Quick Actions",
      title: "Switch Funnel / Stage Bars Chart",
      icon: BarChart3,
      action: () => setCurrentChartMode((prev) => (prev === "bars" ? "funnel" : "bars")),
    },
    ...jobsData.map((j) => ({
      group: "AI Matched Jobs",
      title: `${j.title} — ${j.company} (${j.match}% Match)`,
      icon: Briefcase,
      action: () => setSelectedDrawerJob(j),
    })),
    {
      group: "AI Studio",
      title: "Orbit AI Copilot (ChatGPT & Gemini Class)",
      icon: Sparkles,
      action: () => onNavigate("orbit-ai"),
    },
    {
      group: "Navigation",
      title: "Career Universe",
      icon: LayoutGrid,
      action: () => onNavigate("dashboard"),
    },
    {
      group: "Navigation",
      title: "AI Resume Enhancer",
      icon: Wand2,
      action: () => onNavigate("resume-enhancer"),
    },
    {
      group: "Navigation",
      title: "Skill Gap Analyzer",
      icon: TrendingUp,
      action: () => onNavigate("skill-gap"),
    },
    {
      group: "Navigation",
      title: "Interview Preparation",
      icon: MessageSquareCode,
      action: () => onNavigate("interview-prep"),
    },
  ];

  const filteredCmdItems = commandItems.filter(
    (item) =>
      item.title.toLowerCase().includes(cmdQuery.trim().toLowerCase()) ||
      item.group.toLowerCase().includes(cmdQuery.trim().toLowerCase())
  );

  // Keyboard Shortcuts (⌘K & ESC)
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCmdPaletteOpen((prev) => !prev);
        setCmdQuery("");
        setCmdSelectedIndex(0);
        setTimeout(() => cmdInputRef.current?.focus(), 50);
        return;
      }
      if (e.key === "Escape") {
        setIsCmdPaletteOpen(false);
        setIsAtsModalOpen(false);
        setSelectedDrawerJob(null);
        return;
      }
      if (isCmdPaletteOpen) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setCmdSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredCmdItems.length));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setCmdSelectedIndex((prev) => (prev - 1 + filteredCmdItems.length) % Math.max(1, filteredCmdItems.length));
        } else if (e.key === "Enter") {
          e.preventDefault();
          const selected = filteredCmdItems[cmdSelectedIndex];
          if (selected) {
            setIsCmdPaletteOpen(false);
            selected.action();
          }
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCmdPaletteOpen, filteredCmdItems, cmdSelectedIndex]);

  // Connect external triggers
  useEffect(() => {
    if (externalOpenAtsModal) {
      window._openTalentOrbitAtsModal = handleOpenAtsModal;
    }
    if (externalOpenCmdPalette) {
      window._openTalentOrbitCmdPalette = () => {
        setIsCmdPaletteOpen(true);
        setCmdQuery("");
        setTimeout(() => cmdInputRef.current?.focus(), 50);
      };
    }
  }, [externalOpenAtsModal, externalOpenCmdPalette]);

  return (
    <div className="relative min-w-0 space-y-6">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none ambient-glow z-0" />

      {/* ==================== COMPACT HERO HEADER ==================== */}
      <section className="relative overflow-hidden rounded-2xl bg-white dark:bg-obsidian-850/90 border border-slate-200/90 dark:border-white/[0.07] p-5 sm:p-6 lg:p-7 shadow-xs dark:shadow-none transition-colors">
        {/* Subtle decorative gradient mesh */}
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-indigo-500/10 dark:bg-indigo-500/[0.12] blur-3xl pointer-events-none" />
        <div className="absolute right-36 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/10 dark:bg-cyan-500/[0.08] blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 z-10">
          <div className="space-y-2.5 max-w-2xl">
            {/* Live Status Pill */}
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Orbit Synchronized • Live</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome back, {user?.fullName || "Alex Rivera"}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {user?.profile?.headline || "Senior Full-Stack & Generative AI Engineer"}{" "}
              <span className="mx-1.5 text-slate-300 dark:text-slate-600">•</span> Exploring
              high-gravity opportunities across TalentOrbit.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleOpenAtsModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-glow-indigo hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Run ATS Resume Audit</span>
            </button>
            <button
              type="button"
              onClick={focusOpportunities}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-white/[0.04] hover:bg-slate-200/80 dark:hover:bg-white/[0.08] border border-slate-200/90 dark:border-white/[0.09] backdrop-blur-md transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
              <span>Discover Opportunities</span>
            </button>
          </div>
        </div>
      </section>

      {/* ==================== 4-COLUMN KPI METRIC CARDS ==================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: ATS Orbital Score */}
        <div
          onClick={handleOpenAtsModal}
          className="group cursor-pointer rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.07] hover:border-cyan-500/40 dark:hover:border-cyan-400/30 p-5 transition-all hover:bg-slate-50/70 dark:hover:bg-obsidian-800/80 shadow-xs dark:shadow-none"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                ATS Orbital Score
              </p>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {currentAtsScore > 0 ? `${currentAtsScore}%` : "Not Audited"}
                </span>
                {currentAtsScore > 0 && (
                  <span className="text-[11px] font-semibold text-slate-400">/ 100</span>
                )}
              </div>
            </div>
            {/* Circular Progress Ring */}
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  className="text-slate-200 dark:text-white/[0.07]"
                />
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="url(#atsRingGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="113.1"
                  strokeDashoffset={ringOffset}
                  className="ring-progress transition-all duration-700 ease-out"
                />
                <defs>
                  <linearGradient id="atsRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                </defs>
              </svg>
              <Award className="w-4 h-4 text-cyan-500 dark:text-cyan-400 absolute" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.05] flex items-center justify-between text-xs">
            <span className={`inline-flex items-center gap-1 font-medium ${scoreTier.color}`}>
              <TrendingUp className="w-3.5 h-3.5" />
              {currentAtsScore > 0 ? scoreTier.label : "Click to Upload Resume"}
            </span>
            <span className="text-slate-400 group-hover:text-cyan-500 dark:group-hover:text-cyan-400 transition-colors">
              {currentAtsScore > 0 ? "Audit →" : "Upload →"}
            </span>
          </div>
        </div>

        {/* KPI 2: Universe Profile */}
        <div
          onClick={() => onNavigate("profile")}
          className="group cursor-pointer rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.07] hover:border-violet-500/40 dark:hover:border-violet-400/30 p-5 transition-all hover:bg-slate-50/70 dark:hover:bg-obsidian-800/80 shadow-xs dark:shadow-none"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Universe Profile
              </p>
              <span className="font-display text-3xl font-bold tracking-tight text-cyan-600 dark:text-cyan-400">
                {profileScore}%
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          {/* Dynamic Segmented Progress Bar */}
          <div className="mt-3.5 space-y-2">
            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((idx) => {
                const fill = getSegmentFill(idx, profileScore);
                return (
                  <div
                    key={idx}
                    className="h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.09] overflow-hidden"
                  >
                    <div
                      className="h-full bg-violet-500 dark:bg-violet-400 rounded-full transition-all duration-500"
                      style={{ width: `${fill}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500 dark:text-slate-400 truncate">
                {profileScore >= 100 ? "Top 5% Recruiter-Ready" : profileNextStep}
              </span>
              <span className="font-medium text-violet-600 dark:text-violet-400 group-hover:translate-x-0.5 transition-transform shrink-0">
                {profileScore >= 100 ? "View Dossier →" : "Optimize →"}
              </span>
            </div>
          </div>
        </div>

        {/* KPI 3: Active In-Orbit */}
        <div
          onClick={scrollToFunnel}
          className="group cursor-pointer rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.07] hover:border-indigo-500/40 dark:hover:border-indigo-400/30 p-5 transition-all hover:bg-slate-50/70 dark:hover:bg-obsidian-800/80 shadow-xs dark:shadow-none"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Active In-Orbit
              </p>
              <span className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {activeApplicationsCount}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.05] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20">
                1 Shortlist
              </span>
              <span className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                1 Interview
              </span>
            </div>
            <span className="text-xs text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors shrink-0">
              Track →
            </span>
          </div>
        </div>

        {/* KPI 4: Interviews */}
        <div className="group rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.07] hover:border-emerald-500/40 dark:hover:border-emerald-400/30 p-5 transition-all hover:bg-slate-50/70 dark:hover:bg-obsidian-800/80 shadow-xs dark:shadow-none">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Interviews
              </p>
              <span className="font-display text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                0
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CalendarCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.05] flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">No upcoming calls</span>
            <button
              type="button"
              onClick={() => onNavigate("interview-prep")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3" />
              <span>AI Sim Prep</span>
            </button>
          </div>
        </div>
      </section>

      {/* ==================== ASYMMETRIC 12-COLUMN MAIN GRID ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANEL (5 COLS): APPLICATION VELOCITY FUNNEL */}
        <div
          ref={funnelPanelRef}
          className="lg:col-span-5 rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.07] p-5 sm:p-6 flex flex-col justify-between shadow-xs dark:shadow-none transition-all"
        >
          <div>
            {/* Header + Toggle */}
            <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500 dark:text-indigo-400">
                  <Activity className="w-4 h-4" />
                </div>
                <h2 className="font-display text-[15px] font-semibold text-slate-900 dark:text-white">
                  Application Velocity Funnel
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400 border border-slate-200/70 dark:border-white/[0.06]">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Live Orbit Sync
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              Real-time progression of your submissions across recruiter review stages.
            </p>

            {/* View Mode Segmented Switcher + Summary Pill */}
            <div className="flex items-center justify-between gap-2 mb-5">
              <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-obsidian-900 border border-slate-200/80 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setCurrentChartMode("bars")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                    currentChartMode === "bars"
                      ? "font-semibold bg-white dark:bg-obsidian-800 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Stage Bars
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentChartMode("funnel")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                    currentChartMode === "funnel"
                      ? "font-semibold bg-white dark:bg-obsidian-800 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Funnel
                </button>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Conversion:{" "}
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  33.3%
                </span>
              </div>
            </div>

            {/* Interactive Chart Area */}
            <div className="relative min-h-[250px] flex flex-col justify-end">
              {currentChartMode === "bars" ? (
                // Vertical Stage Bars View with Y-axis gridlines & interactive hover tooltips
                <div className="relative pt-6 pb-2">
                  {/* Horizontal Gridlines */}
                  <div className="absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between pointer-events-none">
                    {[4, 3, 2, 1, 0].map((tick) => (
                      <div key={tick} className="flex items-center gap-3">
                        <span className="w-4 text-[10px] text-right text-slate-400 dark:text-slate-500 font-medium">
                          {tick}
                        </span>
                        <div className="flex-1 border-b border-dashed border-slate-200/80 dark:border-white/[0.06]" />
                      </div>
                    ))}
                  </div>

                  {/* Bars Row */}
                  <div className="relative z-10 pl-7 pr-1 h-[196px] flex items-end justify-between gap-2.5 sm:gap-4">
                    {funnelStages.map((stage) => {
                      const heightPct = Math.max(12, (stage.count / 4) * 100);
                      return (
                        <div
                          key={stage.id}
                          className="group relative flex-1 flex flex-col items-center h-full justify-end"
                        >
                          {/* Hover Tooltip */}
                          <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-150 -translate-y-1 group-hover:-translate-y-2 absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap z-20 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-obsidian-950 text-[10px] font-semibold shadow-xl">
                            <span>
                              {stage.label}: {stage.count}
                            </span>
                            <span className="block text-[9px] font-normal opacity-80">
                              {stage.note}
                            </span>
                          </div>

                          {/* Value Label */}
                          <span className="mb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                            {stage.count}
                          </span>

                          {/* Bar */}
                          <div
                            className={`w-full max-w-[44px] rounded-t-xl bg-gradient-to-t ${stage.gradient} opacity-90 group-hover:opacity-100 bar-grow shadow-xs`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* X-Axis Labels */}
                  <div className="pl-7 pr-1 mt-2.5 flex items-center justify-between gap-2 text-center">
                    {funnelStages.map((stage) => (
                      <span
                        key={stage.id}
                        className="flex-1 text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate"
                      >
                        {stage.label}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                // Horizontal Funnel View
                <div className="space-y-3 py-2">
                  {funnelStages.map((stage, idx) => {
                    const widthPct = Math.max(28, (stage.count / 2) * 85);
                    return (
                      <div key={stage.id} className="group space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-4 text-[10px] font-mono text-slate-400">
                              0{idx + 1}
                            </span>
                            <span className="font-medium text-slate-700 dark:text-slate-200">
                              {stage.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-400 hidden sm:inline">
                              {stage.note}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {stage.count}
                            </span>
                          </div>
                        </div>
                        <div className="h-6 w-full rounded-lg bg-slate-100 dark:bg-obsidian-900/90 border border-slate-200/70 dark:border-white/[0.05] p-1 overflow-hidden">
                          <div
                            className={`h-full rounded-md bg-gradient-to-r ${stage.gradient} bar-grow flex items-center justify-end pr-2`}
                            style={{ width: `${widthPct}%` }}
                          >
                            <span className="text-[9px] font-bold text-white/90">
                              {Math.round((stage.count / 6) * 100)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Footer Action */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => onNavigate("my-applications")}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100/90 dark:bg-white/[0.03] hover:bg-slate-200/70 dark:hover:bg-white/[0.07] border border-slate-200/80 dark:border-white/[0.07] text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-all group cursor-pointer"
            >
              <span>View Full Application Trajectory</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-all" />
            </button>
          </div>
        </div>

        {/* RIGHT PANEL (7 COLS): AI MATCHED OPPORTUNITIES */}
        <div
          ref={opportunitiesPanelRef}
          className="lg:col-span-7 rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.07] p-5 sm:p-6 shadow-xs dark:shadow-none transition-all"
        >
          {/* Header + Filter Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="font-display text-[15px] font-semibold text-slate-900 dark:text-white">
                AI Matched Opportunities
              </h2>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              {/* Work Mode Filters */}
              <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-obsidian-900 border border-slate-200/80 dark:border-white/[0.06]">
                {["All", "Remote", "Hybrid"].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setCurrentFilter(filter)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                      currentFilter === filter
                        ? "font-semibold bg-white dark:bg-obsidian-800 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onNavigate("find-jobs")}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors cursor-pointer"
              >
                <span>Explore All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Job Cards Container */}
          <div className="space-y-3">
            {filteredJobs.length === 0 ? (
              <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 dark:border-white/[0.08]">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No matched roles for "{currentFilter}" filter.
                </p>
              </div>
            ) : (
              filteredJobs.map((job) => {
                const ringColor =
                  job.match >= 85 ? "#10B981" : job.match >= 81 ? "#22D3EE" : "#818CF8";
                const dashOffset = 75.4 - (75.4 * job.match) / 100;

                return (
                  <article
                    key={job.id}
                    onClick={() => setSelectedDrawerJob(job)}
                    className="group cursor-pointer rounded-xl bg-slate-50/70 dark:bg-obsidian-900/70 hover:bg-white dark:hover:bg-obsidian-800/90 border border-slate-200/80 dark:border-white/[0.07] hover:border-indigo-500/40 dark:hover:border-indigo-400/35 p-4 transition-all hover:shadow-md dark:hover:shadow-none"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        {/* Title + Applied Badge */}
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
                            {job.title}
                          </h3>
                          {job.applied && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
                              Applied ✓
                            </span>
                          )}
                        </div>

                        {/* Company & Location */}
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {job.company}
                          </span>
                          <span>•</span>
                          <span>
                            {job.location} ({job.workMode})
                          </span>
                          <span>•</span>
                          <span className="text-slate-400 dark:text-slate-500">{job.posted}</span>
                        </p>

                        {/* Salary + Tags */}
                        <div className="pt-1 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            {job.salary}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">|</span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {job.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-slate-200/70 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.06]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right Controls: Match Ring + Save Bookmark + Chevron */}
                      <div className="flex items-center gap-2 shrink-0">
                        {/* Match Score Pill with Mini SVG Ring */}
                        <div className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08]">
                          <svg className="w-6 h-6 -rotate-90" viewBox="0 0 28 28">
                            <circle
                              cx="14"
                              cy="14"
                              r="12"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              className="text-slate-200 dark:text-white/[0.08]"
                            />
                            <circle
                              cx="14"
                              cy="14"
                              r="12"
                              fill="none"
                              stroke={ringColor}
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeDasharray="75.4"
                              strokeDashoffset={dashOffset}
                            />
                          </svg>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                            {job.match}%
                          </span>
                        </div>

                        {/* Bookmark Toggle */}
                        <button
                          type="button"
                          onClick={(e) => toggleSaveJob(e, job.id)}
                          className={`p-2 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors cursor-pointer ${
                            job.saved
                              ? "text-indigo-500 dark:text-indigo-400"
                              : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          }`}
                          title={job.saved ? "Remove bookmark" : "Save job"}
                        >
                          <Bookmark
                            className={`w-4 h-4 ${job.saved ? "fill-current" : ""}`}
                          />
                        </button>

                        {/* Arrow */}
                        <div className="hidden sm:flex w-7 h-7 rounded-full items-center justify-center bg-slate-200/60 dark:bg-white/[0.04] text-slate-400 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Panel Footer */}
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>Calibrated using real-time resume vector similarity.</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedDrawerJob(jobsData[0])}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-cyan-400 hover:underline self-start sm:self-auto cursor-pointer"
            >
              <span>Analyze Deep Match</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ==================== OVERLAY 1: JOB DETAIL & DEEP MATCH SLIDE-OVER DRAWER ==================== */}
      {selectedDrawerJob && (
        <div className="fixed inset-0 z-50 flex justify-end animate-fade-in">
          {/* Backdrop */}
          <div
            onClick={() => setSelectedDrawerJob(null)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Slide-over Content */}
          <div className="relative h-full w-full max-w-lg bg-white dark:bg-obsidian-900 border-l border-slate-200 dark:border-white/[0.08] shadow-2xl flex flex-col animate-slide-right z-10">
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.07] flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                    {selectedDrawerJob.match}% Deep Match
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {selectedDrawerJob.workMode} • {selectedDrawerJob.posted}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug truncate">
                  {selectedDrawerJob.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedDrawerJob.company} — {selectedDrawerJob.location}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDrawerJob(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Compensation Card */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-obsidian-850 border border-slate-200/80 dark:border-white/[0.07]">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Base Compensation
                  </p>
                  <p className="mt-1 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {selectedDrawerJob.salary}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-obsidian-850 border border-slate-200/80 dark:border-white/[0.07]">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Equity Package</p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {selectedDrawerJob.equity}
                  </p>
                </div>
              </div>

              {/* Role Overview */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Role Overview
                </h4>
                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedDrawerJob.summary}
                </p>
              </div>

              {/* Vector Similarity Breakdown */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-obsidian-850 border border-slate-200/80 dark:border-white/[0.07] space-y-3.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                    <span>Vector Similarity Breakdown</span>
                  </h4>
                  <span className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400">
                    Real-time sync
                  </span>
                </div>
                <div className="space-y-3">
                  {selectedDrawerJob.vectorBreakdown.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {item.score}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.07] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills Matched vs Missing */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Matched Skills ({selectedDrawerJob.matchedSkills.length})</span>
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDrawerJob.matchedSkills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 text-xs font-medium rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>Growth / Missing Keywords ({selectedDrawerJob.missingSkills.length})</span>
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDrawerJob.missingSkills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 text-xs font-medium rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Sticky Footer */}
            <div className="p-5 border-t border-slate-200/80 dark:border-white/[0.07] bg-slate-50/80 dark:bg-obsidian-950/60 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={(e) => toggleSaveJob(e, selectedDrawerJob.id)}
                className="px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-obsidian-850 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-obsidian-800 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    selectedDrawerJob.saved ? "fill-current text-indigo-500" : ""
                  }`}
                />
                <span>{selectedDrawerJob.saved ? "Saved" : "Save"}</span>
              </button>

              <button
                type="button"
                onClick={() => quickApply(selectedDrawerJob.id)}
                disabled={selectedDrawerJob.applied}
                className={`flex-1 py-2.5 px-5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  selectedDrawerJob.applied
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-default"
                    : "text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-glow-sm"
                }`}
              >
                {selectedDrawerJob.applied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Application Submitted</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>
                      {currentAtsScore > 0
                        ? `Quick Apply with ${currentAtsScore}% ATS Resume`
                        : "Quick Apply with Profile"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== OVERLAY 2: ATS RESUME AUDIT MODAL ==================== */}
      {isAtsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          {/* Backdrop */}
          <div
            onClick={() => setIsAtsModalOpen(false)}
            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
          />

          {/* Hidden File Input for Resume Upload */}
          <input
            type="file"
            ref={modalFileInputRef}
            onChange={handleUploadResumeFile}
            accept=".pdf,.docx,.txt"
            className="hidden"
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-xl rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-white/[0.09] shadow-2xl overflow-hidden animate-scale-in z-10 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.07] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center text-indigo-500 dark:text-indigo-400">
                  <FileScan className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    ATS Resume Semantic Audit
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {user?.fullName || "Candidate Profile"} • {latestAnalysis?.targetRole || "AI & Software Systems"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => modalFileInputRef.current?.click()}
                  disabled={atsScanning}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 border border-indigo-500/20 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  title="Upload a new resume to re-audit"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Upload New</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAtsModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 space-y-5 overflow-y-auto">
              {/* Scanning / Uploading State */}
              {atsScanning ? (
                <div className="py-8 text-center space-y-5 animate-fadeIn">
                  <div className="relative w-16 h-16 mx-auto rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center overflow-hidden shadow-[0_0_25px_rgba(99,102,241,0.25)]">
                    <FileText className="w-7 h-7 text-cyan-400 animate-pulse" />
                    <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-scan" />
                  </div>

                  <div className="space-y-2 max-w-sm mx-auto">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>ATS Semantic Audit in Progress</span>
                      </span>
                      <span className="font-mono text-cyan-400 font-bold">
                        {modalScanProgress}%
                      </span>
                    </div>

                    {/* Animated Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden relative">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-150 ease-out shadow-[0_0_12px_rgba(34,211,238,0.7)]"
                        style={{ width: `${modalScanProgress}%` }}
                      />
                    </div>

                    <p className="text-xs text-slate-600 dark:text-cyan-200 font-medium flex items-center justify-center gap-1.5 h-5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400 shrink-0" />
                      <span className="truncate">{modalScanPhase}</span>
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    <Zap className="w-3 h-3 text-cyan-400" />
                    <span>Turbo Mode • Elapsed: {modalScanElapsed}s</span>
                  </div>
                </div>
              ) : currentAtsScore > 0 ? (
                /* Results State */
                <div className="space-y-5 animate-fade-in">
                  {/* Score Hero */}
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 via-cyan-500/10 to-emerald-500/10 border border-indigo-500/20">
                    <div className="space-y-1">
                      <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full border ${scoreTier.badgeBg}`}>
                        {scoreTier.label}
                      </span>
                      <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {currentAtsScore} / 100 Orbital ATS Score
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {scoreTier.desc}
                      </p>
                    </div>
                    <div className="text-right shrink-0 pl-4">
                      <span className={`font-display text-4xl font-extrabold bg-gradient-to-r ${scoreTier.grad} bg-clip-text text-transparent`}>
                        {currentAtsScore}%
                      </span>
                    </div>
                  </div>

                  {/* Summary Feedback */}
                  {latestAnalysis?.summary && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06] text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong className="text-slate-900 dark:text-white font-semibold">Executive Assessment: </strong>
                      {latestAnalysis.summary}
                    </div>
                  )}

                  {/* 4-Dimension Breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Keyword Alignment */}
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-obsidian-900/70 border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          Keyword Alignment
                        </span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {latestAnalysis?.ats_compatibility?.sectionScores?.keywords ?? Math.min(100, Math.round(currentAtsScore * 0.98))}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.07] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                          style={{ width: `${latestAnalysis?.ats_compatibility?.sectionScores?.keywords ?? Math.min(100, Math.round(currentAtsScore * 0.98))}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {latestAnalysis?.keyword_suggestions?.length
                          ? `Suggested: ${latestAnalysis.keyword_suggestions.slice(0, 3).join(", ")}`
                          : "Core technical taxonomy alignment."}
                      </p>
                    </div>

                    {/* Impact Metrics */}
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-obsidian-900/70 border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          Quantified Impact
                        </span>
                        <span className="font-bold text-cyan-600 dark:text-cyan-400">
                          {latestAnalysis?.ats_compatibility?.sectionScores?.impact ?? Math.min(100, Math.round(currentAtsScore * 0.92))}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.07] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-cyan-400 transition-all duration-500"
                          style={{ width: `${latestAnalysis?.ats_compatibility?.sectionScores?.impact ?? Math.min(100, Math.round(currentAtsScore * 0.92))}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {latestAnalysis?.weaknesses?.[0] || "Benchmarked against XYZ outcome format."}
                      </p>
                    </div>

                    {/* Formatting & Parsing */}
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-obsidian-900/70 border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          Formatting &amp; Parsing
                        </span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">
                          {latestAnalysis?.ats_compatibility?.sectionScores?.readability ?? Math.min(100, Math.round(currentAtsScore * 0.95))}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.07] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-indigo-400 transition-all duration-500"
                          style={{ width: `${latestAnalysis?.ats_compatibility?.sectionScores?.readability ?? Math.min(100, Math.round(currentAtsScore * 0.95))}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {latestAnalysis?.ats_compatibility?.issues?.[0] || "Clean hierarchy, standard fonts and clear headings."}
                      </p>
                    </div>

                    {/* Section Completeness */}
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-obsidian-900/70 border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          Structure &amp; Completeness
                        </span>
                        <span className="font-bold text-violet-600 dark:text-violet-400">
                          {latestAnalysis?.ats_compatibility?.sectionScores?.completeness ?? Math.min(100, Math.round(currentAtsScore * 0.90))}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.07] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-violet-400 transition-all duration-500"
                          style={{ width: `${latestAnalysis?.ats_compatibility?.sectionScores?.completeness ?? Math.min(100, Math.round(currentAtsScore * 0.90))}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {latestAnalysis?.strengths?.[0] || "Full section coverage across experience, skills, and education."}
                      </p>
                    </div>
                  </div>

                  {/* Quick Upload Drop Area */}
                  <div
                    onClick={() => modalFileInputRef.current?.click()}
                    className="p-3.5 rounded-xl border border-dashed border-slate-300 dark:border-white/15 hover:border-indigo-500/50 bg-slate-50/50 dark:bg-white/[0.02] hover:bg-slate-100/50 dark:hover:bg-white/[0.04] transition-all text-center cursor-pointer group"
                  >
                    <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload an updated resume to recalculate your ATS score</span>
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                      Supports PDF, DOCX, or TXT
                    </span>
                  </div>
                </div>
              ) : (
                /* Empty / Initial Upload Prompt */
                <div className="py-8 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Upload Resume for ATS Audit
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                      Audit your resume structure, keyword alignment, and quantifiable business outcomes using our multi-dimensional rubric.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => modalFileInputRef.current?.click()}
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-glow-sm transition-all inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Select Resume (PDF, DOCX)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200/80 dark:border-white/[0.07] bg-slate-50/70 dark:bg-obsidian-900/60 flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsAtsModalOpen(false);
                  onNavigate("resume-analyzer");
                }}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Open Full AI Studio</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAtsModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    modalFileInputRef.current?.click();
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-glow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{currentAtsScore > 0 ? "Re-Audit Resume" : "Upload File"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== OVERLAY 3: COMMAND PALETTE (⌘K) ==================== */}
      {isCmdPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 animate-fade-in">
          {/* Backdrop */}
          <div
            onClick={() => setIsCmdPaletteOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Palette Box */}
          <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-white/[0.1] shadow-2xl overflow-hidden animate-scale-in z-10">
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/80 dark:border-white/[0.07]">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => {
                  setCmdQuery(e.target.value);
                  setCmdSelectedIndex(0);
                }}
                placeholder="Jump to jobs, AI tools, or actions..."
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                autoComplete="off"
              />
              <kbd className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/[0.08]">
                ESC
              </kbd>
            </div>

            {/* Command Results */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredCmdItems.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  No matching commands or roles found.
                </p>
              ) : (
                filteredCmdItems.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = idx === cmdSelectedIndex;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setIsCmdPaletteOpen(false);
                        item.action();
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-indigo-500/15 text-indigo-700 dark:text-white font-medium"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isSelected
                              ? "text-indigo-500 dark:text-indigo-400"
                              : "text-slate-400"
                          }`}
                        />
                        <span className="truncate">{item.title}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                        {item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="px-4 py-2.5 bg-slate-50 dark:bg-obsidian-900/70 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
              <span>Use ↑↓ to navigate, Enter to select</span>
              <span>TalentOrbit Command</span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TOAST NOTIFICATION CONTAINER ==================== */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 pointer-events-none max-w-sm w-[calc(100%-2.5rem)] sm:w-auto">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 dark:bg-obsidian-800 text-white border border-white/10 shadow-2xl text-xs font-medium animate-scale-in"
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <Sparkles className="w-4 h-4 shrink-0 text-indigo-400" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
