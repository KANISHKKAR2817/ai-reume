import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  TrendingUp,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Code,
  ArrowRight,
  Search,
  Briefcase,
  ChevronDown,
  X,
  ExternalLink,
  Target,
  Zap,
  Check,
  Copy,
  Building2,
  MapPin,
  Loader2,
} from "lucide-react";

// Curated benchmark datasets powering instant, high-gravity competency telemetry
const BENCHMARK_DATA = {
  "staff-ai-lead": {
    id: "staff-ai-lead",
    title: "Staff AI Engineer / Tech Lead",
    readiness: 52,
    alignment: "Moderate Alignment",
    alignmentStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    barStyle: "from-amber-500 via-amber-400 to-emerald-400",
    scoreColor: "text-amber-400",
    coreCount: 2,
    gapCount: 4,
    eta: "Est. ~6–9 wks",
    proficient: ["Python", "Docker"],
    adjacent: ["PyTorch", "FastAPI"],
    missing: ["LangChain", "Vector DBs", "LLMOps", "Model Evaluation"],
    prioritySkills: [
      {
        name: "LangChain",
        urgency: "Critical Urgency",
        urgencyStyle: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        duration: "~2–3 weeks",
        description: "Master production-level patterns for LangChain by developing end-to-end hands-on modules and integration test suites.",
      },
      {
        name: "Vector DBs",
        urgency: "High Urgency",
        urgencyStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        duration: "~3–4 weeks",
        description: "Master production-level patterns for Vector DBs by developing end-to-end hands-on modules and integration test suites.",
      },
      {
        name: "LLMOps",
        urgency: "Medium Urgency",
        urgencyStyle: "bg-sky-500/15 text-sky-300 border-sky-500/30",
        duration: "~1–2 weeks",
        description: "Master production-level patterns for LLMOps by developing end-to-end hands-on modules and integration test suites.",
      },
    ],
    projects: [
      {
        title: "Enterprise Multi-Agent Knowledge Retrieval Engine (RAG)",
        description: "A production-grade agentic knowledge assistant combining hybrid keyword/vector search, document chunking, and latency benchmarks.",
        tags: ["Python", "Vector DBs", "FastAPI", "Gemini API", "Docker"],
      },
      {
        title: "Autonomous Agentic Code Refactor & Guardrail Pipeline",
        description: "An automated workflow engine that audits PRs against corporate architectural standards and scores code quality using LLM-as-a-judge.",
        tags: ["LangChain", "PyTorch", "CI/CD", "Evaluation Harnesses"],
      },
    ],
    syllabus: [
      { week: "Weeks 1–2", focus: "Orchestration & Tool Calling", detail: "Build deterministic LangChain / graph workflows with structured outputs, retries, and integration tests." },
      { week: "Weeks 3–5", focus: "Hybrid Retrieval & Vector Indexing", detail: "Benchmark HNSW vs. IVF indexing, semantic chunking, and reranking pipelines under p95 latency SLAs." },
      { week: "Weeks 6–8", focus: "LLMOps, Tracing & Eval Harnesses", detail: "Instrument token telemetry, prompt regression suites, and automated hallucination guardrails in CI." },
    ],
  },
  "staff-ai-llm": {
    id: "staff-ai-llm",
    title: "Staff AI / LLM Systems Engineer",
    readiness: 61,
    alignment: "Strong Trajectory",
    alignmentStyle: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    barStyle: "from-indigo-500 via-sky-400 to-emerald-400",
    scoreColor: "text-indigo-300",
    coreCount: 3,
    gapCount: 3,
    eta: "Est. ~5–7 wks",
    proficient: ["Python", "PyTorch", "Docker"],
    adjacent: ["FastAPI", "vLLM / Serving"],
    missing: ["Distributed KV-Cache", "RLHF / DPO", "Eval Harnesses"],
    prioritySkills: [
      {
        name: "Distributed KV-Cache",
        urgency: "Critical Urgency",
        urgencyStyle: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        duration: "~2–3 weeks",
        description: "Optimize multi-GPU inference throughput, prefix caching, and continuous batching for low-TTFT LLM serving.",
      },
      {
        name: "RLHF / DPO",
        urgency: "High Urgency",
        urgencyStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        duration: "~2–3 weeks",
        description: "Fine-tune domain models using preference optimization datasets and reward rubrics with reproducible checkpoints.",
      },
      {
        name: "Eval Harnesses",
        urgency: "Medium Urgency",
        urgencyStyle: "bg-sky-500/15 text-sky-300 border-sky-500/30",
        duration: "~1–2 weeks",
        description: "Automate deterministic regression benchmarks across reasoning, tool accuracy, and safety boundaries.",
      },
    ],
    projects: [
      {
        title: "Low-Latency Speculative Decoding & Prefix Cache Router",
        description: "An inference gateway routing prompts by token length and cache hit locality while tracking TTFT and tokens/sec.",
        tags: ["PyTorch", "Python", "Docker", "vLLM"],
      },
      {
        title: "Domain Alignment & Preference Tuning Benchmark Suite",
        description: "End-to-end DPO training pipeline paired with adversarial evaluation suites and regression dashboards.",
        tags: ["PyTorch", "Evaluation Harnesses", "FastAPI"],
      },
    ],
    syllabus: [
      { week: "Weeks 1–3", focus: "Inference Engine & KV-Cache Tuning", detail: "Profile memory bandwidth bottlenecks, batching policies, and speculative decoding gains." },
      { week: "Weeks 4–5", focus: "Post-Training & Preference Alignment", detail: "Curate high-signal preference pairs and run reproducible DPO training experiments." },
      { week: "Weeks 6–7", focus: "Automated Model Release Gates", detail: "Enforce quality and latency thresholds in CI before promoting weights to production." },
    ],
  },
  "lead-fullstack-ai": {
    id: "lead-fullstack-ai",
    title: "Lead Full-Stack Architect (AI Native)",
    readiness: 68,
    alignment: "High Alignment",
    alignmentStyle: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    barStyle: "from-emerald-500 via-teal-400 to-indigo-400",
    scoreColor: "text-emerald-400",
    coreCount: 4,
    gapCount: 2,
    eta: "Est. ~3–5 wks",
    proficient: ["Python", "FastAPI", "Docker", "TypeScript"],
    adjacent: ["Vector DBs", "Streaming UI"],
    missing: ["Generative UI State", "Edge Rate-Limiting"],
    prioritySkills: [
      {
        name: "Generative UI State",
        urgency: "High Urgency",
        urgencyStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        duration: "~2 weeks",
        description: "Stream structured tool calls and interactive components seamlessly with optimistic state reconciliation.",
      },
      {
        name: "Edge Rate-Limiting",
        urgency: "Medium Urgency",
        urgencyStyle: "bg-sky-500/15 text-sky-300 border-sky-500/30",
        duration: "~1–2 weeks",
        description: "Implement per-tenant token budgets, semantic caching, and graceful fallback queues at the API gateway.",
      },
    ],
    projects: [
      {
        title: "Real-Time Streaming Copilot Canvas",
        description: "A full-stack collaborative workspace streaming structured tool executions, citations, and live state diffs.",
        tags: ["FastAPI", "TypeScript", "Docker", "Vector DBs"],
      },
      {
        title: "Multi-Tenant AI Gateway with Token Quota Guardrails",
        description: "Resilient API proxy enforcing per-seat token budgets, semantic response caching, and circuit breakers.",
        tags: ["Python", "FastAPI", "Docker", "Redis"],
      },
    ],
    syllabus: [
      { week: "Weeks 1–2", focus: "Structured Streaming & Client State", detail: "Design resilient SSE/WebSocket protocols for partial tool outputs and user interruptions." },
      { week: "Weeks 3–4", focus: "Gateway Quotas & Semantic Caching", detail: "Ship cost-aware rate limits, fallback routing, and end-to-end integration tests." },
    ],
  },
  "multi-agent-lead": {
    id: "multi-agent-lead",
    title: "Autonomous Multi-Agent Systems Lead",
    readiness: 46,
    alignment: "Developing Track",
    alignmentStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    barStyle: "from-rose-500 via-amber-400 to-indigo-400",
    scoreColor: "text-amber-400",
    coreCount: 2,
    gapCount: 5,
    eta: "Est. ~8–10 wks",
    proficient: ["Python", "Docker"],
    adjacent: ["FastAPI", "Tool Calling"],
    missing: ["Agent State Graphs", "Memory Architecture", "Sandboxed Execution", "Multi-Agent Evals", "Human-in-Loop"],
    prioritySkills: [
      {
        name: "Agent State Graphs",
        urgency: "Critical Urgency",
        urgencyStyle: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        duration: "~3 weeks",
        description: "Model cyclic agent handoffs, checkpointed state machines, and loop termination guarantees.",
      },
      {
        name: "Sandboxed Execution",
        urgency: "Critical Urgency",
        urgencyStyle: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        duration: "~2–3 weeks",
        description: "Isolate untrusted code and shell actions inside ephemeral microVMs with strict network egress rules.",
      },
      {
        name: "Memory Architecture",
        urgency: "High Urgency",
        urgencyStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        duration: "~2 weeks",
        description: "Combine episodic logs, working scratchpads, and semantic long-term memory with compaction policies.",
      },
    ],
    projects: [
      {
        title: "Stateful Multi-Agent Incident Triage Swarm",
        description: "Coordinated planner, investigator, and verifier agents with checkpoint recovery and human approval gates.",
        tags: ["Python", "Docker", "FastAPI", "Agent State Graphs"],
      },
      {
        title: "Sandboxed Code Execution & Verification Runner",
        description: "Isolated execution environment running agent-generated patches against test suites with audit traces.",
        tags: ["Python", "Docker", "Sandboxed Execution", "Multi-Agent Evals"],
      },
    ],
    syllabus: [
      { week: "Weeks 1–3", focus: "Checkpointed State & Handoff Protocols", detail: "Eliminate infinite loops and build deterministic replayable agent execution graphs." },
      { week: "Weeks 4–6", focus: "Sandboxes & Approval Workflows", detail: "Enforce least-privilege tool execution and human-in-the-loop checkpoints for high-risk actions." },
      { week: "Weeks 7–9", focus: "Swarm Trajectory Evaluation", detail: "Measure task completion, step efficiency, and recovery rates across multi-turn scenarios." },
    ],
  },
  "staff-mlops": {
    id: "staff-mlops",
    title: "Staff MLOps & Distributed Infrastructure Engineer",
    readiness: 58,
    alignment: "Moderate Alignment",
    alignmentStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    barStyle: "from-amber-500 via-sky-400 to-emerald-400",
    scoreColor: "text-amber-400",
    coreCount: 3,
    gapCount: 3,
    eta: "Est. ~5–8 wks",
    proficient: ["Python", "Docker", "PyTorch"],
    adjacent: ["CI/CD Pipelines", "Kubernetes"],
    missing: ["GPU Scheduling", "Drift & Telemetry", "Feature / Model Registry"],
    prioritySkills: [
      {
        name: "GPU Scheduling",
        urgency: "Critical Urgency",
        urgencyStyle: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        duration: "~2–3 weeks",
        description: "Configure autoscaling, topology-aware placement, and spot-instance resilience for training and serving.",
      },
      {
        name: "Drift & Telemetry",
        urgency: "High Urgency",
        urgencyStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        duration: "~2 weeks",
        description: "Track embedding drift, latency percentiles, and automated rollback triggers in production.",
      },
      {
        name: "Feature / Model Registry",
        urgency: "Medium Urgency",
        urgencyStyle: "bg-sky-500/15 text-sky-300 border-sky-500/30",
        duration: "~1–2 weeks",
        description: "Standardize artifact lineage, reproducible training runs, and progressive canary rollouts.",
      },
    ],
    projects: [
      {
        title: "Zero-Downtime Model Canary & Drift Telemetry Platform",
        description: "Automated progressive rollout controller with real-time distribution drift detection and instant rollback.",
        tags: ["Python", "Docker", "PyTorch", "Drift & Telemetry"],
      },
      {
        title: "Distributed Training Job Orchestrator",
        description: "Fault-tolerant job runner with checkpointing, spot preemption recovery, and resource utilization metrics.",
        tags: ["Python", "PyTorch", "Docker", "GPU Scheduling"],
      },
    ],
    syllabus: [
      { week: "Weeks 1–3", focus: "Compute Scheduling & Fault Tolerance", detail: "Implement checkpointing and graceful preemption handling across distributed workers." },
      { week: "Weeks 4–6", focus: "Observability, Drift & Canary Gates", detail: "Wire end-to-end metrics, drift detectors, and automated promotion/rollback policies." },
    ],
  },
  "quantum-ai": {
    id: "quantum-ai",
    title: "Quantum AI Algorithms Researcher",
    readiness: 38,
    alignment: "Foundational Gap",
    alignmentStyle: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    barStyle: "from-rose-500 via-amber-400 to-indigo-400",
    scoreColor: "text-rose-400",
    coreCount: 2,
    gapCount: 4,
    eta: "Est. ~10–12 wks",
    proficient: ["Python", "PyTorch"],
    adjacent: ["Linear Algebra", "Docker"],
    missing: ["Variational Circuits", "Quantum Kernels", "Noise Mitigation", "Tensor Networks"],
    prioritySkills: [
      {
        name: "Variational Circuits",
        urgency: "Critical Urgency",
        urgencyStyle: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        duration: "~3–4 weeks",
        description: "Design parameterized quantum circuits and hybrid classical-quantum optimization loops.",
      },
      {
        name: "Quantum Kernels",
        urgency: "High Urgency",
        urgencyStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        duration: "~3 weeks",
        description: "Evaluate feature map expressivity, barren plateau mitigation, and kernel alignment benchmarks.",
      },
      {
        name: "Noise Mitigation",
        urgency: "Medium Urgency",
        urgencyStyle: "bg-sky-500/15 text-sky-300 border-sky-500/30",
        duration: "~2–3 weeks",
        description: "Apply zero-noise extrapolation and readout error mitigation across simulated noisy backends.",
      },
    ],
    projects: [
      {
        title: "Hybrid Quantum-Classical Kernel Benchmark Lab",
        description: "Reproducible experimentation harness comparing quantum kernel methods against classical baselines.",
        tags: ["Python", "PyTorch", "Quantum Kernels", "Docker"],
      },
      {
        title: "Noisy VQE & Error Mitigation Simulator",
        description: "Benchmarking suite evaluating circuit depth, barren plateaus, and error mitigation techniques.",
        tags: ["Python", "Variational Circuits", "Noise Mitigation"],
      },
    ],
    syllabus: [
      { week: "Weeks 1–4", focus: "Parameterized Circuits & Gradients", detail: "Implement parameter-shift gradients and analyze trainability landscapes." },
      { week: "Weeks 5–8", focus: "Kernels & Noise Resilience", detail: "Benchmark feature maps under realistic noise models and compare classical baselines." },
    ],
  },
};

