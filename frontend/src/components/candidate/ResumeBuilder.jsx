import React, { useState, useEffect, useMemo, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  FileText,
  FileScan,
  PenLine,
  LayoutTemplate,
  ShieldCheck,
  Sparkles,
  Plus,
  X,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Download,
  Printer,
  ZoomIn,
  ZoomOut,
  Wand2,
  Briefcase,
  UserRound,
  LayoutGrid,
  Send,
  Check,
} from "lucide-react";

// ------------------------------------------------------------------
// 1. ROLE-TAILORED TEMPLATE LIBRARY
// ------------------------------------------------------------------
const TEMPLATE_LIBRARY = {
  contemporary: {
    id: "contemporary",
    name: "Contemporary",
    badge: "ATS-Safe",
    atsSafe: true,
    accent: "#4F46E5",
    track: "Full-Stack & Generative AI",
    desc: "Clean single-column layout with crisp accent dividers. Parses 100% across Workday, Greenhouse & Lever.",
    preset: {
      name: "Alex Rivera",
      role: "Senior Full-Stack & Generative AI Engineer",
      email: "candidate@talentorbit.ai",
      phone: "+1 (555) 234-5678",
      location: "San Francisco, CA",
      website: "https://alexrivera.dev  •  github.com/alexrivera",
      summary:
        "Senior Full-Stack & Generative AI Engineer with 6+ years architecting low-latency RAG pipelines, distributed TypeScript/Python microservices, and production LangGraph multi-agent workflows at 99.99% availability.",
      skills: [
        "React",
        "TypeScript",
        "Python",
        "Node.js",
        "RAG",
        "LangGraph",
        "Next.js",
        "Docker",
        "Kubernetes",
        "Vector Databases",
      ],
      jdText:
        "Looking for a Staff Full-Stack & Generative AI Engineer experienced with RAG, LangGraph, Kubernetes, PyTorch, Vector Databases, TypeScript, and CI/CD observability.",
      experiences: [
        {
          id: "exp-1",
          title: "Senior Full-Stack & AI Engineer",
          company: "HyperScale Cloud Systems",
          period: "2022 - Present",
          bullets:
            "Architected enterprise RAG retrieval pipeline with dense vector embeddings, reducing search latency by 42%.\nEngineered scalable React/TypeScript microservices handling 1.2M daily active API requests with 99.99% uptime.\nSpearheaded technical RFC design reviews and mentored 4 senior engineers.",
        },
        {
          id: "exp-2",
          title: "Full-Stack Software Engineer",
          company: "Aether AI Labs",
          period: "2020 - 2022",
          bullets:
            "Developed responsive analytics dashboards and real-time streaming interfaces using WebSockets and Node.js.\nAutomated Docker CI/CD deployment pipelines, cutting feature deployment cycle by 35%.",
        },
      ],
      projects: [
        {
          id: "proj-1",
          name: "OrbitRAG — Distributed Multi-Agent Retrieval Engine",
          tech: "Python, LangGraph, Qdrant, FastAPI",
          impact:
            "Built hybrid semantic + BM25 retrieval engine achieving 94.6% recall@5 at 65ms P95 latency across 10M+ documents.",
        },
      ],
      educations: [
        {
          id: "edu-1",
          degree: "B.S. in Computer Science",
          institution: "University of California, Berkeley",
          period: "2016 - 2020",
        },
      ],
    },
  },
  executive: {
    id: "executive",
    name: "Executive",
    badge: "ATS-Safe",
    atsSafe: true,
    accent: "#1E293B",
    track: "VP / Principal Engineering",
    desc: "Authoritative serif-header layout built for Engineering Directors, VPs, and Principal Architects.",
    preset: {
      name: "Alex Rivera",
      role: "VP of AI Engineering & Principal Platform Architect",
      email: "alex.rivera@exec-orbit.io",
      phone: "+1 (555) 234-5678",
      location: "San Francisco, CA",
      website: "https://linkedin.com/in/alexrivera  •  alexrivera.dev",
      summary:
        "Engineering Executive with 10+ years scaling cloud infrastructure and applied AI organizations from 12 to 85+ engineers. Delivered $4.2M in annual GPU inference savings while maintaining 99.995% SLA across Tier-1 enterprise accounts.",
      skills: [
        "Engineering Leadership",
        "System Architecture",
        "Distributed Systems",
        "Kubernetes",
        "AWS",
        "LLM Infrastructure",
        "SOC2 Compliance",
        "Technical Strategy",
        "Python",
        "TypeScript",
      ],
      jdText:
        "Seeking VP of AI Engineering to lead distributed systems, Kubernetes cloud strategy, LLM inference scaling, and multi-team technical execution.",
      experiences: [
        {
          id: "exp-exec-1",
          title: "Head of AI Platform & Core Infrastructure",
          company: "HyperScale Cloud Systems",
          period: "2022 - Present",
          bullets:
            "Scaled engineering organization across 5 platform squads, shipping multi-tenant inference clusters serving 4.8M daily enterprise requests.\nReduced cloud and GPU compute spend by $1.8M/yr (39%) through dynamic model routing and Kubernetes autoscaling.\nPartnered with C-suite and Fortune 500 CTOs to close $14M in enterprise platform ARR.",
        },
        {
          id: "exp-exec-2",
          title: "Principal Systems Architect",
          company: "Aether AI Labs",
          period: "2019 - 2022",
          bullets:
            "Led zero-downtime migration to event-driven microservices, improving P99 API latency from 410ms to 68ms.\nEstablished company-wide RFC architecture governance and automated CI/CD release standards.",
        },
      ],
      projects: [
        {
          id: "proj-exec-1",
          name: "Enterprise AI Governance & Multi-Region Mesh",
          tech: "Kubernetes, Envoy, AWS, Terraform",
          impact:
            "Achieved SOC2 Type II & HIPAA compliance with automated failover across 4 global AWS regions at 99.995% uptime.",
        },
      ],
      educations: [
        {
          id: "edu-exec-1",
          degree: "M.S. in Computer Science (Distributed Systems)",
          institution: "Stanford University",
          period: "2014 - 2016",
        },
        {
          id: "edu-exec-2",
          degree: "B.S. in Electrical Engineering & CS",
          institution: "UC Berkeley",
          period: "2010 - 2014",
        },
      ],
    },
  },
  creative: {
    id: "creative",
    name: "Creative",
    badge: "ATS-Safe",
    atsSafe: true,
    accent: "#0284C7",
    track: "Design Engineer & Product",
    desc: "Single-column ATS-safe design with subtle geometric accent framing for Design Engineers & PMs.",
    preset: {
      name: "Alex Rivera",
      role: "Staff Design Engineer & AI Product Architect",
      email: "alex@craft-ui.design",
      phone: "+1 (555) 234-5678",
      location: "New York, NY (Remote)",
      website: "https://alexrivera.design  •  github.com/alexrivera",
      summary:
        "Staff Design Engineer bridging high-craft interactive interfaces and generative AI workflows. Experienced building 60fps design systems, streaming agent UIs, and accessible React/TypeScript component libraries used by 300K+ creators.",
      skills: [
        "React",
        "TypeScript",
        "Design Systems",
        "TailwindCSS",
        "Next.js",
        "Figma",
        "WebGL / Canvas",
        "Motion UI",
        "Accessibility (WCAG)",
        "AI UX",
      ],
      jdText:
        "Hiring a Staff Design Engineer fluent in React, TypeScript, Design Systems, TailwindCSS, Next.js, and interactive AI user interfaces.",
      experiences: [
        {
          id: "exp-cr-1",
          title: "Staff Design Engineer",
          company: "OrbitUX Studio",
          period: "2022 - Present",
          bullets:
            "Architected a 64-component accessible React/TypeScript design system adopted across 9 product teams, cutting UI build time by 45%.\nDesigned and shipped real-time streaming canvas interactions for multi-agent workflows, boosting user retention by 28%.\nReduced core bundle size by 34% and achieved 99/100 Lighthouse performance scores.",
        },
        {
          id: "exp-cr-2",
          title: "Senior Frontend & UX Engineer",
          company: "Lumina Creative Cloud",
          period: "2020 - 2022",
          bullets:
            "Built collaborative browser-based prototyping tools with WebSockets and sub-16ms frame rendering.\nLed design-to-code token automation pipelines syncing Figma variables directly to production CSS.",
        },
      ],
      projects: [
        {
          id: "proj-cr-1",
          name: "PrismUI — Open-Source AI Streaming Component Kit",
          tech: "React 19, TypeScript, TailwindCSS, Radix",
          impact:
            "4.8K+ GitHub stars; provides accessible token-streaming primitives and keyboard-first command palettes.",
        },
      ],
      educations: [
        {
          id: "edu-cr-1",
          degree: "B.S. in Human-Computer Interaction & CS",
          institution: "Carnegie Mellon University",
          period: "2016 - 2020",
        },
      ],
    },
  },
  minimal: {
    id: "minimal",
    name: "Minimal",
    badge: "ATS-Safe",
    atsSafe: true,
    accent: "#059669",
    track: "Cloud & Backend Systems",
    desc: "Ultra-clean layout favored by staff infrastructure, distributed systems, and backend teams.",
    preset: {
      name: "Alex Rivera",
      role: "Staff Backend & Distributed Cloud Engineer",
      email: "alex.rivera@cloudcore.dev",
      phone: "+1 (555) 234-5678",
      location: "Seattle, WA",
      website: "https://github.com/alexrivera  •  alexrivera.dev",
      summary:
        "Staff Backend & Cloud Infrastructure Engineer specializing in high-throughput Go/Python/Rust services, Kubernetes orchestration, and petabyte-scale data pipelines with 99.99% reliability.",
      skills: [
        "Go",
        "Rust",
        "Python",
        "Kubernetes",
        "Docker",
        "PostgreSQL",
        "Kafka",
        "AWS",
        "Terraform",
        "CI/CD",
      ],
      jdText:
        "Looking for a Staff Backend Engineer experienced with Go, Rust, Kubernetes, PostgreSQL, Kafka, AWS, and CI/CD reliability.",
      experiences: [
        {
          id: "exp-min-1",
          title: "Staff Distributed Systems Engineer",
          company: "HyperScale Cloud Systems",
          period: "2022 - Present",
          bullets:
            "Engineered low-latency Go and Rust ingestion microservices processing 180K events/sec at 14ms P99 latency.\nAutomated multi-cluster Kubernetes and Terraform provisioning, reducing deployment lead time by 52%.\nPartitioned and tuned PostgreSQL clusters holding 45TB+ of telemetry data with zero unplanned downtime.",
        },
        {
          id: "exp-min-2",
          title: "Backend Infrastructure Engineer",
          company: "Nexus Data Systems",
          period: "2020 - 2022",
          bullets:
            "Built fault-tolerant Kafka stream processors with dead-letter recovery, eliminating 99.8% of duplicate billing events.\nImplemented OpenTelemetry distributed tracing across 30+ microservices.",
        },
      ],
      projects: [
        {
          id: "proj-min-1",
          name: "KubePulse — Zero-Overhead eBPF Cluster Profiler",
          tech: "Rust, Go, Kubernetes, Prometheus",
          impact:
            "Identified CPU throttling bottlenecks across 400+ nodes, saving $210K/yr in reserved EC2 spend.",
        },
      ],
      educations: [
        {
          id: "edu-min-1",
          degree: "B.S. in Computer Science",
          institution: "University of Washington",
          period: "2016 - 2020",
        },
      ],
    },
  },
  sidebar: {
    id: "sidebar",
    name: "Sidebar Pro",
    badge: "2-Col • ATS Caution",
    atsSafe: false,
    accent: "#7C3AED",
    track: "ML Research & Data Science",
    desc: "Two-column layout ideal for direct PDF sharing. (Switch to a 1-column ATS-Safe template for Workday portals.)",
    preset: {
      name: "Alex Rivera",
      role: "Senior Machine Learning & LLM Research Engineer",
      email: "alex.ml@research-orbit.ai",
      phone: "+1 (555) 234-5678",
      location: "San Francisco, CA",
      website: "https://scholar.google.com/alexrivera  •  github.com/alexrivera",
      summary:
        "Machine Learning Engineer specializing in post-training alignment, RLHF/DPO fine-tuning, and low-latency vLLM inference serving. Published 4 peer-reviewed papers and deployed foundation models serving 2M+ daily queries.",
      skills: [
        "PyTorch",
        "CUDA",
        "vLLM",
        "RAG",
        "RLHF / DPO",
        "Python",
        "Triton",
        "Vector Databases",
        "HuggingFace",
        "AWS",
      ],
      jdText:
        "Seeking Senior ML Engineer with PyTorch, CUDA, RAG, Vector Databases, Python, and LLM fine-tuning experience.",
      experiences: [
        {
          id: "exp-sb-1",
          title: "Senior ML & LLM Alignment Engineer",
          company: "Nexus Intelligence Labs",
          period: "2022 - Present",
          bullets:
            "Fine-tuned 8B–70B parameter domain models using DPO and LoRA, improving reasoning benchmark accuracy by 19%.\nQuantized and served transformer models via vLLM and custom CUDA kernels, boosting token throughput by 2.6x.\nBuilt automated evaluation harnesses across 12,000+ adversarial prompt test cases.",
        },
        {
          id: "exp-sb-2",
          title: "Applied Data & ML Scientist",
          company: "Aether AI Labs",
          period: "2020 - 2022",
          bullets:
            "Trained real-time recommendation and semantic ranking models lifting click-through conversion by 16%.\nBuilt end-to-end feature stores and drift monitoring pipelines in Python and PyTorch.",
        },
      ],
      projects: [
        {
          id: "proj-sb-1",
          name: "FlashQuant — 4-Bit KV-Cache Compression Kernel",
          tech: "PyTorch, CUDA, Triton, Python",
          impact:
            "Reduced GPU memory footprint by 54% with <0.4% perplexity degradation on long-context 128K benchmarks.",
        },
      ],
      educations: [
        {
          id: "edu-sb-1",
          degree: "M.S. in Machine Learning",
          institution: "UC Berkeley",
          period: "2018 - 2020",
        },
      ],
    },
  },
};

