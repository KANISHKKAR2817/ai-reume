import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import AIFeedbackBar from "../common/AIFeedbackBar";
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Briefcase,
  TrendingUp,
  Copy,
  Check,
  ExternalLink,
  ChevronDown,
  MapPin,
  DollarSign,
  Search,
  X,
  ShieldCheck,
  Award,
  Send,
} from "lucide-react";

// Curated Requisition datasets for Orbital Job Matching Intelligence
const PRESET_REQUISITIONS = {
  "neuralflow-llm": {
    id: "job-1",
    code: "REQ-8841",
    roleTitle: "Staff AI / LLM Systems Engineer",
    company: "NeuralFlow Technologies",
    location: "Hybrid · San Francisco / Remote",
    compensation: "$240k – $295k",
    score: 76,
    rating: "Rating: Moderate Alignment",
    roleHeading: "Staff AI / LLM Systems Engineer at NeuralFlow Technologies",
    formulaParts: { skills: 17.5, exp: 22.5, proj: 18, edu: 9.2, cert: 8.8 },
    matchedSkills: [
      { name: "Python", evidence: "Core systems & distributed inference pipelines across 6 years." },
      { name: "Docker", evidence: "Containerized multi-service deployments & reproducible runtime images." },
      { name: "React", evidence: "Built internal observability & evaluation consoles for model workflows." },
      { name: "TypeScript", evidence: "Type-safe frontend tooling and API client layers." },
    ],
    gapSkills: [
      { name: "PyTorch", tip: "Highlight custom tensor/autograd debugging or model quantization workflows." },
      { name: "LangChain", tip: "Reference structured agent/chain orchestration or custom retriever abstractions." },
      { name: "Vector DBs", tip: "Connect indexing, embeddings, and low-latency similarity search experience." },
      { name: "FastAPI", tip: "Map async Python service APIs (e.g., Flask/gRPC/Starlette) to FastAPI patterns." },
    ],
    domainPercent: 90,
    domainTitle: "Domain Experience Relevance (90%)",
    domainDescText:
      "Candidate possesses 6 years of domain experience compared to 5+ years required for Staff AI / LLM Systems Engineer.",
    tenureRatio: "6.0y / 5.0y+",
    breakdown: [
      { id: 1, label: "1. Required Skills (35%)", earned: 17.5, max: 35, color: "from-cyan-400 to-sky-500", textColor: "text-cyan-300" },
      { id: 2, label: "2. Experience Depth (25%)", earned: 22.5, max: 25, color: "from-cyan-400 to-indigo-400", textColor: "text-cyan-300" },
      { id: 3, label: "3. Project Relevance (20%)", earned: 18, max: 20, color: "from-emerald-400 to-teal-400", textColor: "text-emerald-400" },
      { id: 4, label: "4. Education (10%)", earned: 9.2, max: 10, color: "from-indigo-400 to-purple-400", textColor: "text-indigo-300" },
      { id: 5, label: "5. Certifications & Criteria (10%)", earned: 8.8, max: 10, color: "from-amber-400 to-orange-400", textColor: "text-amber-300" },
    ],
    recommendations: [
      "Highlight specific hands-on achievements using python and docker in interview discussions.",
      "Prepare talking points explaining rapid adaptability to pytorch.",
    ],
  },
  "aether-infra": {
    id: "job-2",
    code: "REQ-9012",
    roleTitle: "Lead Full-Stack Architect (AI Native)",
    company: "Aether AI Cloud",
    location: "Remote · North America",
    compensation: "$255k – $310k",
    score: 82,
    rating: "Rating: Strong Alignment",
    roleHeading: "Lead Full-Stack Architect (AI Native) at Aether AI Cloud",
    formulaParts: { skills: 24.5, exp: 22.0, proj: 17.5, edu: 9.2, cert: 8.8 },
    matchedSkills: [
      { name: "TypeScript", evidence: "Architectural frontend leadership and typed component design system." },
      { name: "Next.js", evidence: "Production streaming SSR, server actions, and edge runtime routing." },
      { name: "Python", evidence: "Backend microservices and tool-calling validation micro-layers." },
      { name: "Docker", evidence: "Containerized reproducible development environments and staging." },
    ],
    gapSkills: [
      { name: "Rust WASM", tip: "Demonstrate high-throughput client-side parsing using WebAssembly workers." },
      { name: "Edge Caching", tip: "Highlight stale-while-revalidate and distributed Cloudflare/Fastly caching." },
    ],
    domainPercent: 94,
    domainTitle: "Domain Experience Relevance (94%)",
    domainDescText:
      "Candidate possesses 6 years of domain experience compared to 5+ years required for Lead Full-Stack Architect.",
    tenureRatio: "6.0y / 5.0y+",
    breakdown: [
      { id: 1, label: "1. Required Skills (35%)", earned: 24.5, max: 35, color: "from-cyan-400 to-sky-500", textColor: "text-cyan-300" },
      { id: 2, label: "2. Experience Depth (25%)", earned: 22.0, max: 25, color: "from-cyan-400 to-indigo-400", textColor: "text-cyan-300" },
      { id: 3, label: "3. Project Relevance (20%)", earned: 17.5, max: 20, color: "from-emerald-400 to-teal-400", textColor: "text-emerald-400" },
      { id: 4, label: "4. Education (10%)", earned: 9.2, max: 10, color: "from-indigo-400 to-purple-400", textColor: "text-indigo-300" },
      { id: 5, label: "5. Certifications & Criteria (10%)", earned: 8.8, max: 10, color: "from-amber-400 to-orange-400", textColor: "text-amber-300" },
    ],
    recommendations: [
      "Lead with architecture trade-offs balancing throughput, latency, and streaming UI performance.",
      "Quantify uptime improvements and deployment velocity gains from recent projects.",
    ],
  },
  "nexus-agents": {
    id: "job-4",
    code: "REQ-9148",
    roleTitle: "Autonomous Multi-Agent Systems Lead",
    company: "Nexus Intelligence Labs",
    location: "San Francisco, CA · Hybrid",
    compensation: "$220k – $265k",
    score: 79,
    rating: "Rating: Moderate-High Alignment",
    roleHeading: "Autonomous Multi-Agent Systems Lead at Nexus Intelligence Labs",
    formulaParts: { skills: 21.0, exp: 22.0, proj: 18.0, edu: 9.2, cert: 8.8 },
    matchedSkills: [
      { name: "Python", evidence: "Data ingestion, evaluation harnesses, and backend LLM services." },
      { name: "React", evidence: "Interactive prompt & retrieval inspection UIs." },
      { name: "TypeScript", evidence: "End-to-end typed streaming client components." },
    ],
    gapSkills: [
      { name: "Multi-Agent Evals", tip: "Detail groundedness metrics, multi-turn task completion, and step efficiency." },
      { name: "Sandboxed Execution", tip: "Discuss microVM isolation, network egress filters, and audit traces." },
    ],
    domainPercent: 90,
    domainTitle: "Domain Experience Relevance (90%)",
    domainDescText:
      "Candidate possesses 6 years of domain experience compared to 4+ years required for Autonomous Multi-Agent Systems Lead.",
    tenureRatio: "6.0y / 4.0y+",
    breakdown: [
      { id: 1, label: "1. Required Skills (35%)", earned: 21.0, max: 35, color: "from-cyan-400 to-sky-500", textColor: "text-cyan-300" },
      { id: 2, label: "2. Experience Depth (25%)", earned: 22.0, max: 25, color: "from-cyan-400 to-indigo-400", textColor: "text-cyan-300" },
      { id: 3, label: "3. Project Relevance (20%)", earned: 18.0, max: 20, color: "from-emerald-400 to-teal-400", textColor: "text-emerald-400" },
      { id: 4, label: "4. Education (10%)", earned: 9.2, max: 10, color: "from-indigo-400 to-purple-400", textColor: "text-indigo-300" },
      { id: 5, label: "5. Certifications & Criteria (10%)", earned: 8.8, max: 10, color: "from-amber-400 to-orange-400", textColor: "text-amber-300" },
    ],
    recommendations: [
      "Walk through concrete retrieval precision improvements and failure-mode mitigations.",
      "Highlight full-stack TypeScript + Python shipping speed on production AI features.",
    ],
  },
};