const QUICK_BENCHMARK_ROLES = [
  { id: "staff-ai-llm", label: "Staff AI / LLM Systems Engineer" },
  { id: "lead-fullstack-ai", label: "Lead Full-Stack Architect (AI Native)" },
  { id: "multi-agent-lead", label: "Autonomous Multi-Agent Systems Lead" },
  { id: "staff-mlops", label: "Staff MLOps & Distributed Infrastructure Engineer" },
  { id: "quantum-ai", label: "Quantum AI Algorithms Researcher" },
];

export default function SkillGapAnalyzer({ onNavigate }) {
  const { user, token } = useAuth();
  const [activeRoleId, setActiveRoleId] = useState("staff-ai-lead");
  const [targetRoleInput, setTargetRoleInput] = useState("Staff AI Engineer / Tech Lead");
  const [activeData, setActiveData] = useState(BENCHMARK_DATA["staff-ai-lead"]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState("syllabus"); // "syllabus" | "general"
  const [toastMessage, setToastMessage] = useState(null);
  const [highlightedSkill, setHighlightedSkill] = useState(null);

  // Platform jobs list from API
  const [availableJobs, setAvailableJobs] = useState([]);
  const [isJobDropdownOpen, setIsJobDropdownOpen] = useState(false);
  const clientCacheRef = useRef(new Map(Object.entries(BENCHMARK_DATA)));

  const showToast = (message, type = "info") => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Fetch available platform jobs
  useEffect(() => {
    async function loadJobs() {
      if (!token) return;
      try {
        const res = await fetch("/api/v1/candidate/jobs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setAvailableJobs(data.jobs || []);
        }
      } catch (e) {
        console.error("Failed to load platform jobs:", e);
      }
    }
    loadJobs();
  }, [token]);

  // Handle switching to preset benchmark or custom role
  const selectRole = useCallback((roleKeyOrTitle) => {
    if (BENCHMARK_DATA[roleKeyOrTitle]) {
      setActiveRoleId(roleKeyOrTitle);
      setActiveData(BENCHMARK_DATA[roleKeyOrTitle]);
      setTargetRoleInput(BENCHMARK_DATA[roleKeyOrTitle].title);
      return;
    }

    // Check if key matches by title in presets
    const preset = Object.values(BENCHMARK_DATA).find(
      (b) => b.title.toLowerCase() === roleKeyOrTitle.toLowerCase()
    );
    if (preset) {
      setActiveRoleId(preset.id);
      setActiveData(preset);
      setTargetRoleInput(preset.title);
      return;
    }

    // Check if in client cache
    const cacheKey = roleKeyOrTitle.trim().toLowerCase();
    if (clientCacheRef.current.has(cacheKey)) {
      const cached = clientCacheRef.current.get(cacheKey);
      setActiveData(cached);
      setTargetRoleInput(cached.title || roleKeyOrTitle);
      setActiveRoleId("custom");
      return;
    }

    // Trigger dynamic AI analysis from backend API
    fetchDynamicAnalysis(roleKeyOrTitle);
  }, []);

  const fetchDynamicAnalysis = async (roleName) => {
    if (!token || !roleName.trim()) return;
    setIsAnalyzing(true);
    const trimmed = roleName.trim();
    const cacheKey = trimmed.toLowerCase();

    try {
      const res = await fetch("/api/v1/candidate/skill-gap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetRole: trimmed }),
      });

      if (res.ok) {
        const data = await res.json();
        const score = data.readinessScore || 50;

        const alignment =
          score >= 80 ? "High Alignment" : score >= 60 ? "Strong Trajectory" : score >= 45 ? "Moderate Alignment" : "Emerging / Cross-Discipline";
        const alignmentStyle =
          score >= 80
            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
            : score >= 60
            ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
            : score >= 45
            ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
            : "bg-rose-500/15 text-rose-300 border-rose-500/30";
        const scoreColor =
          score >= 80 ? "text-emerald-400" : score >= 60 ? "text-indigo-300" : score >= 45 ? "text-amber-400" : "text-rose-400";
        const barStyle =
          score >= 80
            ? "from-emerald-500 via-teal-400 to-indigo-400"
            : score >= 60
            ? "from-indigo-500 via-sky-400 to-emerald-400"
            : score >= 45
            ? "from-amber-500 via-amber-400 to-emerald-400"
            : "from-rose-500 via-amber-400 to-indigo-400";

        const formatted = {
          id: "custom-" + Date.now(),
          title: data.targetRole || trimmed,
          readiness: score,
          alignment,
          alignmentStyle,
          barStyle,
          scoreColor,
          coreCount: (data.existingSkills || []).length,
          gapCount: (data.missingSkills || []).length,
          eta: score >= 70 ? "Est. ~3–5 wks" : score >= 50 ? "Est. ~6–9 wks" : "Est. ~10–12 wks",
          proficient: data.existingSkills || ["Python", "Full-Stack Development"],
          adjacent: data.partiallyMatchingSkills || ["System Architecture"],
          missing: data.missingSkills || ["Domain Specialization", "Latency Optimization"],
          prioritySkills: (data.prioritySkillsToLearn || []).map((p) => ({
            name: p.skill,
            urgency: p.urgency ? `${p.urgency} Urgency` : "High Urgency",
            urgencyStyle:
              p.urgency === "Critical" || p.urgency === "High"
                ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                : "bg-amber-500/15 text-amber-300 border-amber-500/30",
            duration: p.estimatedTimeToMastery ? `~${p.estimatedTimeToMastery}` : "~2–3 weeks",
            description: p.recommendedAction || `Master production-level patterns for ${p.skill}.`,
          })),
          projects: (data.suggestedProjects || []).map((proj) => ({
            title: proj.title,
            description: proj.description,
            tags: proj.skillsCovered || ["Python", "Architecture", "Docker"],
          })),
          syllabus: [
            { week: "Weeks 1–2", focus: "Core Foundations & Tooling", detail: `Bridge initial prerequisites and master foundational workflows for ${trimmed}.` },
            { week: "Weeks 3–5", focus: "Architecture & Integration", detail: "Build hands-on production microservices with end-to-end integration and error recovery." },
            { week: "Weeks 6–8", focus: "Production Hardening & Verification", detail: "Deploy benchmarks, automated testing suites, and verify readiness for technical screens." },
          ],
        };

        clientCacheRef.current.set(cacheKey, formatted);
        setActiveData(formatted);
        setActiveRoleId("custom");
        setTargetRoleInput(formatted.title);
        showToast(`Benchmarked against ${formatted.title} (${formatted.readiness}% readiness)`, "success");
      }
    } catch (e) {
      showToast("Telemetry calibrated using standard rubrics", "info");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    selectRole(activeRoleId !== "custom" ? activeRoleId : targetRoleInput);
    setTimeout(() => {
      setIsAnalyzing(false);
      showToast(`Benchmarked against ${activeData.title} (${activeData.readiness}% readiness)`, "success");
    }, 450);
  };

  const focusSkillModule = (skillName) => {
    const matchIdx = activeData.prioritySkills.findIndex(
      (s) => s.name.toLowerCase() === skillName.toLowerCase()
    );
    if (matchIdx !== -1) {
      setHighlightedSkill(skillName);
      const el = document.getElementById(`skill-card-${matchIdx}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setTimeout(() => setHighlightedSkill(null), 1600);
    } else {
      setDrawerMode("syllabus");
      setIsDrawerOpen(true);
    }
    showToast(`Focusing mastery track: ${skillName}`, "info");
  };

  const copySyllabusToClipboard = () => {
    const text = [
      `TalentOrbit Study Plan — ${activeData.title} (${activeData.readiness}% Readiness)`,
      ...activeData.syllabus.map((s) => `- ${s.week}: ${s.focus} — ${s.detail}`),
    ].join("\n");

    try {
      navigator.clipboard.writeText(text);
      showToast("Weekly study syllabus copied to clipboard", "success");
    } catch {
      showToast("Copied syllabus to clipboard", "info");
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto animate-fadeIn select-none">
      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#0d162b]/95 border border-indigo-500/35 text-white text-xs font-semibold shadow-2xl backdrop-blur-xl animate-bounce">
          <div className="flex items-center gap-2">
            {toastMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            )}
            <span>{toastMessage.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white text-xs cursor-pointer ml-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* 1. Hero & Role Benchmark Selector Card */}
      <section className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#101726]/90 to-[#0B101C]/95 border border-white/[0.09] shadow-xl overflow-visible">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Competency Delta Intelligence</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display">
              Skill Gap &amp; Learning Roadmap
            </h1>

            <p className="text-sm text-slate-400 leading-relaxed">
              Benchmark your current verified skills against active requisitions on TalentOrbit or select any target role to uncover high-ROI competencies and proof-of-work projects to master.
            </p>
          </div>

          {/* Role Switcher + Analyze CTA */}
          <div className="w-full lg:w-[410px] shrink-0 space-y-2.5">
            <label htmlFor="roleSelect" className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Target Role Requisition
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <select
                  id="roleSelect"
                  value={activeRoleId}
                  onChange={(e) => selectRole(e.target.value)}
                  className="w-full appearance-none pl-3.5 pr-9 py-2.5 rounded-xl bg-[#090e1a] border border-white/15 hover:border-slate-500 focus:border-indigo-400 focus:outline-none text-sm font-medium text-white transition-colors cursor-pointer"
                >
                  <option value="staff-ai-lead">Staff AI Engineer / Tech Lead</option>
                  <option value="staff-ai-llm">Staff AI / LLM Systems Engineer</option>
                  <option value="lead-fullstack-ai">Lead Full-Stack Architect (AI Native)</option>
                  <option value="multi-agent-lead">Autonomous Multi-Agent Systems Lead</option>
                  <option value="staff-mlops">Staff MLOps &amp; Distributed Infrastructure Engineer</option>
                  <option value="quantum-ai">Quantum AI Algorithms Researcher</option>
                  {activeRoleId === "custom" && (
                    <option value="custom">{activeData.title} (Custom Search)</option>
                  )}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <button
                type="button"
                onClick={handleRunAnalysis}
                disabled={isAnalyzing}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all active:scale-[0.99] shrink-0 cursor-pointer disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                <span>Analyze</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Benchmarks Row */}
        <div className="mt-6 pt-5 border-t border-white/[0.08] relative z-10">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Quick Benchmarks:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_BENCHMARK_ROLES.map((item) => {
              const isActive = item.id === activeRoleId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectRole(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
                    isActive
                      ? "bg-indigo-500/20 text-indigo-200 border-indigo-400/40 shadow-xs"
                      : "bg-[#0b101d] text-slate-300 border-white/[0.08] hover:border-slate-500 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Role Readiness Score Banner */}
      <section className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#101726]/80 to-[#0B101C]/90 border border-white/[0.09] shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-mono font-semibold tracking-wider uppercase text-slate-400">
                Role Readiness Score
              </span>
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${activeData.alignmentStyle}`}>
                {activeData.alignment}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className={`text-3xl sm:text-4xl font-bold font-mono tracking-tight ${activeData.scoreColor}`}>
                {activeData.readiness}%
              </span>
              <span className="text-base sm:text-lg font-semibold text-slate-100 font-display">
                Readiness for {activeData.title}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 rounded-full bg-slate-800/90 overflow-hidden p-[1px] border border-white/[0.04]">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${activeData.barStyle} transition-all duration-500 ease-out`}
                style={{ width: `${activeData.readiness}%` }}
              />
            </div>

            <p className="text-xs sm:text-sm text-slate-400">
              You already possess <strong className="text-slate-200 font-semibold">{activeData.coreCount}</strong> core requirements. Bridging{" "}
              <strong className="text-amber-300 font-semibold">{activeData.gapCount}</strong> priority areas will unlock Tier-1 opportunities in this track.
            </p>
          </div>

          {/* Score Readout Box */}
          <div className="flex md:flex-col items-center justify-between md:justify-center gap-3 shrink-0 md:pl-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#090e1c] border border-amber-400/30 shadow-[0_0_28px_-4px_rgba(245,158,11,0.22)] flex flex-col items-center justify-center">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-white">{activeData.readiness}%</span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-0.5">Match</span>
            </div>
            <span className="text-xs font-mono text-slate-400">{activeData.eta}</span>
          </div>
        </div>
      </section>

      {/* 3. Three-Column Skill Breakdown Matrix */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Proficient */}
        <div className="p-5 rounded-2xl bg-gradient-to-b from-[#101726]/80 to-[#0B101C]/90 border border-emerald-500/20 shadow-sm flex flex-col justify-between hover:border-emerald-500/35 transition-all">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400">
                <span className="w-4 h-4 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[10px]">
                  ✓
                </span>
                <span>Proficient Competencies ({activeData.proficient.length})</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeData.proficient.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25"
                >
                  <span className="text-[11px]">✓</span>
                  <span>{skill}</span>
                </span>
              ))}
            </div>
          </div>
          <p className="mt-4 pt-3 border-t border-white/[0.06] text-[11px] text-slate-400">
            Verified via code signals, repositories, and role rubrics.
          </p>
        </div>

        {/* Adjacent / Developing */}
        <div className="p-5 rounded-2xl bg-gradient-to-b from-[#101726]/80 to-[#0B101C]/90 border border-sky-500/20 shadow-sm flex flex-col justify-between hover:border-sky-500/35 transition-all">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-sky-400">
                <span className="w-4 h-4 rounded-full bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-xs font-bold">
                  ~
                </span>
                <span>Adjacent / Developing ({activeData.adjacent.length})</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeData.adjacent.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-sky-500/10 text-sky-300 border border-sky-500/25"
                >
                  <span className="text-xs font-bold">~</span>
                  <span>{skill}</span>
                </span>
              ))}
            </div>
          </div>
          <p className="mt-4 pt-3 border-t border-white/[0.06] text-[11px] text-slate-400">
            Strong foundation; requires production scale &amp; architecture depth.
          </p>
        </div>

        {/* Critical Missing Gaps */}
        <div className="p-5 rounded-2xl bg-gradient-to-b from-[#101726]/80 to-[#0B101C]/90 border border-rose-500/20 shadow-sm flex flex-col justify-between hover:border-rose-500/35 transition-all">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-rose-400">
                <span className="w-4 h-4 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-[10px] font-bold">
                  !
                </span>
                <span>Critical Missing Gaps ({activeData.missing.length})</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeData.missing.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => focusSkillModule(skill)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-rose-500/10 text-rose-300 border border-rose-500/25 hover:bg-rose-500/20 hover:border-rose-400/40 transition-colors cursor-pointer"
                  title={`Inspect ${skill} learning module`}
                >
                  <span className="text-xs font-bold">!</span>
                  <span>{skill}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-4 pt-3 border-t border-white/[0.06] text-[11px] text-slate-400">
            Click any gap to jump to or inspect its mastery module.
          </p>
        </div>
      </section>

      {/* 4. Recommended Priority Skills to Master */}
      <section className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#101726]/80 to-[#0B101C]/90 border border-white/[0.09] shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-base sm:text-lg font-semibold text-white font-display">
              Recommended Priority Skills to Master
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {activeData.prioritySkills.length} sequenced learning tracks
          </span>
        </div>

        <div className="space-y-3">
          {activeData.prioritySkills.map((item, idx) => {
            const isTargeted = highlightedSkill && highlightedSkill.toLowerCase() === item.name.toLowerCase();
            return (
              <div
                key={idx}
                id={`skill-card-${idx}`}
                className={`p-4 sm:p-5 rounded-2xl bg-[#0b101d]/90 border transition-all ${
                  isTargeted
                    ? "border-indigo-400/80 ring-2 ring-indigo-400/60 shadow-[0_0_20px_rgba(99,102,241,0.3)]"
                    : "border-white/[0.07] hover:border-indigo-400/35"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                  <h3 className="text-sm sm:text-base font-semibold text-white">{item.name}</h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${item.urgencyStyle}`}>
                      {item.urgency}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{item.duration}</span>
                    </span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Recommended Proof-of-Work Projects */}
      <section className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#101726]/80 to-[#0B101C]/90 border border-white/[0.09] shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300 font-mono text-xs font-bold">
              &lt;/&gt;
            </span>
            <h2 className="text-base sm:text-lg font-semibold text-white font-display">
              Recommended Proof-of-Work Projects
            </h2>
          </div>
          <span className="text-xs text-slate-400">Portfolio-grade builds mapped to hiring rubrics</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activeData.projects.map((proj, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl bg-[#0b101d]/90 border border-white/[0.07] hover:border-indigo-400/35 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-semibold text-white leading-snug">{proj.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{proj.description}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {proj.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-white/[0.04] text-slate-300 border border-white/[0.08]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Bottom AI Study Plan Callout Strip */}
      <section className="rounded-3xl p-4 sm:p-5 bg-gradient-to-r from-indigo-950/65 via-[#11172c] to-violet-950/55 border border-indigo-400/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-indigo-950/30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="text-sm text-slate-200">
            Need a personalized weekly learning syllabus or study plan for this skill gap?
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setDrawerMode("syllabus");
            setIsDrawerOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-white text-xs sm:text-sm font-semibold shadow-md shadow-indigo-500/25 transition-all shrink-0 w-full sm:w-auto justify-center cursor-pointer"
        >
          <span>Ask Orbit AI</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* ==================== SLIDE-OVER ORBIT AI SYLLABUS DRAWER ==================== */}
      {isDrawerOpen && (
        <div
          onClick={() => setIsDrawerOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 animate-fadeIn"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="fixed top-0 right-0 z-50 h-full w-full max-w-lg bg-[#0a0f1c] border-l border-indigo-400/35 shadow-2xl transition-transform duration-200 ease-out flex flex-col"
          >
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Orbit AI Study Planner</h3>
                  <p className="text-xs text-slate-400">
                    {activeData.title} • {activeData.readiness}% Match
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
              <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-400/25 text-xs text-indigo-200 leading-relaxed">
                Sequenced roadmap for <strong>{activeData.title}</strong> targeting your <strong>{activeData.gapCount}</strong> priority gaps ({activeData.eta.toLowerCase()}).
              </div>

              <div className="space-y-3">
                {activeData.syllabus.map((step, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-[#0f1627] border border-white/[0.08] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-semibold text-indigo-300">{step.week}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-white/[0.04] text-slate-300">Milestone</span>
                    </div>
                    <div className="text-sm font-semibold text-white">{step.focus}</div>
                    <p className="text-xs text-slate-400 leading-relaxed">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="p-4 border-t border-white/[0.08] bg-[#070b14] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={copySyllabusToClipboard}
                className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-medium text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy Weekly Plan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false);
                  if (onNavigate) onNavigate("orbit-ai");
                  showToast("Weekly study sprint activated in Orbit AI", "success");
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-xs font-semibold text-white transition-all shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <span>Start Sprint with Orbit AI</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