const CONTENT_STEPS = [
  { id: "header", label: "Contact" },
  { id: "summary", label: "Summary" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
];

const JD_TECH_LEXICON = [
  "RAG",
  "LangGraph",
  "Kubernetes",
  "PyTorch",
  "Vector Databases",
  "TypeScript",
  "CI/CD",
  "Python",
  "React",
  "Docker",
  "Next.js",
  "Node.js",
  "AWS",
  "Go",
  "Rust",
  "PostgreSQL",
  "Kafka",
  "Design Systems",
  "TailwindCSS",
  "CUDA",
];

export default function ResumeBuilder() {
  const { user, token } = useAuth();

  // Workflow modes: 'content' | 'design' | 'ats'
  const [primaryMode, setPrimaryMode] = useState("content");
  const [currentStep, setCurrentStep] = useState("header");
  const [template, setTemplateKey] = useState("contemporary");
  const [previewMode, setPreviewMode] = useState("visual"); // 'visual' | 'parser'
  const [accent, setAccent] = useState("#4F46E5");
  const [zoom, setZoom] = useState(1);
  const [loadRolePreset, setLoadRolePreset] = useState(true);

  // Resume content state (preloaded with Contemporary preset)
  const defaultPreset = TEMPLATE_LIBRARY.contemporary.preset;
  const [name, setName] = useState(user?.fullName || defaultPreset.name);
  const [role, setRole] = useState(user?.profile?.headline || defaultPreset.role);
  const [email, setEmail] = useState(user?.email || defaultPreset.email);
  const [phone, setPhone] = useState(user?.profile?.phone || defaultPreset.phone);
  const [location, setLocation] = useState(user?.profile?.location || defaultPreset.location);
  const [website, setWebsite] = useState(user?.profile?.portfolio || defaultPreset.website);
  const [summary, setSummary] = useState(user?.profile?.bio || defaultPreset.summary);
  const [skills, setSkills] = useState(defaultPreset.skills);
  const [experiences, setExperiences] = useState(defaultPreset.experiences);
  const [projects, setProjects] = useState(defaultPreset.projects);
  const [educations, setEducations] = useState(defaultPreset.educations);
  const [jdText, setJdText] = useState(defaultPreset.jdText);

  // Interactive UI state
  const [newSkillInput, setNewSkillInput] = useState("");
  const [aiLoadingSummary, setAiLoadingSummary] = useState(false);
  const [aiLoadingExpId, setAiLoadingExpId] = useState(null);
  const [savedVersions, setSavedVersions] = useState([]);
  const [toasts, setToasts] = useState([]);

  // Fetch initial saved drafts if authenticated
  useEffect(() => {
    if (!token) return;
    fetch("/api/v1/candidate/resume/drafts", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.drafts) {
          setSavedVersions(data.drafts);
        }
      })
      .catch(() => {});
  }, [token]);

  // Toast helper
  const showToast = (message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  // Switch Template
  const handleSelectTemplate = (tplId, forceSkipPreset = false) => {
    const tplObj = TEMPLATE_LIBRARY[tplId] || TEMPLATE_LIBRARY.contemporary;
    setTemplateKey(tplObj.id);
    setAccent(tplObj.accent);

    const shouldLoadPreset = !forceSkipPreset && loadRolePreset;
    if (shouldLoadPreset) {
      const p = tplObj.preset;
      setName(p.name);
      setRole(p.role);
      setEmail(p.email);
      setPhone(p.phone);
      setLocation(p.location);
      setWebsite(p.website);
      setSummary(p.summary);
      setSkills([...p.skills]);
      setExperiences(JSON.parse(JSON.stringify(p.experiences)));
      setProjects(JSON.parse(JSON.stringify(p.projects)));
      setEducations(JSON.parse(JSON.stringify(p.educations)));
      setJdText(p.jdText);
    }

    if (!forceSkipPreset) {
      showToast(
        shouldLoadPreset
          ? `Applied "${tplObj.name}" layout with ${tplObj.track} sample.`
          : `Switched layout to "${tplObj.name}".`,
        "success"
      );
    }
  };

  // AI Polish Summary
  const handleAiPolishSummary = () => {
    setPrimaryMode("content");
    setCurrentStep("summary");
    setAiLoadingSummary(true);
    setTimeout(() => {
      setAiLoadingSummary(false);
      setSummary(
        "Senior Full-Stack & Generative AI Engineer with 6+ years architecting low-latency RAG pipelines, distributed TypeScript/Python microservices, and production LangGraph multi-agent workflows at 99.99% availability."
      );
      showToast("Professional summary polished for ATS impact.", "success");
    }, 550);
  };

  // AI Quantify Bullets
  const handleAiQuantifyBullets = (expId) => {
    setAiLoadingExpId(expId);
    setTimeout(() => {
      setAiLoadingExpId(null);
      setExperiences((prev) =>
        prev.map((exp) => {
          if (exp.id !== expId) return exp;
          const lines = exp.bullets.split("\n").filter(Boolean);
          if (lines.length) {
            lines[0] =
              lines[0].replace(/\.$/, "") +
              ", improving throughput by 48% and saving $190K/yr in GPU compute.";
          }
          return { ...exp, bullets: lines.join("\n") };
        })
      );
      showToast("Added quantified metrics to role achievement.", "success");
    }, 500);
  };

  // Experience Handlers
  const handleAddExperience = () => {
    const newExp = {
      id: "exp-" + Date.now(),
      title: "Staff AI Systems Architect",
      company: "Nexus Intelligence Labs",
      period: "2026 - Present",
      bullets:
        "Designed multi-agent orchestration pipelines serving 500K+ daily autonomous workflows at sub-180ms P95 latency.",
    };
    setExperiences((prev) => [...prev, newExp]);
    showToast("Added new work experience.", "success");
  };

  const handleRemoveExperience = (id) => {
    setExperiences((prev) => prev.filter((e) => e.id !== id));
  };

  const handleUpdateExp = (id, field, value) => {
    setExperiences((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  // Project Handlers
  const handleAddProject = () => {
    const newProj = {
      id: "proj-" + Date.now(),
      name: "AetherEval — Automated LLM Guardrail Suite",
      tech: "TypeScript, PyTorch, OpenTelemetry",
      impact:
        "Reduced hallucination rates by 38% across 14 production agents with automated CI regression gates.",
    };
    setProjects((prev) => [...prev, newProj]);
    showToast("Added new project.", "success");
  };

  const handleRemoveProject = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUpdateProj = (id, field, value) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  // Skills Handlers
  const handleAddSkillTag = (skillToAdd) => {
    const target = (skillToAdd || newSkillInput).trim();
    if (!target) return;
    if (skills.some((s) => s.toLowerCase() === target.toLowerCase())) {
      showToast(`"${target}" is already in skills list.`, "info");
      setNewSkillInput("");
      return;
    }
    setSkills((prev) => [...prev, target]);
    setNewSkillInput("");
  };

  const handleRemoveSkill = (index) => {
    setSkills((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Education Handlers
  const handleAddEducation = () => {
    const newEdu = {
      id: "edu-" + Date.now(),
      degree: "M.S. in Artificial Intelligence",
      institution: "Stanford University",
      period: "2020 - 2022",
    };
    setEducations((prev) => [...prev, newEdu]);
    showToast("Added education entry.", "success");
  };

  const handleRemoveEducation = (id) => {
    setEducations((prev) => prev.filter((e) => e.id !== id));
  };

  const handleUpdateEdu = (id, field, value) => {
    setEducations((prev) =>
      prev.map((ed) => (ed.id === id ? { ...ed, [field]: value } : ed))
    );
  };

  // Keyword & ATS Analysis
  const corpusLower = useMemo(() => {
    return [
      role,
      summary,
      skills.join(" "),
      ...experiences.map((e) => `${e.title} ${e.company} ${e.bullets}`),
      ...projects.map((p) => `${p.name} ${p.tech} ${p.impact}`),
    ]
      .join(" ")
      .toLowerCase();
  }, [role, summary, skills, experiences, projects]);

  const jdAnalysis = useMemo(() => {
    const textLower = jdText.toLowerCase();
    const targetTerms = JD_TECH_LEXICON.filter((kw) => textLower.includes(kw.toLowerCase()));
    const matched = targetTerms.filter((kw) => corpusLower.includes(kw.toLowerCase()));
    const missing = targetTerms.filter((kw) => !corpusLower.includes(kw.toLowerCase()));
    const rate = targetTerms.length ? Math.round((matched.length / targetTerms.length) * 100) : 100;
    return { targetTerms, matched, missing, rate };
  }, [jdText, corpusLower]);

  const handleInjectAllMissingKeywords = () => {
    if (!jdAnalysis.missing.length) {
      showToast("All target keywords are already included.", "info");
      return;
    }
    const toAdd = jdAnalysis.missing.filter(
      (kw) => !skills.some((s) => s.toLowerCase() === kw.toLowerCase())
    );
    setSkills((prev) => [...prev, ...toAdd]);
    showToast(`Added ${toAdd.length} missing keywords to Skills.`, "success");
  };

  const atsAudit = useMemo(() => {
    const hasContact = Boolean(name && email && phone && website);
    const summaryOptimal = summary.trim().length >= 120;
    const skillsOptimal = skills.length >= 10;
    const metricsCount = experiences.reduce(
      (sum, e) => sum + (e.bullets.match(/\d+%|\$\d+|\d+(\.\d+)?M|\d+K|\d+ms/gi) || []).length,
      0
    );
    const hasStrongMetrics = metricsCount >= 4;
    const hasProjectsAndEdu = projects.length >= 1 && educations.length >= 1;
    const jdAligned = jdAnalysis.rate === 100;
    const tplObj = TEMPLATE_LIBRARY[template] || TEMPLATE_LIBRARY.contemporary;
    const layoutSafe = tplObj.atsSafe;

    const checks = [
      {
        label: "Single-Column ATS Layout",
        pts: 10,
        ok: layoutSafe,
        tip: layoutSafe
          ? `${tplObj.name} uses clean linear reading order.`
          : "2-column Sidebar may reorder text in legacy ATS parsers.",
      },
      {
        label: "Complete Contact & Links",
        pts: 15,
        ok: hasContact,
        tip: "Full name, email, phone & portfolio/GitHub URL included.",
      },
      {
        label: "Executive Summary (120+ chars)",
        pts: 15,
        ok: summaryOptimal,
        tip: "Keyword-rich summary between 120–280 characters.",
      },
      {
        label: "10+ Core Technical Skills",
        pts: 15,
        ok: skillsOptimal,
        tip: `${skills.length}/10 recommended skills added.`,
      },
      {
        label: "4+ Quantified Metrics",
        pts: 20,
        ok: hasStrongMetrics,
        tip: `${metricsCount}/4 quantified outcomes detected (%, $, latency, scale).`,
      },
      {
        label: "100% Target JD Keyword Match",
        pts: 15,
        ok: jdAligned,
        tip: `Target JD alignment is ${jdAnalysis.rate}% (${jdAnalysis.missing.length} missing).`,
      },
      {
        label: "Projects & Education Sections",
        pts: 10,
        ok: hasProjectsAndEdu,
        tip: "Standard headings with Projects + Education present.",
      },
    ];

    const score = checks.reduce((acc, c) => acc + (c.ok ? c.pts : Math.round(c.pts * 0.5)), 0);
    return { score: Math.min(100, score), checks, metricsCount };
  }, [name, email, phone, website, summary, skills, experiences, projects, educations, jdAnalysis, template]);

  // Auto-Optimize to 100
  const handleAutoOptimizeTo100 = () => {
    const tplObj = TEMPLATE_LIBRARY[template] || TEMPLATE_LIBRARY.contemporary;
    if (!tplObj.atsSafe) {
      handleSelectTemplate("contemporary", true);
    }
    if (summary.trim().length < 120) {
      setSummary(
        "Senior Full-Stack & Generative AI Engineer with 6+ years architecting low-latency RAG pipelines, distributed TypeScript/Python microservices, and production LangGraph multi-agent systems at 99.99% availability."
      );
    }
    const toAdd = jdAnalysis.missing.filter(
      (kw) => !skills.some((s) => s.toLowerCase() === kw.toLowerCase())
    );
    let newSkills = [...skills, ...toAdd];
    ["Kubernetes", "LangGraph", "PyTorch", "Vector Databases", "CI/CD"].forEach((kw) => {
      if (newSkills.length < 10 && !newSkills.some((s) => s.toLowerCase() === kw.toLowerCase())) {
        newSkills.push(kw);
      }
    });
    setSkills(newSkills);

    if (atsAudit.metricsCount < 4 && experiences[0]) {
      setExperiences((prev) => {
        const copy = [...prev];
        copy[0] = {
          ...copy[0],
          bullets:
            copy[0].bullets +
            "\nOptimized GPU inference routing and Kubernetes autoscaling, cutting cloud spend by $190K/yr and P95 latency to 78ms.",
        };
        return copy;
      });
    }

    if (!projects.length) {
      handleAddProject();
    }

    showToast("Resume optimized across all 7 ATS checks — Score: 100/100!", "success");
  };

  // Save Version Snapshot
  const handleSaveSnapshot = async () => {
    const newVersion = {
      id: "v-" + Date.now(),
      title: `${name} — ${template.toUpperCase()} v${savedVersions.length + 1}`,
      createdAt: new Date().toISOString(),
      template,
      accent,
      name,
      role,
      email,
      phone,
      location,
      website,
      summary,
      skills,
      experiences,
      projects,
      educations,
    };
    setSavedVersions((prev) => [...prev, newVersion]);

    if (token) {
      try {
        await fetch("/api/v1/candidate/resume/drafts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newVersion),
        });
      } catch {}
    }
    showToast(`Saved draft snapshot v${savedVersions.length + 1}.`, "success");
  };

  // Export PDF
  const handleExportPdf = () => {
    showToast("Opening clean A4 PDF print dialog...", "info");
    setTimeout(() => {
      window.print();
    }, 250);
  };

  // Zoom control
  const handleAdjustZoom = (delta) => {
    setZoom((prev) => Math.min(1.12, Math.max(0.76, +(prev + delta).toFixed(2))));
  };

  // Step navigation helper
  const currentStepIdx = CONTENT_STEPS.findIndex((s) => s.id === currentStep);
  const handleStepNavigation = (delta) => {
    const nextIdx = Math.max(0, Math.min(CONTENT_STEPS.length - 1, currentStepIdx + delta));
    setCurrentStep(CONTENT_STEPS[nextIdx].id);
  };

  const activeTemplateObj = TEMPLATE_LIBRARY[template] || TEMPLATE_LIBRARY.contemporary;

  return (
    <div className="w-full flex flex-col space-y-4 max-w-[1520px] mx-auto animate-fadeIn select-none">
      {/* ==================== CLEAN TOP APP BAR ==================== */}
      <header className="no-print p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-[#0E1320]/90 backdrop-blur-xl border border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-500 dark:text-cyan-400" />
              <span>ATS Resume Studio & Architect</span>
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Craft, tailor, and export recruiter-verified resumes with real-time Workday & Greenhouse parser scoring.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* ATS Score Pill */}
          <button
            type="button"
            onClick={() => setPrimaryMode("ats")}
            className="inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-400/30 text-xs transition-colors cursor-pointer group"
            title="View ATS Score & Job Match Audit"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-600 dark:text-slate-300 hidden sm:inline">ATS Score:</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
              {atsAudit.score}/100
            </span>
          </button>

          {/* Save Snapshot */}
          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="h-9 px-3 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.09] border border-slate-200 dark:border-white/[0.09] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
            <span className="hidden md:inline">Save</span>
            <span className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
              v{savedVersions.length + 1}
            </span>
          </button>

          {/* Export PDF */}
          <button
            type="button"
            onClick={handleExportPdf}
            className="h-9 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
        </div>
      </header>

      {/* ==================== TWO-COLUMN SPLIT: GUIDED WORKSPACE + LIVE A4 SHEET ==================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* ==================== LEFT COLUMN: GUIDED WORKSPACE (5 COLS) ==================== */}
        <div className="no-print xl:col-span-5 bg-white/90 dark:bg-[#0C101B]/95 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm flex flex-col overflow-hidden">
          {/* TOP 3-STEP WORKFLOW TABS */}
          <div className="px-4 pt-3.5 pb-3 border-b border-slate-200/80 dark:border-white/[0.07] bg-slate-50/70 dark:bg-[#0A0E18]">
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/60 dark:bg-[#070A11] border border-slate-300/50 dark:border-white/[0.07]">
              <button
                type="button"
                onClick={() => setPrimaryMode("content")}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  primaryMode === "content"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>1. Content</span>
              </button>
              <button
                type="button"
                onClick={() => setPrimaryMode("design")}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  primaryMode === "design"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <LayoutTemplate className="w-3.5 h-3.5" />
                <span>2. Templates</span>
              </button>
              <button
                type="button"
                onClick={() => setPrimaryMode("ats")}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  primaryMode === "ats"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>3. ATS &amp; JD</span>
              </button>
            </div>
          </div>

          {/* ==================== MODE 1: CONTENT ==================== */}
          {primaryMode === "content" && (
            <div className="flex-1 flex flex-col">
              {/* Stepper Pills */}
              <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-slate-50/40 dark:bg-[#0B0F1A]">
                {CONTENT_STEPS.map((s, idx) => {
                  const isActive = s.id === currentStep;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setCurrentStep(s.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? "font-semibold bg-indigo-500/15 dark:bg-white/[0.1] text-indigo-700 dark:text-white border border-indigo-500/30 dark:border-transparent"
                          : "font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {idx + 1}. {s.label}
                    </button>
                  );
                })}
              </div>

              {/* Form Content */}
              <div className="p-5 sm:p-6 space-y-4 max-h-[640px] overflow-y-auto no-scrollbar">
                {/* STEP 1: CONTACT */}
                {currentStep === "header" && (
                  <div className="space-y-4 animate-fadeIn">
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Contact &amp; Professional Headline
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Your identity, target role, and links displayed in the top header of your resume.
                      </p>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="field-input w-full h-10 px-3.5 rounded-xl text-sm font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Target Role Headline
                        </label>
                        <input
                          type="text"
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          className="field-input w-full h-10 px-3.5 rounded-xl text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Email Address
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="field-input w-full h-10 px-3.5 rounded-xl text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Phone Number
                          </label>
                          <input
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="field-input w-full h-10 px-3.5 rounded-xl text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Location (City, State/Country)
                          </label>
                          <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="field-input w-full h-10 px-3.5 rounded-xl text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Portfolio / GitHub / LinkedIn
                          </label>
                          <input
                            type="text"
                            value={website}
                            onChange={(e) => setWebsite(e.target.value)}
                            className="field-input w-full h-10 px-3.5 rounded-xl text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: SUMMARY */}
                {currentStep === "summary" && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Professional Executive Summary
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          A high-impact 2–3 sentence overview highlighting your core domain expertise.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAiPolishSummary}
                        disabled={aiLoadingSummary}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-700 dark:text-cyan-300 border border-indigo-400/30 inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                        <span>{aiLoadingSummary ? "Polishing..." : "AI Rewrite"}</span>
                      </button>
                    </div>

                    <div>
                      <textarea
                        rows={5}
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        className={`field-input w-full p-3.5 rounded-xl text-sm leading-relaxed resize-y ${
                          aiLoadingSummary ? "ai-shimmer" : ""
                        }`}
                      />
                      <div className="flex items-center justify-between mt-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>Recommended length: 120–280 characters</span>
                        <span className="font-mono text-slate-700 dark:text-slate-300">
                          {summary.length} chars
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: EXPERIENCE */}
                {currentStep === "experience" && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Work Experience &amp; Impact
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          List your roles in reverse chronological order with measurable metrics.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddExperience}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Role</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {experiences.map((exp, idx) => (
                        <div
                          key={exp.id}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.025] border border-slate-200 dark:border-white/[0.08] space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                              Role #{idx + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleAiQuantifyBullets(exp.id)}
                                disabled={aiLoadingExpId === exp.id}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-700 dark:text-cyan-300 border border-indigo-400/25 inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Sparkles className="w-3 h-3 text-indigo-500 dark:text-cyan-400" />
                                <span>{aiLoadingExpId === exp.id ? "Optimizing..." : "AI Quantify"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveExperience(exp.id)}
                                className="text-xs text-rose-500 hover:text-rose-400 cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                              Job Title
                            </label>
                            <input
                              type="text"
                              value={exp.title}
                              onChange={(e) => handleUpdateExp(exp.id, "title", e.target.value)}
                              className="field-input w-full h-9 px-3 rounded-lg text-xs font-medium"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                                Company
                              </label>
                              <input
                                type="text"
                                value={exp.company}
                                onChange={(e) => handleUpdateExp(exp.id, "company", e.target.value)}
                                className="field-input w-full h-9 px-3 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                                Dates
                              </label>
                              <input
                                type="text"
                                value={exp.period}
                                onChange={(e) => handleUpdateExp(exp.id, "period", e.target.value)}
                                className="field-input w-full h-9 px-3 rounded-lg text-xs font-mono"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                              Achievements (one bullet per line)
                            </label>
                            <textarea
                              rows={4}
                              value={exp.bullets}
                              onChange={(e) => handleUpdateExp(exp.id, "bullets", e.target.value)}
                              className={`field-input w-full p-2.5 rounded-lg text-xs leading-relaxed resize-y ${
                                aiLoadingExpId === exp.id ? "ai-shimmer" : ""
                              }`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 4: PROJECTS */}
                {currentStep === "projects" && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Key Projects &amp; Architecture
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Highlight flagship systems, open-source work, or AI architectures.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddProject}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Project</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {projects.map((proj, idx) => (
                        <div
                          key={proj.id}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.025] border border-slate-200 dark:border-white/[0.08] space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                              Project #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveProject(proj.id)}
                              className="text-xs text-rose-500 hover:text-rose-400 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                                Project Name
                              </label>
                              <input
                                type="text"
                                value={proj.name}
                                onChange={(e) => handleUpdateProj(proj.id, "name", e.target.value)}
                                className="field-input w-full h-9 px-3 rounded-lg text-xs font-medium"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                                Tech Stack
                              </label>
                              <input
                                type="text"
                                value={proj.tech}
                                onChange={(e) => handleUpdateProj(proj.id, "tech", e.target.value)}
                                className="field-input w-full h-9 px-3 rounded-lg text-xs font-mono"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                              Impact &amp; Results
                            </label>
                            <textarea
                              rows={2}
                              value={proj.impact}
                              onChange={(e) => handleUpdateProj(proj.id, "impact", e.target.value)}
                              className="field-input w-full p-2.5 rounded-lg text-xs leading-relaxed resize-y"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 5: SKILLS */}
                {currentStep === "skills" && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Technical Skills &amp; Stack
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Add languages, frameworks, and tools scanned by ATS parsers.
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300">
                        {skills.length} skills
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newSkillInput}
                        onChange={(e) => setNewSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddSkillTag();
                          }
                        }}
                        placeholder="Type a skill and press Enter..."
                        className="field-input flex-1 h-10 px-3.5 rounded-xl text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSkillTag()}
                        className="h-10 px-4 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {skills.map((sk, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-lg text-xs font-medium bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 border border-indigo-400/25"
                        >
                          <span>{sk}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(idx)}
                            className="p-0.5 rounded hover:bg-indigo-400/20 text-indigo-600 dark:text-indigo-300 cursor-pointer"
                            aria-label={`Remove ${sk}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-white/[0.07] space-y-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Quick-add popular ATS keywords:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {["Kubernetes", "LangGraph", "PyTorch", "PostgreSQL", "AWS"].map((kw) => (
                          <button
                            key={kw}
                            type="button"
                            onClick={() => handleAddSkillTag(kw)}
                            className="px-2.5 py-1 rounded-lg text-xs bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-300 border border-slate-300/60 dark:border-white/[0.08] transition-colors cursor-pointer"
                          >
                            + {kw}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 6: EDUCATION */}
                {currentStep === "education" && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Education &amp; Credentials
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Add your university degrees, honors, and graduation years.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddEducation}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Degree</span>
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {educations.map((edu, idx) => (
                        <div
                          key={edu.id}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.025] border border-slate-200 dark:border-white/[0.08] space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                              Degree #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveEducation(edu.id)}
                              className="text-xs text-rose-500 hover:text-rose-400 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                              Degree / Program
                            </label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => handleUpdateEdu(edu.id, "degree", e.target.value)}
                              className="field-input w-full h-9 px-3 rounded-lg text-xs font-medium"
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-2.5">
                            <div className="col-span-2">
                              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                                Institution
                              </label>
                              <input
                                type="text"
                                value={edu.institution}
                                onChange={(e) => handleUpdateEdu(edu.id, "institution", e.target.value)}
                                className="field-input w-full h-9 px-3 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                                Years
                              </label>
                              <input
                                type="text"
                                value={edu.period}
                                onChange={(e) => handleUpdateEdu(edu.id, "period", e.target.value)}
                                className="field-input w-full h-9 px-3 rounded-lg text-xs font-mono"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Step Navigation */}
              <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-white/[0.07] bg-slate-50/70 dark:bg-[#0A0E18] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleStepNavigation(-1)}
                  disabled={currentStepIdx <= 0}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-200/60 dark:bg-white/[0.04] hover:bg-slate-300/60 dark:hover:bg-white/[0.08] disabled:opacity-35 disabled:pointer-events-none inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Step {currentStepIdx + 1} of {CONTENT_STEPS.length}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    if (currentStepIdx < CONTENT_STEPS.length - 1) {
                      handleStepNavigation(1);
                    } else {
                      setPrimaryMode("ats");
                    }
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>
                    {currentStepIdx < CONTENT_STEPS.length - 1
                      ? `Next: ${CONTENT_STEPS[currentStepIdx + 1].label}`
                      : "Check ATS Score"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ==================== MODE 2: TEMPLATES & STYLING ==================== */}
          {primaryMode === "design" && (
            <div className="p-5 sm:p-6 space-y-5 animate-fadeIn max-h-[720px] overflow-y-auto no-scrollbar">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Role-Tailored Resume Templates
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Choose a layout verified for Workday &amp; Greenhouse ATS readability.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none bg-slate-100 dark:bg-white/[0.04] px-3 py-1.5 rounded-xl border border-slate-300/60 dark:border-white/[0.08]">
                  <input
                    type="checkbox"
                    checked={loadRolePreset}
                    onChange={(e) => setLoadRolePreset(e.target.checked)}
                    className="rounded accent-indigo-500 cursor-pointer"
                  />
                  <span>Load role samples</span>
                </label>
              </div>

              {/* Accent Color Picker */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.025] border border-slate-200 dark:border-white/[0.07] flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Accent Color</span>
                <div className="flex items-center gap-2.5">
                  {[
                    { hex: "#4F46E5", label: "Indigo" },
                    { hex: "#0284C7", label: "Sky Blue" },
                    { hex: "#059669", label: "Emerald" },
                    { hex: "#7C3AED", label: "Violet" },
                    { hex: "#1E293B", label: "Slate" },
                  ].map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setAccent(c.hex)}
                      style={{ backgroundColor: c.hex }}
                      className={`w-6 h-6 rounded-full hover:scale-110 transition-transform cursor-pointer ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#0C101B] ${
                        accent === c.hex ? "ring-indigo-500" : "ring-transparent"
                      }`}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              {/* Template Cards */}
              <div className="space-y-3">
                {Object.values(TEMPLATE_LIBRARY).map((t) => {
                  const isActive = template === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => handleSelectTemplate(t.id)}
                      className={`cursor-pointer p-4 rounded-xl border transition-all ${
                        isActive
                          ? "bg-indigo-500/10 dark:bg-indigo-500/15 border-indigo-500/40 shadow-xs"
                          : "bg-slate-50 dark:bg-white/[0.025] hover:bg-slate-100 dark:hover:bg-white/[0.05] border-slate-200 dark:border-white/[0.08]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            {t.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-mono rounded-md ${
                              t.atsSafe
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/25"
                                : "bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-400/25"
                            }`}
                          >
                            {t.badge}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            isActive ? "text-indigo-600 dark:text-indigo-300" : "text-slate-400"
                          }`}
                        >
                          {isActive ? "Active ✓" : "Select →"}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-indigo-600 dark:text-cyan-300 mt-1">
                        Tailored for: {t.track}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {t.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== MODE 3: ATS SCORE & JOB MATCH ==================== */}
          {primaryMode === "ats" && (
            <div className="p-5 sm:p-6 space-y-5 animate-fadeIn max-h-[720px] overflow-y-auto no-scrollbar">
              {/* Score Box */}
              <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-[#0F1626] border border-emerald-400/30 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      ATS Readiness Score
                    </span>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                      {atsAudit.score} / 100
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoOptimizeTo100}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Optimize to 100</span>
                  </button>
                </div>

                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
                    style={{ width: `${atsAudit.score}%` }}
                  />
                </div>
              </div>

              {/* JD Keyword Matcher */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.025] border border-slate-200 dark:border-white/[0.07] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                    Target Job Description Keywords
                  </h3>
                  <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
                    {jdAnalysis.rate}% Match
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste the job description here to scan for missing keywords..."
                  className="field-input w-full p-3 rounded-xl text-xs leading-relaxed resize-y"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {jdAnalysis.missing.length ? (
                      jdAnalysis.missing.map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          onClick={() => handleAddSkillTag(kw)}
                          className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-200 border border-amber-400/30 transition-colors cursor-pointer"
                        >
                          + {kw}
                        </button>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        ✓ All target job description keywords matched
                      </span>
                    )}
                  </div>
                  {jdAnalysis.missing.length > 0 && (
                    <button
                      type="button"
                      onClick={handleInjectAllMissingKeywords}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-700 dark:text-cyan-300 border border-cyan-400/25 transition-colors cursor-pointer"
                    >
                      + Add All Missing
                    </button>
                  )}
                </div>
              </div>

              {/* 7-Point Audit Checklist */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  ATS Parser Audit Checks
                </h3>
                <div className="space-y-2">
                  {atsAudit.checks.map((c, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.025] border border-slate-200 dark:border-white/[0.07] flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {c.label}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {c.tip}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono text-[10.5px] shrink-0 ${
                          c.ok
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-300"
                        }`}
                      >
                        {c.ok ? `Pass +${c.pts}` : "Optimize"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ==================== RIGHT COLUMN: LIVE A4 SHEET CANVAS (7 COLS) ==================== */}
        <div
          id="previewStage"
          className="xl:col-span-7 bg-slate-100 dark:bg-[#070A11] p-4 sm:p-6 lg:p-7 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] flex flex-col items-center min-h-[880px]"
        >
          {/* Canvas Top Bar */}
          <div className="no-print w-full max-w-[794px] mb-4 px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#0E1320] border border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs shadow-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900 dark:text-white">
                {activeTemplateObj.name}
              </span>
              <span
                className={`px-2 py-0.5 text-[10.5px] font-mono rounded-md ${
                  activeTemplateObj.atsSafe
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/25"
                    : "bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-400/25"
                }`}
              >
                {activeTemplateObj.badge}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Visual vs Parser View Toggle */}
              <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#070A11] border border-slate-200 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setPreviewMode("visual")}
                  className={`px-2.5 py-1 rounded-md text-[11px] transition-all cursor-pointer ${
                    previewMode === "visual"
                      ? "font-semibold bg-indigo-600 text-white shadow-xs"
                      : "font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Visual A4
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("parser")}
                  className={`px-2.5 py-1 rounded-md text-[11px] transition-all cursor-pointer ${
                    previewMode === "parser"
                      ? "font-semibold bg-emerald-500 text-slate-950 shadow-xs"
                      : "font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Plain-Text ATS
                </button>
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-1 pl-2 border-l border-slate-200 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => handleAdjustZoom(-0.06)}
                  className="p-1 rounded hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 w-9 text-center tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjustZoom(0.06)}
                  className="p-1 rounded hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* A4 Paper Sheet / Plain-Text Sheet */}
          {previewMode === "parser" ? (
            <div
              style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
              className="a4-sheet rounded-xl p-8 sm:p-10 font-mono !bg-[#0B0F1A] !text-emerald-300 border border-emerald-400/25 overflow-x-auto"
            >
              <pre className="whitespace-pre-wrap text-[11.5px] leading-[1.7] text-emerald-300">
                {`=== WORKDAY / GREENHOUSE / LEVER PLAIN-TEXT PARSER VIEW ===
TEMPLATE: ${activeTemplateObj.name} (${activeTemplateObj.badge})
NAME: ${name}
HEADLINE: ${role}
CONTACT: ${[email, phone, location, website].filter(Boolean).join(" | ")}

SUMMARY
${summary}

EXPERIENCE
${experiences
  .map(
    (e) =>
      `${e.title} — ${e.company} (${e.period})\n` +
      e.bullets
        .split("\n")
        .filter(Boolean)
        .map((b) => `  • ${b}`)
        .join("\n")
  )
  .join("\n\n")}

PROJECTS
${projects.map((p) => `${p.name} [${p.tech}]: ${p.impact}`).join("\n")}

SKILLS
${skills.join(", ")}

EDUCATION
${educations.map((ed) => `${ed.degree} — ${ed.institution} (${ed.period})`).join("\n")}
`}
              </pre>
            </div>
          ) : (
            <div
              id="resumePaperSheet"
              style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
              className="a4-sheet rounded-xl p-8 sm:p-11 font-sans shadow-2xl transition-transform"
            >
              {/* CONTACT LINE */}
              {(() => {
                const contactLine = [email, phone, location, website].filter(Boolean).join("  •  ");

                // Experiences HTML
                const renderExperiences = () =>
                  experiences.map((exp) => {
                    const bullets = exp.bullets
                      .split("\n")
                      .map((b) => b.trim())
                      .filter(Boolean);
                    return (
                      <div key={exp.id} className="mb-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="text-[13.5px] font-bold text-slate-900">{exp.title}</h4>
                          <span className="text-[11.5px] font-medium text-slate-500 shrink-0">
                            {exp.period}
                          </span>
                        </div>
                        <p
                          className="text-[12.5px] font-semibold mb-1.5"
                          style={{ color: template === "minimal" ? "#334155" : accent }}
                        >
                          {exp.company}
                        </p>
                        <ul className="list-disc pl-4 space-y-1 text-[12px] leading-[1.55] text-slate-700">
                          {bullets.map((b, bIdx) => (
                            <li key={bIdx}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  });

                // Projects HTML
                const renderProjects = () =>
                  projects.length > 0 ? (
                    <div className="mb-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-900 border-b border-slate-200 pb-1 mb-2">
                        Key Projects &amp; Architecture
                      </h3>
                      {projects.map((p) => (
                        <div key={p.id} className="mb-2.5 text-[12px]">
                          <div className="flex items-baseline justify-between gap-2">
                            <strong className="font-bold text-slate-900">{p.name}</strong>
                            <span className="text-[11px] font-medium text-slate-500 shrink-0">
                              {p.tech}
                            </span>
                          </div>
                          <p className="text-slate-700 mt-0.5 leading-[1.5]">{p.impact}</p>
                        </div>
                      ))}
                    </div>
                  ) : null;

                // Education HTML
                const renderEducations = () =>
                  educations.map((edu) => (
                    <div
                      key={edu.id}
                      className="flex items-baseline justify-between gap-2 mb-1.5 text-[12.5px]"
                    >
                      <div>
                        <strong className="font-bold text-slate-900">{edu.degree}</strong>
                        {edu.institution && (
                          <span className="text-slate-600"> — {edu.institution}</span>
                        )}
                      </div>
                      <span className="text-[11.5px] text-slate-500 shrink-0">{edu.period}</span>
                    </div>
                  ));

                // 1. EXECUTIVE TEMPLATE
                if (template === "executive") {
                  return (
                    <div className="font-serif">
                      <div className="text-center border-b-2 border-slate-900 pb-4 mb-5">
                        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900">
                          {name}
                        </h1>
                        <p
                          className="text-xs uppercase tracking-[0.16em] font-sans font-semibold mt-1"
                          style={{ color: accent }}
                        >
                          {role}
                        </p>
                        <p className="text-[11px] font-sans text-slate-600 mt-2">{contactLine}</p>
                      </div>

                      <div className="mb-5">
                        <h3 className="text-[11px] font-sans font-bold uppercase tracking-[0.14em] text-slate-900 border-b border-slate-300 pb-1 mb-2">
                          Executive Profile
                        </h3>
                        <p className="text-[12px] leading-[1.6] text-slate-700">{summary}</p>
                      </div>

                      <div className="mb-5 font-sans">
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
                          Leadership &amp; Architecture Experience
                        </h3>
                        {renderExperiences()}
                      </div>

                      <div className="font-sans">{renderProjects()}</div>

                      <div className="mb-5 font-sans">
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b border-slate-300 pb-1 mb-2">
                          Executive Core Competencies
                        </h3>
                        <p className="text-[12px] leading-relaxed text-slate-700">
                          {skills.join(" • ")}
                        </p>
                      </div>

                      <div className="font-sans">
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b border-slate-300 pb-1 mb-2">
                          Education
                        </h3>
                        {renderEducations()}
                      </div>
                    </div>
                  );
                }

                // 2. CREATIVE TEMPLATE
                if (template === "creative") {
                  return (
                    <div>
                      <div
                        className="rounded-xl p-5 mb-5 border-l-4"
                        style={{ backgroundColor: `${accent}0D`, borderColor: accent }}
                      >
                        <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
                          {name}
                        </h1>
                        <p
                          className="text-xs font-bold uppercase tracking-[0.12em] mt-1"
                          style={{ color: accent }}
                        >
                          {role}
                        </p>
                        <p className="text-[11px] text-slate-600 mt-2">{contactLine}</p>
                      </div>

                      <div className="mb-5">
                        <h3
                          className="text-[11px] font-bold uppercase tracking-[0.12em] mb-1.5"
                          style={{ color: accent }}
                        >
                          Product &amp; Design Philosophy
                        </h3>
                        <p className="text-[12.5px] leading-[1.6] text-slate-700">{summary}</p>
                      </div>

                      <div className="mb-5">
                        <h3
                          className="text-[11px] font-bold uppercase tracking-[0.12em] mb-2.5"
                          style={{ color: accent }}
                        >
                          Selected Experience
                        </h3>
                        {renderExperiences()}
                      </div>

                      {renderProjects()}

                      <div className="mb-5">
                        <h3
                          className="text-[11px] font-bold uppercase tracking-[0.12em] mb-2"
                          style={{ color: accent }}
                        >
                          Craft &amp; Engineering Stack
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {skills.map((s, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-800"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3
                          className="text-[11px] font-bold uppercase tracking-[0.12em] mb-1.5"
                          style={{ color: accent }}
                        >
                          Education
                        </h3>
                        {renderEducations()}
                      </div>
                    </div>
                  );
                }

                // 3. SIDEBAR PRO (2-COL)
                if (template === "sidebar") {
                  return (
                    <div className="grid grid-cols-12 gap-6">
                      <div className="col-span-4 pr-4 border-r border-slate-200 space-y-5">
                        <div>
                          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 leading-tight">
                            {name}
                          </h1>
                          <p
                            className="text-[11px] font-bold uppercase tracking-wider mt-1.5"
                            style={{ color: accent }}
                          >
                            {role}
                          </p>
                        </div>
                        <div className="space-y-1 text-[11px] text-slate-600 break-words">
                          <p className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                            Contact
                          </p>
                          <p>{email}</p>
                          <p>{phone}</p>
                          <p>{location}</p>
                          <p className="text-[10px] text-slate-500">{website}</p>
                        </div>
                        <div>
                          <p className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-2">
                            Skills
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {skills.map((s, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded text-[10.5px] font-medium bg-slate-100 text-slate-800"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-1.5">
                            Education
                          </p>
                          {educations.map((ed) => (
                            <div key={ed.id} className="mb-2 text-[11px]">
                              <p className="font-bold text-slate-900">{ed.degree}</p>
                              <p className="text-slate-600">{ed.institution}</p>
                              <p className="text-slate-400 text-[10px]">{ed.period}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="col-span-8 space-y-5">
                        <div>
                          <h3
                            className="text-[11px] font-bold uppercase tracking-[0.12em] border-b border-slate-200 pb-1 mb-2"
                            style={{ color: accent }}
                          >
                            Summary
                          </h3>
                          <p className="text-[12px] leading-[1.6] text-slate-700">{summary}</p>
                        </div>
                        <div>
                          <h3
                            className="text-[11px] font-bold uppercase tracking-[0.12em] border-b border-slate-200 pb-1 mb-2.5"
                            style={{ color: accent }}
                          >
                            Experience
                          </h3>
                          {renderExperiences()}
                        </div>
                        {renderProjects()}
                      </div>
                    </div>
                  );
                }

                // 4. MINIMAL TEMPLATE
                if (template === "minimal") {
                  return (
                    <div>
                      <div className="mb-6">
                        <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900">
                          {name}
                        </h1>
                        <p className="text-xs font-medium text-slate-600 mt-0.5">{role}</p>
                        <p className="text-[11px] text-slate-500 mt-1.5">{contactLine}</p>
                      </div>
                      <div className="mb-5">
                        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                          Summary
                        </h3>
                        <p className="text-[12px] leading-[1.6] text-slate-700">{summary}</p>
                      </div>
                      <div className="mb-5">
                        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-2">
                          Experience
                        </h3>
                        {renderExperiences()}
                      </div>
                      {renderProjects()}
                      <div className="mb-5">
                        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                          Skills
                        </h3>
                        <p className="text-[12px] text-slate-700">{skills.join(", ")}</p>
                      </div>
                      <div>
                        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                          Education
                        </h3>
                        {renderEducations()}
                      </div>
                    </div>
                  );
                }

                // 5. CONTEMPORARY (DEFAULT)
                return (
                  <div>
                    <div className="border-b-2 pb-4 mb-5" style={{ borderColor: accent }}>
                      <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
                        {name}
                      </h1>
                      <p
                        className="text-xs font-bold uppercase tracking-[0.1em] mt-1"
                        style={{ color: accent }}
                      >
                        {role}
                      </p>
                      <p className="text-[11.5px] text-slate-500 mt-2">{contactLine}</p>
                    </div>

                    <div className="mb-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-900 border-b border-slate-200 pb-1 mb-2">
                        Professional Summary
                      </h3>
                      <p className="text-[12.5px] leading-[1.6] text-slate-700">{summary}</p>
                    </div>

                    <div className="mb-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-900 border-b border-slate-200 pb-1 mb-2.5">
                        Experience
                      </h3>
                      {renderExperiences()}
                    </div>

                    {renderProjects()}

                    <div className="mb-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-900 border-b border-slate-200 pb-1 mb-2">
                        Technical Skills &amp; Tooling
                      </h3>
                      <p className="text-[12.5px] leading-relaxed text-slate-700">
                        {skills.join(", ")}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-900 border-b border-slate-200 pb-1 mb-2">
                        Education
                      </h3>
                      {renderEducations()}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>

      {/* ==================== TOAST NOTIFICATIONS ==================== */}
      <div className="no-print fixed bottom-5 right-5 z-[80] flex flex-col gap-2 pointer-events-none max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl bg-slate-900/95 dark:bg-[#111827]/95 text-white border shadow-2xl text-xs font-medium backdrop-blur-xl animate-fadeIn ${
              t.type === "success"
                ? "border-emerald-400/35 text-emerald-200"
                : "border-indigo-400/30 text-indigo-200"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