export default function AIJobMatching({ initialJob = null, onNavigate }) {
  const { user, token } = useAuth();
  const [platformJobs, setPlatformJobs] = useState([]);
  const [currentReqKey, setCurrentReqKey] = useState("neuralflow-llm");
  const [activeData, setActiveData] = useState(PRESET_REQUISITIONS["neuralflow-llm"]);
  const [loading, setLoading] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [completedRecs, setCompletedRecs] = useState(new Set());
  const [inspectedEvidence, setInspectedEvidence] = useState(null);
  const [selectedGapTip, setSelectedGapTip] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (title, message) => {
    setToastMessage({ title, message });
    setTimeout(() => setToastMessage(null), 3800);
  };

  // Load platform published jobs & auto-calibrate first live job match
  useEffect(() => {
    async function fetchPlatformJobs() {
      if (!token) return;
      try {
        const res = await fetch("/api/v1/candidate/jobs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const jobs = data.jobs || [];
          setPlatformJobs(jobs);
          if (!initialJob?.id && jobs.length > 0) {
            handleSelectJob(jobs[0].id, { skipPresetFallback: true });
          }
        }
      } catch (e) {
        console.error("Failed to load platform jobs:", e);
      }
    }
    fetchPlatformJobs();
  }, [token]);

  // Handle incoming initialJob if passed from Discover or Overview
  useEffect(() => {
    if (initialJob?.id) {
      handleSelectJob(initialJob.id, { skipPresetFallback: true });
    }
  }, [initialJob]);

  // Switch requisition handler
  const handleSelectJob = async (jobKeyOrId, opts = {}) => {
    if (!opts.skipPresetFallback && PRESET_REQUISITIONS[jobKeyOrId]) {
      setCurrentReqKey(jobKeyOrId);
      setActiveData(PRESET_REQUISITIONS[jobKeyOrId]);
      setInspectedEvidence(null);
      setSelectedGapTip(null);
      return;
    }

    // Fetch live calibrated match from backend
    if (!token) return;
    setLoading(true);
    setCurrentReqKey(jobKeyOrId);

    try {
      const res = await fetch(`/api/v1/candidate/match/${jobKeyOrId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        const match = data.match || {};
        const job = data.job || {};

        const score = match.matchScore || 50;
        const skillsEarned = match.dimensionPoints?.skillsPoints !== undefined
          ? parseFloat(match.dimensionPoints.skillsPoints)
          : Math.round((score * 0.35) * 10) / 10;
        const expEarned = match.dimensionPoints?.experiencePoints !== undefined
          ? parseFloat(match.dimensionPoints.experiencePoints)
          : Math.round((score * 0.25) * 10) / 10;
        const projEarned = match.dimensionPoints?.projectPoints !== undefined
          ? parseFloat(match.dimensionPoints.projectPoints)
          : Math.round((score * 0.20) * 10) / 10;
        const eduEarned = match.dimensionPoints?.educationPoints !== undefined
          ? parseFloat(match.dimensionPoints.educationPoints)
          : 5.0;
        const certEarned = match.dimensionPoints?.certificationsPoints !== undefined
          ? parseFloat(match.dimensionPoints.certificationsPoints)
          : 5.0;

        const breakdownItems = Array.isArray(match.requirementBreakdown) ? match.requirementBreakdown : [];

        const matchedSkillObjs = (match.matchingSkills || []).map((s) => {
          const reqEntry = breakdownItems.find((b) => b.requirement?.toLowerCase().includes(s.toLowerCase()));
          return {
            name: s,
            evidence: reqEntry?.candidateEvidence || "Verified competency in candidate dossier.",
          };
        });

        const gapSkillObjs = (match.missingSkills || []).map((s) => {
          const reqEntry = breakdownItems.find((b) => b.requirement?.toLowerCase().includes(s.toLowerCase()));
          return {
            name: s,
            tip: reqEntry?.explanation || `Document concrete project evidence or implementation work using ${s}.`,
          };
        });

        const dynamicReq = {
          id: job.id || jobKeyOrId,
          code: `REQ-${(job.id || "001").replace(/\D/g, "").padStart(4, "8")}`,
          roleTitle: job.title || "Target Position",
          company: job.company || "Enterprise Partner",
          location: `${job.workMode || "Remote"} · ${job.location || "North America"}`,
          compensation: job.salary || "Compensation not specified",
          score,
          scoringVersion: match.scoringVersion || "match-v2.1.0",
          rating: `Rating: ${match.matchRating || (score >= 80 ? "Strong Alignment" : "Moderate Alignment")}`,
          roleHeading: `${job.title} at ${job.company}`,
          formulaParts: {
            skills: skillsEarned,
            exp: expEarned,
            proj: projEarned,
            edu: eduEarned,
            cert: certEarned,
          },
          matchedSkills: matchedSkillObjs,
          gapSkills: gapSkillObjs,
          domainPercent: match.experienceRelevance?.score || 55,
          domainTitle: `Domain Experience Relevance (${match.experienceRelevance?.score || 55}%)`,
          domainDescText: match.experienceRelevance?.explanation || "Evaluated domain tenure against role expectations.",
          tenureRatio: `${user?.profile?.experienceYears ?? "?"}y / ${job.experienceRange || "Unspecified"}`,
          breakdown: [
            { id: 1, label: "1. Required Skills (35%)", earned: skillsEarned, max: 35, color: "from-cyan-400 to-sky-500", textColor: "text-cyan-300" },
            { id: 2, label: "2. Experience Depth (25%)", earned: expEarned, max: 25, color: "from-cyan-400 to-indigo-400", textColor: "text-cyan-300" },
            { id: 3, label: "3. Project Relevance (20%)", earned: projEarned, max: 20, color: "from-emerald-400 to-teal-400", textColor: "text-emerald-400" },
            { id: 4, label: "4. Education (10%)", earned: eduEarned, max: 10, color: "from-indigo-400 to-purple-400", textColor: "text-indigo-300" },
            { id: 5, label: "5. Certifications & Criteria (10%)", earned: certEarned, max: 10, color: "from-amber-400 to-orange-400", textColor: "text-amber-300" },
          ],
          recommendations: match.recommendations || [],
          unknownInformation: match.unknownInformation || [],
        };

        setActiveData(dynamicReq);
        setInspectedEvidence(null);
        setSelectedGapTip(null);
      }
    } catch (e) {
      console.error("Match fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  const toggleRecommendation = (recKey) => {
    setCompletedRecs((prev) => {
      const next = new Set(prev);
      if (next.has(recKey)) next.delete(recKey);
      else next.add(recKey);
      return next;
    });
  };

  const exportMatchReport = () => {
    const summaryText = `${activeData.roleHeading} | Alignment: ${activeData.score}% (${activeData.rating}) | Matched: ${activeData.matchedSkills.map((s) => s.name).join(", ")} | Gaps: ${activeData.gapSkills.map((g) => g.name).join(", ")}`;

    try {
      navigator.clipboard.writeText(summaryText);
      showToast("Dossier Summary Copied", `Copied ${activeData.score}% alignment brief for ${activeData.code}.`);
    } catch {
      showToast("Summary Ready", summaryText);
    }
  };

  // Filter matched/gap skills by search query
  const filteredMatchedSkills = useMemo(() => {
    if (!searchFilter.trim()) return activeData.matchedSkills;
    const q = searchFilter.toLowerCase();
    return activeData.matchedSkills.filter(
      (s) => s.name.toLowerCase().includes(q) || s.evidence.toLowerCase().includes(q)
    );
  }, [activeData, searchFilter]);

  const filteredGapSkills = useMemo(() => {
    if (!searchFilter.trim()) return activeData.gapSkills;
    const q = searchFilter.toLowerCase();
    return activeData.gapSkills.filter(
      (s) => s.name.toLowerCase().includes(q) || s.tip.toLowerCase().includes(q)
    );
  }, [activeData, searchFilter]);

  // Circumference for the radial gauge
  const radius = 50;
  const circumference = 2 * Math.PI * radius; // ~314.16
  const strokeOffset = circumference - (activeData.score / 100) * circumference;

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto animate-fadeIn select-none">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-start gap-3 max-w-sm rounded-2xl border border-cyan-400/40 bg-[#0B1124]/95 px-4 py-3 text-sm text-slate-100 shadow-2xl backdrop-blur-xl animate-bounce">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300">
            <Check className="h-3.5 w-3.5" />
          </span>
          <div className="flex-1">
            <p className="font-semibold text-white">{toastMessage.title}</p>
            <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">{toastMessage.message}</p>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white p-0.5 cursor-pointer ml-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 1. Intelligence Header & Requisition Selector */}
      <section className="relative p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#11182D]/90 to-[#0B1020]/95 border border-white/[0.09] shadow-xl overflow-visible">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span>Explainable Semantic Alignment</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display">
              AI Job Matching Intelligence
            </h1>
            <p className="text-sm leading-relaxed text-slate-400">
              Inspect objective qualification alignment between your candidate dossier and specific company openings—complete with weighted rubrics, unmatched keyword diagnostics, and interview readiness cues.
            </p>
          </div>

          {/* Requisition Switcher */}
          <div className="w-full lg:w-96 shrink-0 rounded-2xl border border-white/[0.09] bg-[#070B16]/80 p-3.5 shadow-inner">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="requisitionSelect" className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Select Requisition
              </label>
              <span className="font-mono text-[11px] text-cyan-400 font-bold">{activeData.code}</span>
            </div>
            <div className="relative">
              <select
                id="requisitionSelect"
                value={currentReqKey}
                onChange={(e) => handleSelectJob(e.target.value)}
                className="w-full appearance-none rounded-xl border border-white/15 bg-[#0d1324] py-2.5 pl-3.5 pr-10 text-xs sm:text-sm font-medium text-white focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/30 transition cursor-pointer"
              >
                <optgroup label="Benchmark Requisitions">
                  <option value="neuralflow-llm">Staff AI / LLM Systems Engineer | NeuralFlow Technologies</option>
                  <option value="aether-infra">Lead Full-Stack Architect (AI Native) | Aether AI Cloud</option>
                  <option value="nexus-agents">Autonomous Multi-Agent Systems Lead | Nexus Intelligence</option>
                </optgroup>
                {platformJobs.length > 0 && (
                  <optgroup label="Live Published Requisitions">
                    {platformJobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title} | {j.company}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
              <span className="truncate">{activeData.location}</span>
              <span className="font-mono text-slate-200 font-bold shrink-0">{activeData.compensation}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Primary Alignment Score Hero Bento */}
      <section className="relative p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#11182D]/85 to-[#0B1020]/90 border border-white/[0.09] shadow-xl">
        {loading ? (
          <div className="p-16 text-center space-y-3">
            <Loader2 className="w-8 h-8 mx-auto text-cyan-400 animate-spin" />
            <p className="text-xs font-mono text-slate-400">Calibrating semantic alignment vectors...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Radial Score Gauge */}
            <div className="flex flex-col items-center justify-center lg:col-span-4 xl:col-span-3 rounded-2xl border border-white/[0.08] bg-[#070B16]/70 p-5 shadow-inner">
              <div className="relative flex h-36 w-36 items-center justify-center">
                <svg className="h-36 w-36 -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="rgba(30, 41, 59, 0.8)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="url(#orbitalGaugeGrad)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference.toFixed(2)}
                    strokeDashoffset={strokeOffset.toFixed(2)}
                    className="transition-all duration-700 ease-out"
                  />
                  <defs>
                    <linearGradient id="orbitalGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#22D3EE" />
                      <stop offset="100%" stopColor="#34D399" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-extrabold tracking-tight text-white font-mono">{activeData.score}%</span>
                  <span className="mt-0.5 font-mono text-[10px] font-semibold tracking-widest text-cyan-300 uppercase">
                    Alignment
                  </span>
                </div>
              </div>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>{activeData.rating}</span>
              </div>
            </div>

            {/* Role Summary & Weighted Formula Equation */}
            <div className="lg:col-span-8 xl:col-span-9 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-cyan-400 font-semibold">Target Opening</p>
                  <h2 className="mt-0.5 text-xl font-bold text-white sm:text-2xl font-display">
                    {activeData.roleHeading}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={exportMatchReport}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] hover:bg-white/[0.09] hover:border-cyan-400/40 px-3.5 py-2 text-xs font-medium text-slate-200 transition-all cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Copy Dossier Summary</span>
                  </button>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate("find-jobs")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md transition-all cursor-pointer"
                    >
                      <span>Apply in Discover</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Score of <span className="font-semibold text-white">{activeData.score}%</span> reflects a weighted calculation:{" "}
                <span className="font-mono text-xs text-cyan-300">Skills ({activeData.formulaParts?.skills ?? activeData.breakdown?.[0]?.earned ?? 0}/35)</span>{" + "}
                <span className="font-mono text-xs text-cyan-300">Experience ({activeData.formulaParts?.exp ?? activeData.breakdown?.[1]?.earned ?? 0}/25)</span>{" + "}
                <span className="font-mono text-xs text-emerald-300">Projects ({activeData.formulaParts?.proj ?? activeData.breakdown?.[2]?.earned ?? 0}/20)</span>{" + "}
                <span className="font-mono text-xs text-indigo-300">Education ({activeData.formulaParts?.edu ?? activeData.breakdown?.[3]?.earned ?? 0}/10)</span>{" + "}
                <span className="font-mono text-xs text-amber-300">Certifications ({activeData.formulaParts?.cert ?? activeData.breakdown?.[4]?.earned ?? 0}/10)</span>.
              </p>

              {/* Interactive Component Pills */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 pt-1">
                {activeData.breakdown.map((item) => (
                  <div key={item.id} className="rounded-xl border border-white/[0.07] bg-[#070B16]/60 px-3 py-2.5">
                    <div className="text-[11px] text-slate-400 truncate">
                      {item.label.replace(/^\d+\.\s*/, "")}
                    </div>
                    <div className={`mt-0.5 font-mono text-sm font-semibold ${item.textColor}`}>
                      {item.earned} <span className="text-slate-500 font-normal">/ {item.max}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Matching Qualifications & Skill Gaps Bento */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Matching Qualifications */}
        <div className="p-6 rounded-3xl bg-gradient-to-b from-[#11182D]/80 to-[#0B1020]/90 border border-emerald-500/20 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                  <Check className="h-4 w-4" />
                </span>
                <h3 className="text-base font-semibold text-white font-display">
                  Matching Qualifications ({activeData.matchedSkills.length})
                </h3>
              </div>
              <span className="font-mono text-[11px] text-emerald-400 font-semibold">Verified Evidence</span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {filteredMatchedSkills.map((skill) => (
                <button
                  key={skill.name}
                  type="button"
                  onClick={() => {
                    setInspectedEvidence(`${skill.name}: ${skill.evidence}`);
                    showToast(`Matched Evidence · ${skill.name}`, skill.evidence);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-950/40 px-3.5 py-2 text-xs sm:text-sm font-medium text-emerald-300 hover:border-emerald-400/70 hover:bg-emerald-900/40 transition-all cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>{skill.name}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-4 pt-3 border-t border-white/[0.06] text-xs text-slate-400">
            {inspectedEvidence ? (
              <span className="text-emerald-300 font-medium">{inspectedEvidence}</span>
            ) : (
              "Click any verified skill chip to inspect matching evidence from your candidate dossier."
            )}
          </p>
        </div>

        {/* Gaps / Unmatched Keywords */}
        <div className="p-6 rounded-3xl bg-gradient-to-b from-[#11182D]/80 to-[#0B1020]/90 border border-amber-500/20 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <h3 className="text-base font-semibold text-white font-display">
                  Gaps / Unmatched Keywords ({activeData.gapSkills.length})
                </h3>
              </div>
              <span className="font-mono text-[11px] text-amber-400 font-semibold">Upskill / Framing</span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {filteredGapSkills.map((gap) => (
                <button
                  key={gap.name}
                  type="button"
                  onClick={() => {
                    setSelectedGapTip(`${gap.name} — ${gap.tip}`);
                    showToast(`Gap Focus · ${gap.name}`, gap.tip);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-950/35 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-300 hover:border-amber-400/70 hover:bg-amber-900/35 transition-all cursor-pointer"
                >
                  <span className="font-mono text-amber-400 font-bold">-</span>
                  <span>{gap.name}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-200/90 leading-relaxed">
            {selectedGapTip || "Select a gap keyword to view adjacent experience bridges and preparation tips."}
          </p>
        </div>
      </section>

      {/* 4. Domain Experience Relevance Banner */}
      <section className="p-6 rounded-3xl bg-gradient-to-b from-[#11182D]/80 to-[#0B1020]/90 border border-white/[0.09] shadow-lg">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/15 border border-indigo-400/30 text-indigo-300">
                <Briefcase className="h-4 w-4" />
              </span>
              <h3 className="text-base font-semibold text-white font-display">
                {activeData.domainTitle}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {activeData.domainDescText}
            </p>
          </div>

          <div className="w-full md:w-64 shrink-0">
            <div className="flex justify-between font-mono text-xs mb-1.5">
              <span className="text-slate-400">Tenure Ratio</span>
              <span className="text-cyan-300 font-semibold">{activeData.tenureRatio}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 transition-all duration-700"
                style={{ width: `${activeData.domainPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Two-Sided Matching Breakdown (35/25/20/10/10) */}
      <section className="p-6 rounded-3xl bg-gradient-to-b from-[#11182D]/80 to-[#0B1020]/90 border border-white/[0.09] shadow-lg">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base sm:text-lg font-semibold text-white font-display">
              Two-Sided Matching Breakdown <span className="font-mono text-sm text-slate-400">(35/25/20/10/10)</span>
            </h3>
          </div>
          <span className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-slate-300">
            Standardized Allocation
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeData.breakdown.map((item) => {
            const pct = Math.min(100, Math.max(0, (item.earned / item.max) * 100));
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-white/[0.07] bg-[#070B16]/65 p-4 hover:border-slate-700 transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs sm:text-sm font-semibold text-slate-100">{item.label}</span>
                  <span className={`font-mono text-sm font-semibold ${item.textColor}`}>
                    {item.earned} <span className="text-slate-500 font-normal">/ {item.max}</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-700`}
                    style={{ width: `${pct.toFixed(1)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Demographic Neutrality Guarantee */}
      <section className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/50 via-emerald-900/20 to-slate-900/60 p-4 sm:p-5 shadow-lg shadow-emerald-950/20">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-emerald-200">
              Demographic Neutrality Guarantee
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              Calculated strictly on technical skills, professional tenure, and project relevance. Zero demographic or protected attributes evaluated.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Recommendations to Elevate Selection Probability */}
      <section className="p-6 rounded-3xl bg-gradient-to-b from-[#11182D]/80 to-[#0B1020]/90 border border-white/[0.09] shadow-lg space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
              <Sparkles className="h-4 w-4" />
            </span>
            <h3 className="text-base sm:text-lg font-semibold text-white font-display">
              Recommendations to Elevate Your Selection Probability
            </h3>
          </div>
          <span className="font-mono text-xs text-slate-400">Interactive Checklist</span>
        </div>

        <div className="space-y-3">
          {activeData.recommendations.map((recText, idx) => {
            const recKey = `${activeData.code}-${idx}`;
            const isDone = completedRecs.has(recKey);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleRecommendation(recKey)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                  isDone
                    ? "border-emerald-500/35 bg-emerald-950/25 text-slate-300"
                    : "border-white/[0.07] bg-[#070B16]/65 text-slate-200 hover:border-cyan-400/40"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${isDone ? "bg-emerald-400" : "bg-cyan-400"}`} />
                  <span className={`text-xs sm:text-sm leading-relaxed ${isDone ? "line-through text-slate-400" : "text-slate-200"}`}>
                    {recText}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                    isDone
                      ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                      : "border-white/10 bg-white/[0.05] text-slate-400"
                  }`}
                >
                  {isDone ? "Prepared" : "Mark Ready"}
                </span>
              </button>
            );
          })}
        </div>
        <AIFeedbackBar
          task="job_match"
          scoringVersion={activeData.scoringVersion || "match-v2.1.0"}
          targetId={activeData.id}
        />
      </section>
    </div>
  );
}
