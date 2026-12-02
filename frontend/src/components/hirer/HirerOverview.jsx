import React, { useState, useEffect, useRef, useMemo } from "react";
import { useAuth } from "../../context/AuthContext";
import OrbitAIChat from "../common/OrbitAIChat";
import {
  Radar,
  Sparkles,
  PlusCircle,
  Briefcase,
  Users,
  ScanSearch,
  GitCompare,
  Copy,
  Kanban,
  Video,
  Code2,
  FileSignature,
  BarChart3,
  Building2,
  ShieldCheck,
  SlidersHorizontal,
  X,
  Search,
  Bell,
  Rocket,
  Magnet,
  CalendarCheck2,
  Zap,
  UploadCloud,
  ChevronLeft,
  ChevronRight,
  Plus,
  Settings,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  FileText,
  Radio,
  Clock,
  Award,
  Play,
  Pause,
  Check,
  MapPin,
  DollarSign,
  Layers,
  Loader2,
  MessageSquarePlus,
} from "lucide-react";

const OPPORTUNITY_ARCHETYPES = [
  {
    id: "ai-infra",
    title: "Staff AI Infrastructure Engineer",
    dept: "Foundation Compute Core",
    workMode: "Hybrid",
    location: "San Francisco, CA",
    comp: "$220,000 – $280,000",
    exp: "6+ years",
    requiredSkills: ["PyTorch", "Python", "CUDA", "Docker", "Kubernetes", "Vector DBs"],
    preferredSkills: ["Triton", "Ray", "Distributed Training"],
    description: `### Role Mission\nAs a Staff AI Infrastructure Engineer at Nexus Intelligence Labs, you will architect the distributed compute foundation powering our real-time multi-agent LLM systems and sub-50ms inference pipelines.\n\n### Key Responsibilities\n- Architect high-throughput model serving clusters and dynamic GPU/TPU resource allocation.\n- Optimize distributed vector index partitioning and hybrid retrieval across millions of daily candidate embeddings.\n- Implement end-to-end telemetry, latency tracing, and automated failover across Kubernetes nodes.\n- Partner with ML research scientists to deploy cutting-edge model checkpoints to production.\n\n### Required Qualifications\n- 6+ years building distributed backend infrastructure in Python, Go, or C++.\n- Hands-on expertise with container orchestration (Kubernetes, Helm, Docker) and GPU acceleration (CUDA, TensorRT).\n- Proven track record optimizing latency and concurrency for production LLM or search retrieval workloads.`,
  },
  {
    id: "agentic-lead",
    title: "Lead Multi-Agent Systems Architect",
    dept: "Autonomous Intelligence",
    workMode: "Remote",
    location: "Remote (US / Global)",
    comp: "$210,000 – $265,000",
    exp: "5+ years",
    requiredSkills: ["LangGraph", "Multi-Agent", "Python", "FastAPI", "Vector DBs", "PostgreSQL"],
    preferredSkills: ["LangChain", "OpenTelemetry", "Redis Caching"],
    description: `### Role Mission\nLead the architecture and production orchestration of our autonomous agent fleets. You will build resilient tool-calling frameworks, stateful trajectory planners, and multi-agent consensus protocols.\n\n### Key Responsibilities\n- Design scalable agent orchestration loops using LangGraph, FastAPI, and asynchronous worker queues.\n- Build rigorous deterministic evaluation harnesses to grade agent reasoning accuracy and eliminate tool-calling hallucinations.\n- Ensure strict privacy, audit logging, and human-in-the-loop escalation paths for sensitive workflows.\n- Guide cross-functional squads in shipping agent-powered recruiter workflows and candidate matching intelligence.\n\n### Required Qualifications\n- 5+ years of software engineering with deep expertise in Python, async programming, and modern microservices.\n- Production experience deploying agentic frameworks (LangChain, LangGraph, AutoGen) and LLM APIs (Gemini, Claude, GPT).\n- Strong systems design background with relational databases, message queues, and caching architectures.`,
  },
  {
    id: "fullstack-product",
    title: "Principal Full-Stack Product Engineer",
    dept: "Product Engineering",
    workMode: "Hybrid",
    location: "New York, NY",
    comp: "$195,000 – $250,000",
    exp: "7+ years",
    requiredSkills: ["React 19", "TypeScript", "Next.js", "Tailwind CSS", "Node.js", "GraphQL"],
    preferredSkills: ["WebSockets", "Canvas API", "Tailwind Animations"],
    description: `### Role Mission\nOwn the developer and recruiter experience for TalentOrbit's luxury glassmorphic interface. You will transform complex high-dimensional candidate matching radar data into fluid, accessible, and delightful interactive applications.\n\n### Key Responsibilities\n- Architect responsive, modular React components, interactive 3D radars, and real-time candidate screening decks.\n- Build resilient client-side state management, optimistic UI updates, and WebSocket streaming telemetry.\n- Collaborate with product designers to maintain our signature orbital dark-mode visual hierarchy and design tokens.\n- Drive web performance optimization, sub-second route transitions, and WCAG accessibility standards.\n\n### Required Qualifications\n- 7+ years of frontend and full-stack development with mastery of TypeScript, modern React, and CSS/Tailwind.\n- Proven portfolio of complex interactive web applications (dashboards, data visualizations, design tools).\n- Passion for microscopic UI polish, micro-interactions, and high-performance client rendering.`,
  },
  {
    id: "devsecops",
    title: "Senior DevSecOps & Cloud Platform Engineer",
    dept: "Cloud & Security Infrastructure",
    workMode: "Remote",
    location: "Remote (US / Europe)",
    comp: "$185,000 – $240,000",
    exp: "5+ years",
    requiredSkills: ["Terraform", "AWS", "Kubernetes", "CI/CD", "Docker", "Security Scanning"],
    preferredSkills: ["SOC2 Compliance", "Vault", "GCP"],
    description: `### Role Mission\nEnsure unbreakable infrastructure security, automated zero-downtime deployment pipelines, and bulletproof SOC2 compliance across our multi-cloud deployment footprint.\n\n### Key Responsibilities\n- Manage multi-region cloud infrastructure using Terraform, Kubernetes, and automated GitOps (ArgoCD).\n- Implement automated vulnerability scanning, container security policies, and secret management.\n- Build self-healing CI/CD delivery pipelines reducing deployment lead times from hours to minutes.\n- Maintain 99.99% system availability SLAs and coordinate blameless incident response post-mortems.\n\n### Required Qualifications\n- 5+ years managing enterprise cloud infrastructure across AWS or GCP.\n- Deep expertise in Infrastructure as Code (Terraform), Kubernetes cluster administration, and container security.\n- Experience with zero-trust networking, IAM role hardening, and SOC2 / ISO27001 regulatory compliance.`,
  },
];

const INITIAL_REQUISITIONS = [
  {
    id: "req-101",
    title: "Principal Full-Stack Product Engineer",
    department: "Product Engineering",
    dept: "Product Engineering",
    compensation: "$195,000 – $250,000",
    comp: "$195,000 – $250,000",
    minSalary: 195,
    maxSalary: 250,
    priority: "High",
    activeDossiers: 0,
    applicants: 0,
    location: "San Francisco / Hybrid",
    posted: "2 days ago",
    hiringLead: "Marcus Vance",
    summary:
      "Architect end-to-end AI-native product surfaces, real-time collaborative state engines, and high-throughput web infrastructure.",
    tags: ["TypeScript", "React", "Distributed Systems", "AI UX"],
    candidates: [],
  },
  {
    id: "req-102",
    title: "Staff AI / LLM Systems Engineer",
    department: "AI Infrastructure & Agent Systems",
    dept: "AI Infrastructure & Agent Systems",
    compensation: "$175,000 – $225,000",
    comp: "$175,000 – $225,000",
    minSalary: 175,
    maxSalary: 225,
    priority: "Critical",
    activeDossiers: 28,
    applicants: 28,
    location: "Remote (US/EU)",
    posted: "4 days ago",
    hiringLead: "Dr. Elena Rostova",
    summary:
      "Lead inference optimization, speculative decoding pipelines, tool-calling orchestration, and low-latency multi-agent runtimes.",
    tags: ["PyTorch", "vLLM / CUDA", "Agents", "Rust"],
    candidates: [
      { name: "Arjun Mehta", score: 96, stage: "Technical Panel", avatar: "AM" },
      { name: "Hannah Lindqvist", score: 93, stage: "System Design", avatar: "HL" },
      { name: "Devon Brooks", score: 91, stage: "AI Screen", avatar: "DB" },
    ],
  },
  {
    id: "req-103",
    title: "Lead Full-Stack Architect (AI Native)",
    department: "Platform Engineering",
    dept: "Platform Engineering",
    compensation: "$185,000 – $235,000",
    comp: "$185,000 – $235,000",
    minSalary: 185,
    maxSalary: 235,
    priority: "High",
    activeDossiers: 19,
    applicants: 19,
    location: "New York / Hybrid",
    posted: "5 days ago",
    hiringLead: "Claire Beaumont",
    summary:
      "Define foundational platform architecture, streaming telemetry, and resilient multi-tenant services for enterprise AI workflows.",
    tags: ["Next.js", "Go", "PostgreSQL", "Event Streaming"],
    candidates: [
      { name: "Lucas Meyer", score: 94, stage: "Architecture Loop", avatar: "LM" },
      { name: "Priya Nair", score: 90, stage: "Hiring Manager", avatar: "PN" },
    ],
  },
  {
    id: "req-104",
    title: "Principal Spatial & AI Product Designer",
    department: "Product Design & HCI",
    dept: "Product Design & HCI",
    compensation: "$155,000 – $200,000",
    comp: "$155,000 – $200,000",
    minSalary: 155,
    maxSalary: 200,
    priority: "High",
    activeDossiers: 32,
    applicants: 32,
    location: "San Francisco",
    posted: "1 week ago",
    hiringLead: "Sora Takahashi",
    summary:
      "Craft tactile, ambient, and spatial interfaces that bridge probabilistic model outputs with human intuition and precision.",
    tags: ["Figma", "Spatial UI", "Prototyping", "Design Systems"],
    candidates: [
      { name: "Maya Lin", score: 97, stage: "Portfolio Defense", avatar: "ML" },
      { name: "Noah Alverez", score: 92, stage: "Design Critique", avatar: "NA" },
    ],
  },
  {
    id: "req-105",
    title: "Autonomous Multi-Agent Systems Lead",
    department: "Foundational AI Core",
    dept: "Foundational AI Core",
    compensation: "$190,000 – $245,000",
    comp: "$190,000 – $245,000",
    minSalary: 190,
    maxSalary: 245,
    priority: "High",
    activeDossiers: 14,
    applicants: 14,
    location: "San Francisco / Remote",
    posted: "3 days ago",
    hiringLead: "Dr. Elena Rostova",
    summary:
      "Direct research-to-production systems for long-horizon planning, memory consolidation, and verifiable multi-agent coordination.",
    tags: ["RL / Post-Training", "Planning", "Python", "Eval Harness"],
    candidates: [
      { name: "Tariq Hassan", score: 95, stage: "Research Talk", avatar: "TH" },
      { name: "Chloe Dubois", score: 89, stage: "Dossier Review", avatar: "CD" },
    ],
  },
  {
    id: "req-106",
    title: "Staff MLOps & Distributed Infrastructure Engineer",
    department: "Cloud Systems & Reliability",
    dept: "Cloud Systems & Reliability",
    compensation: "$165,000 – $215,000",
    comp: "$165,000 – $215,000",
    minSalary: 165,
    maxSalary: 215,
    priority: "Critical",
    activeDossiers: 16,
    applicants: 16,
    location: "Remote (Global)",
    posted: "6 days ago",
    hiringLead: "Vikram Patel",
    summary:
      "Scale GPU cluster scheduling, automated checkpointing, and reproducible training/eval pipelines across multi-region clouds.",
    tags: ["Kubernetes", "Ray", "Terraform", "Observability"],
    candidates: [
      { name: "Owen Gallagher", score: 93, stage: "Infra Deep-Dive", avatar: "OG" },
      { name: "Zoe Kowalski", score: 88, stage: "Technical Screen", avatar: "ZK" },
    ],
  },
  {
    id: "req-107",
    title: "Quantum AI Algorithms Researcher",
    department: "Quantum Computing & Applied Mathematics",
    dept: "Quantum Computing & Applied Mathematics",
    compensation: "$180,000 – $240,000",
    comp: "$180,000 – $240,000",
    minSalary: 180,
    maxSalary: 240,
    priority: "High",
    activeDossiers: 8,
    applicants: 8,
    location: "Boston / Hybrid",
    posted: "1 week ago",
    hiringLead: "Prof. Henrik Lind",
    summary:
      "Investigate hybrid quantum-classical optimization routines, tensor network approximations, and noise-resilient variational models.",
    tags: ["Linear Algebra", "Tensor Networks", "Qiskit / JAX", "Research"],
    candidates: [
      { name: "Ananya Rao", score: 95, stage: "Colloquium", avatar: "AR" },
    ],
  },
  {
    id: "req-108",
    title: "Senior Site Reliability Engineer (SRE & Kubernetes)",
    department: "Cloud Reliability",
    dept: "Cloud Reliability",
    compensation: "$165,000 – $215,000",
    comp: "$165,000 – $215,000",
    minSalary: 165,
    maxSalary: 215,
    priority: "Critical",
    activeDossiers: 17,
    applicants: 17,
    location: "Austin / Remote",
    posted: "2 days ago",
    hiringLead: "Vikram Patel",
    summary:
      "Guarantee 99.99% uptime, zero-downtime rollouts, chaos engineering drills, and sub-second incident response across production clusters.",
    tags: ["Kubernetes", "eBPF", "Prometheus", "Incident Cmd"],
    candidates: [
      { name: "Samir Haddad", score: 91, stage: "On-Call Simulation", avatar: "SH" },
    ],
  },
  {
    id: "req-109",
    title: "Senior Product Manager – Developer Platforms",
    department: "Product Management",
    dept: "Product Management",
    compensation: "$160,000 – $205,000",
    comp: "$160,000 – $205,000",
    minSalary: 160,
    maxSalary: 205,
    priority: "High",
    activeDossiers: 20,
    applicants: 20,
    location: "San Francisco / Hybrid",
    posted: "5 days ago",
    hiringLead: "Marcus Vance",
    summary:
      "Shape SDK ergonomics, API developer experience, billing metering, and enterprise adoption metrics for our core platform.",
    tags: ["Developer Experience", "APIs", "Product Strategy", "SQL"],
    candidates: [
      { name: "Rachel Kim", score: 92, stage: "Product Case", avatar: "RK" },
    ],
  },
  {
    id: "req-110",
    title: "Principal Product Designer (AI UX & Spatial UI)",
    department: "Design & Product",
    dept: "Design & Product",
    compensation: "$150,000 – $195,000",
    comp: "$150,000 – $195,000",
    minSalary: 150,
    maxSalary: 195,
    priority: "High",
    activeDossiers: 35,
    applicants: 35,
    location: "Seattle / Hybrid",
    posted: "8 days ago",
    hiringLead: "Sora Takahashi",
    summary:
      "Lead cross-functional design initiatives for multimodal canvas tools, agentic co-pilots, and responsive interaction patterns.",
    tags: ["AI UX", "Interaction Design", "Design Systems", "User Research"],
    candidates: [
      { name: "Julian Mercer", score: 94, stage: "Final Loop", avatar: "JM" },
    ],
  },
  {
    id: "req-111",
    title: "Senior Embedded Robotics Software Engineer (C++ & ROS2)",
    department: "Robotics Core",
    dept: "Robotics Core",
    compensation: "$165,000 – $210,000",
    comp: "$165,000 – $210,000",
    minSalary: 165,
    maxSalary: 210,
    priority: "Critical",
    activeDossiers: 14,
    applicants: 14,
    location: "Pittsburgh / On-site",
    posted: "4 days ago",
    hiringLead: "Carlos Mendoza",
    summary:
      "Build real-time deterministic control loops, sensor fusion pipelines, and hardware-in-the-loop simulation for autonomous actuators.",
    tags: ["C++20", "ROS2", "Real-Time Linux", "SLAM / Sensors"],
    candidates: [
      { name: "Ingrid Solberg", score: 93, stage: "Hardware Bench", avatar: "IS" },
    ],
  },
  {
    id: "req-112",
    title: "Senior Security Penetration Tester & Red Teamer",
    department: "Red Team Operations",
    dept: "Red Team Operations",
    compensation: "$160,000 – $205,000",
    comp: "$160,000 – $205,000",
    minSalary: 160,
    maxSalary: 205,
    priority: "High",
    activeDossiers: 12,
    applicants: 12,
    location: "Washington DC / Hybrid",
    posted: "6 days ago",
    hiringLead: "Nadia Okafor",
    summary:
      "Conduct adversarial simulations across cloud control planes, model supply chains, and application boundaries to harden defenses.",
    tags: ["Adversarial Sec", "Cloud Security", "Threat Modeling", "Exploit Dev"],
    candidates: [
      { name: "Liam Vance", score: 91, stage: "Red Team Lab", avatar: "LV" },
    ],
  },
];

const STAGES = [
  { id: "applied", label: "Applied", radius: 168, color: "#818CF8" },
  { id: "review", label: "Under Review", radius: 130, color: "#A78BFA" },
  { id: "shortlisted", label: "Shortlisted", radius: 92, color: "#22D3EE" },
  { id: "interview", label: "Interview", radius: 56, color: "#34D399" },
  { id: "selected", label: "Selected", radius: 34, color: "#10B981" },
];

const VIEW_TITLES = {
  "command-center": "Command Center",
  "ai-copilot": "Orbit AI Copilot",
  "requisitions-deck": "Requisitions Deck",
  "candidate-applications": "Candidate Applications",
  "resume-screening": "Orbital Resume Screening",
  "candidate-compare": "Candidate Compare",
  "trajectory-board": "Trajectory Board",
  "interviews": "Interview Intelligence",
  "skill-assessments": "Skill Assessments",
  "offer-management": "Offer Management",
  "hiring-analytics": "Hiring Analytics",
  "enterprise-profile": "Enterprise Profile",
  "team-permissions": "Team & Permissions",
  "settings-audit": "Settings & Audit Logs",
};

const TIMEFRAME_METRICS = {
  "7D": { reqDelta: "+4%", inbDelta: "+14%", hire: "16.2", offer: "92%", prec: "95.8%" },
  "30D": { reqDelta: "+12%", inbDelta: "+28%", hire: "18.4", offer: "89%", prec: "94.6%" },
  "90D": { reqDelta: "+31%", inbDelta: "+64%", hire: "21.0", offer: "86%", prec: "93.1%" },
};

const VIEW_MAPPING = {
  dashboard: "command-center",
  "command-center": "command-center",
  "career-universe": "command-center",
  "ai-assistant": "ai-copilot",
  "ai-copilot": "ai-copilot",
  jobs: "requisitions-deck",
  "requisitions-deck": "requisitions-deck",
  "create-job": "command-center",
  "create-opportunity": "command-center",
  applications: "candidate-applications",
  "candidate-applications": "candidate-applications",
  screening: "resume-screening",
  "resume-screening": "resume-screening",
  comparison: "candidate-compare",
  "candidate-compare": "candidate-compare",
  pipeline: "trajectory-board",
  "trajectory-board": "trajectory-board",
  "interview-intelligence": "interviews",
  interviews: "interviews",
  "skill-assessments": "skill-assessments",
  "offer-management": "offer-management",
  analytics: "hiring-analytics",
  "hiring-analytics": "hiring-analytics",
  "company-profile": "enterprise-profile",
  "enterprise-profile": "enterprise-profile",
  "team-permissions": "team-permissions",
  settings: "settings-audit",
  "settings-audit": "settings-audit",
  notifications: "settings-audit",
};

// Candidate finalists dataset for 6-axis vector telemetry comparison
const CANDIDATE_FINALISTS = [
  {
    id: "cand-maya",
    name: "Maya Lin",
    match: 97,
    role: "Principal Spatial & AI Product Designer",
    location: "San Francisco, CA",
    experience: "9 yrs",
    status: "Finalist Loop",
    metrics: {
      aiDepth: 97,
      systems: 94,
      coding: 96,
      comms: 91,
      culture: 89,
      velocity: 95,
    },
    highlights: [
      "Architected real-time multimodal canvas with sub-40ms UI feedback",
      "Led 0-to-1 spatial & agentic interaction system across 4 product surfaces",
      "Strong cross-functional design-to-frontend prototyping velocity",
    ],
  },
  {
    id: "cand-alex",
    name: "Alex Rivera",
    match: 93,
    role: "Staff AI / Systems Product Engineer",
    location: "New York, NY",
    experience: "10 yrs",
    status: "Technical Panel",
    metrics: {
      aiDepth: 91,
      systems: 96,
      coding: 94,
      comms: 95,
      culture: 92,
      velocity: 93,
    },
    highlights: [
      "Scaled distributed inference & state sync pipelines to 50k+ concurrent users",
      "Clear executive communication and structured architectural RFC leadership",
      "High alignment with high-ownership, low-ego product culture",
    ],
  },
  {
    id: "cand-arjun",
    name: "Arjun Mehta",
    match: 96,
    role: "Staff AI / LLM Systems Engineer",
    location: "Seattle, WA",
    experience: "8 yrs",
    status: "Finalist Loop",
    metrics: {
      aiDepth: 98,
      systems: 95,
      coding: 97,
      comms: 88,
      culture: 90,
      velocity: 94,
    },
    highlights: [
      "Cut LLM token latency by 42% via speculative decoding & batch tuning",
      "Deep mastery of Rust, CUDA kernels, and agent evaluation harnesses",
      "Rapid experimentation cadence on production benchmarks",
    ],
  },
  {
    id: "cand-hannah",
    name: "Hannah Lindqvist",
    match: 93,
    role: "Senior Product & Systems Lead",
    location: "London / Remote",
    experience: "8 yrs",
    status: "System Design",
    metrics: {
      aiDepth: 90,
      systems: 92,
      coding: 91,
      comms: 97,
      culture: 95,
      velocity: 91,
    },
    highlights: [
      "Bridges product strategy, human-in-the-loop workflows, and reliability",
      "Exceptional stakeholder alignment across research and enterprise teams",
      "Consistent delivery on ambiguous multi-quarter initiatives",
    ],
  },
];

// Evaluation axes and weights for radar & calibration matrix
const AXIS_CONFIG = [
  { key: "aiDepth", label: "AI Depth", weight: "25%" },
  { key: "systems", label: "Systems", weight: "20%" },
  { key: "coding", label: "Coding", weight: "20%" },
  { key: "comms", label: "Comms", weight: "10%" },
  { key: "culture", label: "Culture", weight: "10%" },
  { key: "velocity", label: "Velocity", weight: "15%" },
];

// Compute point coordinates on a hexagonal radar chart
function getHexPoint(cx, cy, radius, index, total = 6) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

// Build SVG polygon points string from 0-100 metric values
function buildPolygonString(cx, cy, maxRadius, values) {
  return values
    .map((val, idx) => {
      const clamped = Math.max(0, Math.min(100, Number(val) || 0));
      const r = (clamped / 100) * maxRadius;
      const pt = getHexPoint(cx, cy, r, idx, values.length);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(" ");
}

export default function HirerOverview({ onNavigate, initialView = "command-center", launchModalTrigger = 0 }) {
  const { user, token } = useAuth();

  // Primary active sub-view
  const [activeSubView, setActiveSubView] = useState(() => VIEW_MAPPING[initialView] || "command-center");

  // Keep in sync if parent initialView changes
  useEffect(() => {
    if (initialView && VIEW_MAPPING[initialView]) {
      setActiveSubView(VIEW_MAPPING[initialView]);
      if (initialView === "create-job" || initialView === "create-opportunity") {
        setShowLaunchModal(true);
      }
    }
  }, [initialView]);

  // Direct trigger listener when user clicks Create Opportunity repeatedly
  useEffect(() => {
    if (launchModalTrigger > 0) {
      setShowLaunchModal(true);
    }
  }, [launchModalTrigger]);

  // -------------------------------------------------------------
  // 1. DATA STATE
  // -------------------------------------------------------------
  const [candidates, setCandidates] = useState([
    {
      id: "cand-1",
      name: "Maya Lin",
      initials: "ML",
      role: "Senior AI / ML Engineer",
      match: 97,
      ats: 94,
      stage: "interview",
      location: "San Francisco, CA",
      exp: "7 yrs",
      color: "#34D399",
      angle: 0.4,
      speed: 0.0055,
      currentRadius: 56,
      skills: ["PyTorch", "Multi-Agent", "CUDA", "RAG", "Python"],
      scores: [97, 94, 96, 91, 89, 95], // AI, Systems, Coding, Comms, Culture, Velocity
      summary: "Ex-OpenAI research engineer specializing in low-latency inference and multi-agent tool orchestration.",
    },
    {
      id: "cand-2",
      name: "Alex Rivera",
      initials: "AR",
      role: "Lead Full-Stack Architect",
      match: 93,
      ats: 91,
      stage: "review",
      location: "New York, NY (Remote)",
      exp: "6 yrs",
      color: "#818CF8",
      angle: 2.1,
      speed: 0.0042,
      currentRadius: 130,
      skills: ["TypeScript", "Next.js", "LLM Agents", "System Design", "Postgres"],
      scores: [91, 96, 94, 95, 92, 93],
      summary: "Full-stack systems architect who scaled AI developer clouds to 120K+ weekly engineers.",
    },
    {
      id: "cand-3",
      name: "Devon Brooks",
      initials: "DB",
      role: "AI Systems Engineer",
      match: 92,
      ats: 91,
      stage: "applied",
      location: "Seattle, WA",
      exp: "5 yrs",
      color: "#A78BFA",
      angle: 4.0,
      speed: 0.0036,
      currentRadius: 168,
      skills: ["Rust", "Kubernetes", "vLLM", "Go", "Distributed Systems"],
      scores: [90, 95, 93, 86, 90, 88],
      summary: "Infrastructure engineer focused on GPU cluster scheduling and zero-downtime inference routing.",
    },
    {
      id: "cand-4",
      name: "Priya Nair",
      initials: "PN",
      role: "Staff Generative AI Engineer",
      match: 95,
      ats: 93,
      stage: "applied",
      location: "Austin, TX (Hybrid)",
      exp: "8 yrs",
      color: "#22D3EE",
      angle: 5.3,
      speed: 0.0039,
      currentRadius: 168,
      skills: ["LangGraph", "Python", "Eval Pipelines", "Vector DBs", "AWS"],
      scores: [96, 92, 91, 94, 95, 92],
      summary: "Built enterprise agentic evaluation harnesses and autonomous workflow engines for Fortune 100 teams.",
    },
  ]);

  const [requisitions, setRequisitions] = useState(INITIAL_REQUISITIONS);
  const [activeReqCount, setActiveReqCount] = useState(INITIAL_REQUISITIONS.length);

  // Requisitions Deck filter & inspection states
  const [deckSearchQuery, setDeckSearchQuery] = useState("");
  const [deckPriorityFilter, setDeckPriorityFilter] = useState("ALL"); // ALL | Critical | High
  const [deckDepartmentFilter, setDeckDepartmentFilter] = useState("ALL");
  const [deckSortBy, setDeckSortBy] = useState("default"); // default | dossiers-desc | salary-desc
  const [selectedDeckReq, setSelectedDeckReq] = useState(null);

  // Unique departments for deck filter dropdown
  const deckDepartments = useMemo(() => {
    const unique = Array.from(new Set(requisitions.map((r) => r.department || r.dept).filter(Boolean)));
    return ["ALL", ...unique];
  }, [requisitions]);

  // Filtered and sorted deck requisitions
  const filteredRequisitions = useMemo(() => {
    const q = deckSearchQuery.trim().toLowerCase();
    let list = requisitions.filter((item) => {
      const title = (item.title || "").toLowerCase();
      const dept = (item.department || item.dept || "").toLowerCase();
      const tags = (item.tags || item.requiredSkills || []).map((t) => t.toLowerCase());
      const matchesSearch =
        !q ||
        title.includes(q) ||
        dept.includes(q) ||
        tags.some((t) => t.includes(q));
      const matchesPriority =
        deckPriorityFilter === "ALL" || item.priority === deckPriorityFilter;
      const itemDept = item.department || item.dept;
      const matchesDept =
        deckDepartmentFilter === "ALL" || itemDept === deckDepartmentFilter;
      return matchesSearch && matchesPriority && matchesDept;
    });

    if (deckSortBy === "dossiers-desc") {
      list = [...list].sort((a, b) => (b.activeDossiers || b.applicants || 0) - (a.activeDossiers || a.applicants || 0));
    } else if (deckSortBy === "salary-desc") {
      list = [...list].sort((a, b) => (b.maxSalary || 0) - (a.maxSalary || 0));
    }

    return list;
  }, [requisitions, deckSearchQuery, deckPriorityFilter, deckDepartmentFilter, deckSortBy]);

  // Aggregate metrics for deck summary strip
  const deckMetrics = useMemo(() => {
    const criticalCount = requisitions.filter((r) => r.priority === "Critical").length;
    const totalDossiers = requisitions.reduce((acc, r) => acc + (r.activeDossiers || r.applicants || 0), 0);
    const avgCeiling = Math.round(
      requisitions.reduce((acc, r) => acc + (r.maxSalary || 220), 0) / (requisitions.length || 1)
    );
    return { criticalCount, totalDossiers, avgCeiling };
  }, [requisitions]);

  // Sync backend job requisitions from database
  useEffect(() => {
    async function loadBackendJobs() {
      try {
        const res = await fetch("/api/v1/hirer/jobs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.jobs) && data.jobs.length > 0) {
            const backendMapped = data.jobs.map((j) => {
              const minK = j.minSalary || parseInt((j.salary || "").replace(/[^0-9]/g, "").slice(0, 3), 10) || 185;
              const maxK = j.maxSalary || minK + 50;
              return {
                id: j.id,
                title: j.title,
                department: j.department || "Engineering",
                dept: j.department || "Engineering",
                compensation: j.salary || "$195,000 – $250,000",
                comp: j.salary || "$195,000 – $250,000",
                minSalary: minK,
                maxSalary: maxK,
                priority: j.priority || (j.openings > 1 ? "Critical" : "High"),
                activeDossiers: j.applicantsCount || 0,
                applicants: j.applicantsCount || 0,
                location: j.location || "San Francisco / Hybrid",
                posted: j.postedDate ? "Recently" : "2 days ago",
                hiringLead: j.hiringLead || user?.fullName || "Sarah Jenkins",
                summary: j.description || "Architect end-to-end AI-native product surfaces, real-time collaborative state engines, and high-throughput web infrastructure.",
                tags: (j.requiredSkills && j.requiredSkills.length > 0) ? j.requiredSkills : ["AI Native", "Architecture", "Distributed Systems"],
                candidates: j.candidates || [],
                status: j.status || "published",
              };
            });

            // Combine backend jobs with initial rich requisitions (avoid duplicate IDs)
            setRequisitions((prev) => {
              const backendIds = new Set(backendMapped.map((b) => b.id));
              const remainingInitial = INITIAL_REQUISITIONS.filter((r) => !backendIds.has(r.id));
              return [...backendMapped, ...remainingInitial];
            });
            setActiveReqCount(Math.max(data.jobs.length, INITIAL_REQUISITIONS.length));
          }
        }
      } catch (e) {
        console.warn("Could not load backend jobs:", e);
      }
    }
    loadBackendJobs();

    const handleCreated = () => loadBackendJobs();
    window.addEventListener("talentorbit:job-created", handleCreated);
    return () => window.removeEventListener("talentorbit:job-created", handleCreated);
  }, [token, user]);

  const [offers, setOffers] = useState([
    { id: "off-1", candidate: "Maya Lin", role: "Senior AI / ML Engineer", comp: "$245,000 + 0.35% Equity", status: "Drafting" },
  ]);

  const [notifications, setNotifications] = useState([
    { id: 1, title: "97% Match: Maya Lin", desc: "Interview scheduled today at 3:30 PM PST.", time: "8m ago", unread: true },
    { id: 2, title: "New Dossier: Priya Nair (95%)", desc: "Passed Orbital ATS Screening with 93% audit.", time: "42m ago", unread: true },
    { id: 3, title: "Requisition Velocity Up 22%", desc: "4 high-priority AI roles are tracking ahead of SLA.", time: "3h ago", unread: true },
  ]);

  const [auditLogs, setAuditLogs] = useState([
    { time: "14:32:10", actor: "Sarah Jenkins", action: "Initialized Spatial Orbital Command Deck" },
    { time: "14:18:04", actor: "Orbit AI", action: "Calibrated vector similarity for 4 inbound dossiers" },
    { time: "13:55:21", actor: "Sarah Jenkins", action: "Scheduled technical round for Maya Lin" },
  ]);

  // View & Visual mode
  const [heroVisualMode, setHeroVisualMode] = useState("radar"); // "radar" | "flow"
  const [hoveredPlanetId, setHoveredPlanetId] = useState(null);
  const [isOrbitPaused, setIsOrbitPaused] = useState(false);
  const [radarStageFilter, setRadarStageFilter] = useState("all");
  const [currentTimeframe, setCurrentTimeframe] = useState("30D");

  // Global triggers listener from HUD Header
  useEffect(() => {
    window._openTalentOrbitLaunchModal = () => setShowLaunchModal(true);
    window._setTalentOrbitTimeframe = (tf) => setCurrentTimeframe(tf);
    window._openTalentOrbitHirerCmd = () => setShowCmdPalette(true);
    return () => {
      delete window._openTalentOrbitLaunchModal;
      delete window._setTalentOrbitTimeframe;
      delete window._openTalentOrbitHirerCmd;
    };
  }, []);

  // Modals & Drawers
  const [selectedDossierCandId, setSelectedDossierCandId] = useState(null);
  const [showLaunchModal, setShowLaunchModal] = useState(false);

  // Safe dismiss & navigation sync for Launch Opportunity Studio
  const handleCloseLaunchModal = (targetView = null) => {
    setShowLaunchModal(false);
    if (targetView) {
      onNavigate?.(targetView);
      return;
    }
    // If the active view was create-job / create-opportunity, redirect back to activeSubView's nav ID
    if (initialView === "create-job" || initialView === "create-opportunity") {
      const subViewToNavId = {
        "command-center": "dashboard",
        "ai-copilot": "ai-assistant",
        "orbit-ai": "ai-assistant",
        "requisitions-deck": "jobs",
        "candidate-applications": "applications",
        "resume-screening": "screening",
        "candidate-compare": "comparison",
        "trajectory-board": "pipeline",
        "interviews": "interview-intelligence",
        "skill-assessments": "skill-assessments",
        "offer-management": "offer-management",
        "hiring-analytics": "analytics",
        "enterprise-profile": "company-profile",
        "team-permissions": "team-permissions",
        "settings-audit": "settings",
      };
      const redirectTarget = subViewToNavId[activeSubView] || "dashboard";
      onNavigate?.(redirectTarget);
    }
  };
  const [selectedBriefCandId, setSelectedBriefCandId] = useState(null);
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [cmdSearch, setCmdSearch] = useState("");
  const [cmdSelectedIdx, setCmdSelectedIdx] = useState(0);
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Screening filter
  const [screeningThreshold, setScreeningThreshold] = useState(92);
  const [appSearch, setAppSearch] = useState("");
  const [appStageFilter, setAppStageFilter] = useState("all");

  // Compare candidates (6-Axis Vector Telemetry)
  const [compareCandAId, setCompareCandAId] = useState("cand-maya");
  const [compareCandBId, setCompareCandBId] = useState("cand-alex");
  const [comparePanelNote, setComparePanelNote] = useState("");
  const [compareDeliberationNotes, setCompareDeliberationNotes] = useState([
    {
      id: "note-1",
      author: "Sarah Jenkins",
      role: "VP Technical Talent",
      time: "2h ago",
      text: "Maya leads on AI Depth (+6) and Coding (+2), while Alex edges ahead on Systems (+2) and Comms (+4). Both clear our bar for finalist offer.",
    },
    {
      id: "note-2",
      author: "Dr. Elena Rostova",
      role: "AI Systems Lead",
      time: "45m ago",
      text: "Recommend pairing a focused architecture deep-dive for Maya and an interactive AI prototyping exercise for Alex before final decision.",
    },
  ]);

  // Kanban drag & filters
  const [draggedCandId, setDraggedCandId] = useState(null);
  const [kanbanSearch, setKanbanSearch] = useState("");
  const [kanbanHighMatchOnly, setKanbanHighMatchOnly] = useState(false);

  // Copilot chat
  const [copilotMessages, setCopilotMessages] = useState([
    {
      sender: "Orbit AI",
      text: "Hello Sarah. I am synced with Nexus Intelligence Labs' 20 active requisitions and live inbound dossiers. Click a quick command or type an instruction to execute directly on your Radar.",
    },
  ]);
  const [copilotInput, setCopilotInput] = useState("");
  const copilotChatEndRef = useRef(null);

  // Canvas ref
  const canvasRef = useRef(null);
  const radarStageRef = useRef(null);
  const notifRef = useRef(null);

  // -------------------------------------------------------------
  // 2. HELPER FUNCTIONS
  // -------------------------------------------------------------
  const showToast = (message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  const logAudit = (action) => {
    const time = new Date().toTimeString().slice(0, 8);
    const actor = user?.fullName || "Sarah Jenkins";
    setAuditLogs((prev) => [{ time, actor, action }, ...prev]);
  };

  const getStageMeta = (stageId) => {
    return STAGES.find((s) => s.id === stageId) || STAGES[0];
  };

  const switchSubView = (viewId) => {
    if (!VIEW_TITLES[viewId]) return;
    setActiveSubView(viewId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Move candidate to new orbital stage
  const moveCandidateStage = (candId, newStageId) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id === candId) {
          const st = getStageMeta(newStageId);
          logAudit(`Moved ${c.name} to ${st.label}`);
          showToast(`${c.name} pulled into ${st.label} orbit.`, "success");
          return { ...c, stage: newStageId };
        }
        return c;
      })
    );
  };

  // Bulk shortlist top candidates (>= 93%)
  const bulkShortlistTop = () => {
    let moved = 0;
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.match >= 93 && (c.stage === "applied" || c.stage === "review")) {
          moved++;
          return { ...c, stage: "shortlisted" };
        }
        return c;
      })
    );
    if (moved > 0) {
      logAudit(`Auto-shortlisted ${moved} candidates ≥93% match`);
      showToast(`Pulled ${moved} top candidates into Shortlist orbit!`, "success");
    } else {
      showToast("All ≥93% candidates are already in Shortlist or inner orbits.", "info");
    }
  };

  // -------------------------------------------------------------
  // 3. BACKGROUND COSMIC CANVAS STARFIELD
  // -------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let stars = Array.from({ length: 75 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.3 + 0.3,
      a: Math.random() * 0.55 + 0.15,
      v: Math.random() * 0.12 + 0.03,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Coordinate grid
      ctx.strokeStyle = "rgba(99, 102, 241, 0.035)";
      ctx.lineWidth = 1;
      const step = 64;
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Drifting stars
      stars.forEach((s) => {
        s.y -= s.v;
        if (s.y < -5) {
          s.y = height + 5;
          s.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 230, 253, ${s.a})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // -------------------------------------------------------------
  // 4. SPOTLIGHT MOUSE TRACKING
  // -------------------------------------------------------------
  useEffect(() => {
    const handleMouseMove = (e) => {
      document.querySelectorAll(".spotlight-card").forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      });
    };
    document.addEventListener("mousemove", handleMouseMove);
    return () => document.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // -------------------------------------------------------------
  // 5. RADAR PHYSICS TICKER (60fps lerp & orbit rotation)
  // -------------------------------------------------------------
  useEffect(() => {
    let animId;
    const tick = () => {
      setCandidates((prev) =>
        prev.map((c) => {
          const targetR = getStageMeta(c.stage).radius;
          const newRadius = c.currentRadius + (targetR - c.currentRadius) * 0.08;
          const newAngle = hoveredPlanetId === c.id || isOrbitPaused ? c.angle : c.angle + c.speed;
          return {
            ...c,
            currentRadius: newRadius,
            angle: newAngle,
          };
        })
      );
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [hoveredPlanetId, isOrbitPaused]);

  // -------------------------------------------------------------
  // 6. GLOBAL SHORTCUTS (⌘K / Ctrl+K & ESC)
  // -------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowCmdPalette((prev) => !prev);
        setCmdSearch("");
        setCmdSelectedIdx(0);
      } else if (e.key === "Escape") {
        setShowCmdPalette(false);
        setSelectedDossierCandId(null);
        handleCloseLaunchModal();
        setSelectedBriefCandId(null);
        setShowNotifPopover(false);
      }
    };

    // Attach global trigger for header integration
    window._openTalentOrbitHirerCmd = () => {
      setShowCmdPalette(true);
      setCmdSearch("");
      setCmdSelectedIdx(0);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      delete window._openTalentOrbitHirerCmd;
    };
  }, []);

  // Close notifications on outer click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifPopover(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // -------------------------------------------------------------
  // 7. COPILOT SUBMISSION
  // -------------------------------------------------------------
  const runCopilotPrompt = (text) => {
    setCopilotMessages((prev) => [...prev, { sender: "You", text }]);
    let reply =
      "Analyzed your live talent radar. All 4 inbound candidates show ≥92% vector alignment with Nexus Intelligence Labs engineering standards.";
    const lower = text.toLowerCase();
    if (lower.includes("shortlist")) {
      bulkShortlistTop();
      reply =
        "Executed: Pulled all qualifying candidates (≥93% match) directly into your Shortlisted orbit and synced the Trajectory Board.";
    } else if (lower.includes("compare")) {
      reply =
        "Maya Lin leads in AI/CUDA depth (97%), while Alex Rivera leads in Full-Stack Architecture (96%). Switch to Candidate Compare for the 6-axis spider overlay.";
    } else if (lower.includes("rubric")) {
      reply =
        "Generated 4-part rubric: (1) Multi-Agent Orchestration Latency, (2) Distributed State & Failover, (3) Eval Harness Design, (4) Cross-Team Technical Leadership.";
    }

    setTimeout(() => {
      setCopilotMessages((prev) => [...prev, { sender: "Orbit AI", text: reply }]);
      copilotChatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 280);
  };

  const handleCopilotSubmit = (e) => {
    e.preventDefault();
    if (!copilotInput.trim()) return;
    runCopilotPrompt(copilotInput.trim());
    setCopilotInput("");
  };

  // -------------------------------------------------------------
  // 8. LAUNCH OPPORTUNITY STUDIO (AI-Powered Requisition Engine)
  // -------------------------------------------------------------
  const [newReqTitle, setNewReqTitle] = useState("");
  const [newReqDept, setNewReqDept] = useState("Core AI Systems");
  const [newReqComp, setNewReqComp] = useState("$210k – $265k");
  const [newReqWorkMode, setNewReqWorkMode] = useState("Hybrid");
  const [newReqLocation, setNewReqLocation] = useState("San Francisco, CA");
  const [newReqEmpType, setNewReqEmpType] = useState("Full-time");
  const [newReqExp, setNewReqExp] = useState("5+ years");
  const [newReqOpenings, setNewReqOpenings] = useState(1);
  const [newReqRequiredSkills, setNewReqRequiredSkills] = useState(["Python", "PyTorch", "Vector DBs", "Docker"]);
  const [newReqPreferredSkills, setNewReqPreferredSkills] = useState(["LangGraph", "Kubernetes"]);
  const [newReqSkillInput, setNewReqSkillInput] = useState("");
  const [newReqDescription, setNewReqDescription] = useState("");
  const [newReqScreeningThreshold, setNewReqScreeningThreshold] = useState(85);
  const [newReqActiveTab, setNewReqActiveTab] = useState("scope"); // "scope" | "skills" | "spec"
  const [isGeneratingJD, setIsGeneratingJD] = useState(false);
  const [isPublishingReq, setIsPublishingReq] = useState(false);
  const [specCopied, setSpecCopied] = useState(false);
  const [scopeTouched, setScopeTouched] = useState(false);

  // Close modal on Escape
  useEffect(() => {
    if (!showLaunchModal) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        handleCloseLaunchModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showLaunchModal]);

  // Apply predefined high-conversion archetype
  const applyOpportunityArchetype = (archetype) => {
    setNewReqTitle(archetype.title);
    setNewReqDept(archetype.dept);
    setNewReqWorkMode(archetype.workMode);
    setNewReqLocation(archetype.location);
    setNewReqComp(archetype.comp);
    setNewReqExp(archetype.exp);
    setNewReqRequiredSkills(archetype.requiredSkills);
    setNewReqPreferredSkills(archetype.preferredSkills);
    setNewReqDescription(archetype.description);
    showToast(`Loaded archetype: "${archetype.title}".`, "info");
  };

  const handleResetForm = () => {
    setNewReqTitle("");
    setNewReqDept("Engineering");
    setNewReqComp("$180k – $240k");
    setNewReqWorkMode("Hybrid");
    setNewReqLocation("San Francisco, CA");
    setNewReqEmpType("Full-time");
    setNewReqExp("5+ years");
    setNewReqOpenings(1);
    setNewReqRequiredSkills(["Python", "Docker"]);
    setNewReqPreferredSkills([]);
    setNewReqSkillInput("");
    setNewReqDescription("");
    setNewReqScreeningThreshold(85);
    setNewReqActiveTab("scope");
    setScopeTouched(false);
    showToast("Opportunity form reset.", "info");
  };

  const handleCopySpec = () => {
    if (!newReqDescription.trim()) {
      showToast("No description to copy yet.", "warning");
      return;
    }
    navigator.clipboard.writeText(newReqDescription);
    setSpecCopied(true);
    showToast("Requisition spec copied to clipboard!", "success");
    setTimeout(() => setSpecCopied(false), 2200);
  };

  const applySpecTonePreset = (tone) => {
    const title = newReqTitle.trim() || "Senior AI Software Engineer";
    const dept = newReqDept.trim() || "Core AI Systems";
    const skills = newReqRequiredSkills.length > 0 ? newReqRequiredSkills.join(", ") : "Python, PyTorch, Docker, Vector DBs";

    if (tone === "startup") {
      setNewReqDescription(`### Role Mission\nAs a core ${title} at ${user?.companyName || "Nexus Intelligence Labs"}, you will drive high-velocity engineering execution across our real-time AI and intelligent agent systems.\n\n### Key Deliverables & Responsibilities\n- Architect and deploy sub-50ms inference workflows and reactive backend pipelines using ${skills}.\n- Rapidly ship customer-facing systems in weekly iteration cycles with autonomous ownership.\n- Partner directly with cross-functional product and infrastructure teams to scale system reliability.\n\n### Required Technical Qualifications\n- Hands-on mastery of ${skills}.\n- Proven track record taking software from prototype to high-concurrency production.\n- Fast iteration speed, strong systems fundamentals, and high ownership.`);
      showToast("Applied High-Growth AI Startup spec style.", "info");
    } else if (tone === "enterprise") {
      setNewReqDescription(`### Role Overview\n${user?.companyName || "Nexus Intelligence Labs"} is looking for an experienced ${title} to architect resilient, compliant, and distributed infrastructure within our ${dept} organization.\n\n### Key Responsibilities\n- Design horizontally scalable microservices with 99.99% uptime SLAs.\n- Establish automated regression test suites, container orchestration, and continuous telemetry using ${skills}.\n- Author detailed architectural RFCs and conduct rigorous technical design reviews across squads.\n\n### Required Qualifications\n- 5+ years of software engineering experience in distributed enterprise systems.\n- Production expertise with containerization, cloud infrastructure, and ${skills}.\n- Strong communication skills and cross-functional leadership.`);
      showToast("Applied Enterprise Systems spec style.", "info");
    } else {
      setNewReqDescription(`### Frontier AI Systems Mandate\nWe are seeking a ${title} to pioneer custom kernel optimization, distributed vector index routing, and stateful agent trajectory runtimes.\n\n### Core Engineering Focus\n- Optimize GPU compute utilization, KV caching, and continuous batching across accelerator nodes using ${skills}.\n- Develop high-throughput retrieval pipelines operating across millions of high-dimensional embeddings.\n- Build rigorous benchmarks to eliminate tool-calling hallucinations and optimize token economics.\n\n### Qualifications\n- Strong background in computer science, machine learning infrastructure, or distributed systems.\n- Extensive experience with GPU acceleration, async Python/C++, and ${skills}.\n- Deep passion for frontier AI agent architectures and distributed systems.`);
      showToast("Applied Frontier AI Lab spec style.", "info");
    }
  };

  const handleAddRequiredSkill = (skillToAdd) => {
    const s = (skillToAdd || newReqSkillInput).trim();
    if (!s) return;
    if (!newReqRequiredSkills.some((k) => k.toLowerCase() === s.toLowerCase())) {
      setNewReqRequiredSkills((prev) => [...prev, s]);
    }
    setNewReqSkillInput("");
  };

  const handleRemoveRequiredSkill = (skillToRemove) => {
    setNewReqRequiredSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  // AI Job Description Synthesis
  const generateJobDescriptionAI = async () => {
    setIsGeneratingJD(true);
    try {
      const res = await fetch("/api/v1/hirer/jobs/generate-description", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newReqTitle.trim() || "Senior AI Software Engineer",
          department: newReqDept.trim() || "Engineering",
          experienceLevel: newReqExp || "5+ years",
          employmentType: newReqEmpType || "Full-time",
          requiredSkills: newReqRequiredSkills.join(", "),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const formatted = `### Role Mission\n${data.executiveSummary || `Lead engineering initiatives for ${newReqTitle} at ${user?.companyName || "Nexus Intelligence Labs"}.`}\n\n### Key Responsibilities\n${(data.responsibilities || []).map((r) => `- ${r}`).join("\n")}\n\n### Required Qualifications\n${(data.requiredQualifications || []).map((q) => `- ${q}`).join("\n")}\n\n### First 90 Days Success Milestones\n${(data.first90DaysGoals || []).map((g) => `- ${g}`).join("\n")}\n\n### Culture & Benefits\n${data.benefitsAndCulture || "Comprehensive health/dental/vision coverage, competitive equity, and flexible hybrid remote work."}`;
        setNewReqDescription(formatted);
        setNewReqActiveTab("spec");
        showToast("Orbit AI synthesized complete requisition spec!", "success");
      } else {
        throw new Error("Fallback to template");
      }
    } catch {
      const roleName = newReqTitle.trim() || "Senior AI Engineer";
      const skillsStr = newReqRequiredSkills.slice(0, 4).join(", ") || "Python, PyTorch, Vector DBs";
      const fallbackDesc = `### Role Mission\nAs a ${roleName} at ${user?.companyName || "Nexus Intelligence Labs"}, you will architect and scale our next-generation autonomous AI capabilities. You will partner with ML researchers and distributed systems architects to deploy mission-critical LLM workflows.\n\n### Key Responsibilities\n- Architect high-throughput, low-latency microservices powering multimodal AI interactions.\n- Design resilient vector indexing, caching, and hybrid retrieval pipelines handling millions of monthly queries.\n- Establish automated evaluation frameworks, guardrails, and telemetry for LLM accuracy.\n- Mentor senior engineers, championing clean architecture and blameless operational excellence.\n\n### Required Qualifications\n- ${newReqExp || "5+ years"} of software engineering mastery building scalable backend or platform systems.\n- Deep hands-on proficiency with ${skillsStr}.\n- Proven track record optimizing distributed microservices, Docker containerization, and cloud deployment.\n\n### First 90 Days Success Milestones\n- Day 30: Ship your first production architecture enhancement and complete system onboarding.\n- Day 60: Own and optimize our core retrieval latency, reducing P99 latency by 20%.\n- Day 90: Lead the architectural design review (RFC) for next-generation agent tool orchestration.`;
      setNewReqDescription(fallbackDesc);
      setNewReqActiveTab("spec");
      showToast("Generated high-conversion job spec with Orbit AI template.", "info");
    } finally {
      setIsGeneratingJD(false);
    }
  };

  // Launch Opportunity Submission with Backend Persistence
  const submitNewOpportunity = async (e, forcedStatus = "published") => {
    if (e) e.preventDefault();
    if (!newReqTitle.trim()) {
      setScopeTouched(true);
      setNewReqActiveTab("scope");
      showToast("Please enter a role title to launch this opportunity.", "warning");
      return;
    }

    setIsPublishingReq(true);
    const jobPayload = {
      title: newReqTitle.trim(),
      company: user?.companyName || "Nexus Intelligence Labs",
      department: newReqDept.trim() || "Engineering",
      location: newReqLocation.trim() || "San Francisco, CA",
      workMode: newReqWorkMode || "Hybrid",
      employmentType: newReqEmpType || "Full-time",
      experienceRange: newReqExp || "5+ years",
      salary: newReqComp.trim() || "$200,000 – $250,000",
      description: newReqDescription.trim() || `Opportunity for ${newReqTitle.trim()} at ${user?.companyName || "Nexus Intelligence Labs"}`,
      requiredSkills: newReqRequiredSkills,
      preferredSkills: newReqPreferredSkills,
      openings: Number(newReqOpenings) || 1,
      status: forcedStatus,
    };

    try {
      const res = await fetch("/api/v1/hirer/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(jobPayload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create job requisition.");

      const createdJob = data.job || {
        id: "job-" + Date.now(),
        ...jobPayload,
        applicantsCount: 0,
      };

      const mappedReq = {
        id: createdJob.id,
        title: createdJob.title,
        dept: createdJob.department,
        comp: createdJob.salary,
        applicants: 0,
        priority: createdJob.openings > 1 ? "Critical" : "High",
        workMode: createdJob.workMode,
        location: createdJob.location,
        status: createdJob.status,
      };

      setRequisitions((prev) => [mappedReq, ...prev]);
      setActiveReqCount((prev) => prev + 1);
      handleCloseLaunchModal("jobs");
      logAudit(`Launched requisition: ${createdJob.title} (${createdJob.id})`);
      window.dispatchEvent(new CustomEvent("talentorbit:job-created", { detail: createdJob }));
      showToast(
        forcedStatus === "draft"
          ? `Saved draft for "${createdJob.title}".`
          : `Launched "${createdJob.title}" — Requisition is now active!`,
        "success"
      );
    } catch (err) {
      console.warn("API create job error, falling back locally:", err.message);
      const fallbackReq = {
        id: "req-" + Date.now(),
        title: jobPayload.title,
        dept: jobPayload.department,
        comp: jobPayload.salary,
        applicants: 0,
        priority: "High",
      };
      setRequisitions((prev) => [fallbackReq, ...prev]);
      setActiveReqCount((prev) => prev + 1);
      handleCloseLaunchModal("jobs");
      showToast(`Launched "${jobPayload.title}" — Requisition active.`, "success");
    } finally {
      setIsPublishingReq(false);
    }
  };

  // -------------------------------------------------------------
  // 9. BULK RESUME SCREENING
  // -------------------------------------------------------------
  const simulateBulkIngest = () => {
    const id = "cand-" + Date.now();
    const newCand = {
      id,
      name: "Jordan Kim",
      initials: "JK",
      role: "Principal AI Systems Engineer",
      match: 94,
      ats: 95,
      stage: "applied",
      location: "San Francisco, CA",
      exp: "9 yrs",
      color: "#38BDF8",
      angle: Math.random() * Math.PI * 2,
      speed: 0.0045,
      currentRadius: 168,
      skills: ["PyTorch", "Triton", "Kubernetes", "Python"],
      scores: [95, 96, 94, 90, 91, 93],
      summary: "Ingested via Orbital Bulk Screener: led training & serving infrastructure for 70B+ parameter models.",
    };
    setCandidates((prev) => [...prev, newCand]);
    logAudit("Bulk ingested Jordan Kim (95% ATS)");
    showToast("Ingested Jordan Kim — added to Live Orbit Radar!", "success");
  };

  const autoShortlistByThreshold = () => {
    let count = 0;
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.ats >= screeningThreshold && (c.stage === "applied" || c.stage === "review")) {
          count++;
          return { ...c, stage: "shortlisted" };
        }
        return c;
      })
    );
    logAudit(`Bulk auto-shortlisted ${count} dossiers ≥${screeningThreshold}% ATS`);
    showToast(
      count ? `Auto-shortlisted ${count} candidates ≥${screeningThreshold}% ATS.` : "No candidates above threshold.",
      count ? "success" : "info"
    );
  };

  // -------------------------------------------------------------
  // 10. CANDIDATE COMPARE 6-AXIS VECTOR TELEMETRY
  // -------------------------------------------------------------
  const compareCandidateA = useMemo(
    () => CANDIDATE_FINALISTS.find((c) => c.id === compareCandAId) || CANDIDATE_FINALISTS[0],
    [compareCandAId]
  );
  const compareCandidateB = useMemo(
    () => CANDIDATE_FINALISTS.find((c) => c.id === compareCandBId) || CANDIDATE_FINALISTS[1],
    [compareCandBId]
  );

  const handleAddCompareNote = (e) => {
    e.preventDefault();
    if (!comparePanelNote.trim()) return;
    setCompareDeliberationNotes((prev) => [
      {
        id: `note-${Date.now()}`,
        author: user?.fullName || "Sarah Jenkins",
        role: "VP Technical Talent",
        time: "Just now",
        text: comparePanelNote.trim(),
      },
      ...prev,
    ]);
    setComparePanelNote("");
    pushToast("Saved calibration note to Candidate Compare");
  };

  // -------------------------------------------------------------
  // 11. COMMAND PALETTE COMMANDS LIST
  // -------------------------------------------------------------
  const allCommands = [
    { group: "Action", title: "Launch New Opportunity", fn: () => setShowLaunchModal(true) },
    { group: "Action", title: "Auto-Shortlist Candidates ≥93%", fn: () => bulkShortlistTop() },
    ...Object.entries(VIEW_TITLES).map(([id, title]) => ({
      group: "Navigate",
      title,
      fn: () => switchSubView(id),
    })),
    ...candidates.map((c) => ({
      group: "Candidate",
      title: `${c.name} — ${c.role} (${c.match}%)`,
      fn: () => setSelectedDossierCandId(c.id),
    })),
  ];

  const filteredCommands = allCommands.filter(
    (cmd) =>
      cmd.title.toLowerCase().includes(cmdSearch.toLowerCase()) ||
      cmd.group.toLowerCase().includes(cmdSearch.toLowerCase())
  );

  // Computed KPI Metrics
  const shortlistedCount = candidates.filter((c) => c.stage === "shortlisted").length;
  const interviewCount = candidates.filter((c) => c.stage === "interview").length;
  const unreadNotifsCount = notifications.filter((n) => n.unread).length;

  // Selected candidate object for dossier drawer
  const selectedDossier = candidates.find((c) => c.id === selectedDossierCandId);
  const selectedBrief = candidates.find((c) => c.id === selectedBriefCandId);

  return (
    <div className="relative font-sans text-slate-100 min-h-screen select-none">
      {/* Embedded Spatial Styles */}
      <style>{`
        .glass-dock {
          background: linear-gradient(180deg, rgba(11, 17, 36, 0.86) 0%, rgba(7, 11, 25, 0.92) 100%);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 24px 60px -15px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.07);
        }
        .spotlight-card {
          position: relative;
          background: linear-gradient(155deg, rgba(16, 24, 48, 0.72) 0%, rgba(9, 14, 30, 0.84) 100%);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 18px 45px -20px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.06);
          overflow: hidden;
        }
        .spotlight-card::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: radial-gradient(
            420px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
            rgba(99, 102, 241, 0.14),
            rgba(34, 211, 238, 0.05) 40%,
            transparent 70%
          );
          opacity: 0;
          transition: opacity 280ms ease;
          pointer-events: none;
          z-index: 0;
        }
        .spotlight-card:hover::before {
          opacity: 1;
        }
        .spotlight-card > * {
          position: relative;
          z-index: 1;
        }
        @keyframes corePulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 28px rgba(99, 102, 241, 0.65), 0 0 60px rgba(34, 211, 238, 0.25); }
          50% { transform: scale(1.06); box-shadow: 0 0 38px rgba(34, 211, 238, 0.75), 0 0 80px rgba(99, 102, 241, 0.35); }
        }
        .nexus-core {
          animation: corePulse 3.6s ease-in-out infinite;
        }
        @keyframes radarSweep {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .radar-sweep {
          background: conic-gradient(from 0deg, rgba(34, 211, 238, 0.16) 0deg, rgba(99, 102, 241, 0.04) 48deg, transparent 70deg, transparent 360deg);
          animation: radarSweep 12s linear infinite;
        }
        .planet-node {
          transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease;
        }
        .planet-node:hover {
          transform: translate(-50%, -50%) scale(1.18) !important;
          z-index: 30;
        }
        @keyframes orbFloat {
          0%, 100% { transform: translateY(0) scale(1); filter: hue-rotate(0deg); }
          50% { transform: translateY(-6px) scale(1.04); filter: hue-rotate(18deg); }
        }
        .plasma-orb {
          background: radial-gradient(circle at 32% 30%, #67E8F9 0%, #6366F1 45%, #7C3AED 75%, #1E1B4B 100%);
          box-shadow: 0 0 40px rgba(99, 102, 241, 0.55), inset 0 0 22px rgba(103, 232, 249, 0.6);
          animation: orbFloat 4.2s ease-in-out infinite;
        }
        .kanban-col.drag-over {
          border-color: rgba(34, 211, 238, 0.55);
          background: rgba(34, 211, 238, 0.06);
        }
        @keyframes beamFlow {
          from { stroke-dashoffset: 24; }
          to { stroke-dashoffset: 0; }
        }
        .tractor-beam-line {
          stroke-dasharray: 6 6;
          animation: beamFlow 0.7s linear infinite;
        }
        .planet-dimmed {
          opacity: 0.22 !important;
          filter: grayscale(0.75);
        }
      `}</style>

      {/* Animated Cosmic Canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />

      {/* Ambient Nebula Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full bg-indigo-600/[0.13] blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-cyan-500/[0.09] blur-[120px]" />
        <div className="absolute -bottom-40 left-1/3 w-[480px] h-[480px] rounded-full bg-violet-600/[0.09] blur-[130px]" />
      </div>

      <div className="relative z-10 space-y-4 max-w-[1460px] mx-auto">
        {/* ======================================================== */}
        {/* VIEW 1: COMMAND CENTER (Default Main View) */}
        {/* ======================================================== */}
        {activeSubView === "command-center" && (
          <div className="space-y-4 animate-fade-in">
            {/* 4-COLUMN TELEMETRY KPI STRIP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
              {/* KPI 1: Active Requisitions */}
              <div
                onClick={() => switchSubView("requisitions-deck")}
                className="spotlight-card cursor-pointer rounded-2xl p-5 group transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Active Requisitions</p>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <p className="font-display text-3xl font-bold text-white tabular-nums">{activeReqCount}</p>
                      <span className="px-1.5 py-0.5 text-[9.5px] font-mono rounded bg-indigo-500/15 text-indigo-300">
                        {TIMEFRAME_METRICS[currentTimeframe]?.reqDelta || "+12%"}
                      </span>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300">
                    <Briefcase className="w-4 h-4" />
                  </div>
                </div>
                {/* Micro Sparkline */}
                <svg viewBox="0 0 120 22" className="w-full h-5 mt-2.5 overflow-visible">
                  <polyline fill="none" stroke="#818CF8" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" points="2,18 22,14 42,16 62,10 82,11 102,6 118,4" />
                </svg>
                <div className="mt-2 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                  <span className="text-cyan-300 font-mono">4 High-Priority</span>
                  <span className="text-slate-400 group-hover:text-white transition-colors">Manage →</span>
                </div>
              </div>

              {/* KPI 2: Inbound Candidates */}
              <div
                onClick={() => switchSubView("candidate-applications")}
                className="spotlight-card cursor-pointer rounded-2xl p-5 group transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Inbound Candidates</p>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <p className="font-display text-3xl font-bold text-white tabular-nums">{candidates.length}</p>
                      <span className="px-1.5 py-0.5 text-[9.5px] font-mono rounded bg-emerald-500/15 text-emerald-300">
                        {TIMEFRAME_METRICS[currentTimeframe]?.inbDelta || "+28%"}
                      </span>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                {/* Micro Sparkline */}
                <svg viewBox="0 0 120 22" className="w-full h-5 mt-2.5 overflow-visible">
                  <polyline fill="none" stroke="#A78BFA" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" points="2,17 24,15 44,12 66,14 86,7 104,8 118,3" />
                </svg>
                <div className="mt-2 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                  <span className="text-emerald-400 font-mono">93.8% Avg Match</span>
                  <span className="text-slate-400 group-hover:text-white transition-colors">Dossiers →</span>
                </div>
              </div>

              {/* KPI 3: Shortlisted */}
              <div
                onClick={() => switchSubView("trajectory-board")}
                className="spotlight-card cursor-pointer rounded-2xl p-5 group transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Shortlisted</p>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <p className="font-display text-3xl font-bold text-cyan-300 tabular-nums">{shortlistedCount}</p>
                      <span className="px-1.5 py-0.5 text-[9.5px] font-mono rounded bg-cyan-500/15 text-cyan-300">Live</span>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center text-cyan-300">
                    <Magnet className="w-4 h-4" />
                  </div>
                </div>
                {/* Micro Sparkline */}
                <svg viewBox="0 0 120 22" className="w-full h-5 mt-2.5 overflow-visible">
                  <polyline fill="none" stroke="#22D3EE" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" points="2,16 26,16 48,13 70,11 94,7 118,5" />
                </svg>
                <div className="mt-2 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                  <span className="text-cyan-300 font-mono">{shortlistedCount > 0 ? `${shortlistedCount} Locked In` : "Magnetic Ready"}</span>
                  <span className="text-slate-400 group-hover:text-white transition-colors">Pipeline →</span>
                </div>
              </div>

              {/* KPI 4: Scheduled Rounds */}
              <div
                onClick={() => switchSubView("interviews")}
                className="spotlight-card cursor-pointer rounded-2xl p-5 group transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Scheduled Rounds</p>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <p className="font-display text-3xl font-bold text-emerald-400 tabular-nums">{interviewCount}</p>
                      <span className="px-1.5 py-0.5 text-[9.5px] font-mono rounded bg-emerald-500/15 text-emerald-300">On SLA</span>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300">
                    <CalendarCheck2 className="w-4 h-4" />
                  </div>
                </div>
                {/* Micro Sparkline */}
                <svg viewBox="0 0 120 22" className="w-full h-5 mt-2.5 overflow-visible">
                  <polyline fill="none" stroke="#34D399" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" points="2,18 28,15 54,14 78,9 100,10 118,4" />
                </svg>
                <div className="mt-2 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                  <span className="text-emerald-400 font-mono">Today 3:30 PM</span>
                  <span className="text-slate-400 group-hover:text-white transition-colors">Briefing →</span>
                </div>
              </div>
            </div>

            {/* SPATIAL 12-COLUMN DECK: LIVE TALENT ORBIT RADAR (7) + PRIORITY SIGNAL STREAM (5) */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
              {/* LEFT 7 COLS: LIVE TALENT ORBIT RADAR / QUANTUM VELOCITY FLOW */}
              <div className="xl:col-span-7 spotlight-card rounded-2xl p-5 flex flex-col justify-between min-h-[470px]">
                {/* Header + Visual Mode Switch + Physics Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22D3EE]" />
                      <h2 className="font-display text-base font-bold text-white">Live Talent Orbit Radar</h2>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">Hover any orbiting candidate to lock tractor beam. Click to pull inward.</p>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Play / Pause Orbit Physics */}
                    <button
                      type="button"
                      onClick={() => setIsOrbitPaused((prev) => !prev)}
                      className="h-7 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-[10.5px] font-mono text-slate-300 inline-flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Pause / Resume orbital motion"
                    >
                      {isOrbitPaused ? (
                        <>
                          <Play className="w-3 h-3 text-cyan-400" />
                          <span>Paused</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-3 h-3 text-cyan-400" />
                          <span>Live</span>
                        </>
                      )}
                    </button>

                    <div className="inline-flex p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => setHeroVisualMode("radar")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                          heroVisualMode === "radar"
                            ? "bg-gradient-to-r from-indigo-500/35 to-cyan-500/30 text-white border border-cyan-400/35 shadow-xs"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Orbit Radar
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroVisualMode("flow")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                          heroVisualMode === "flow"
                            ? "bg-gradient-to-r from-indigo-500/35 to-cyan-500/30 text-white border border-cyan-400/35 shadow-xs"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Quantum Flow
                      </button>
                    </div>
                  </div>
                </div>

                {/* MODE A: ORBIT RADAR STAGE */}
                {heroVisualMode === "radar" && (
                  <div
                    ref={radarStageRef}
                    className="relative flex-1 flex items-center justify-center min-h-[370px] overflow-hidden rounded-xl bg-[#040816]/75 border border-white/[0.06]"
                  >
                    {/* Sweeping Radar Beam */}
                    <div className="radar-sweep absolute w-[350px] h-[350px] rounded-full pointer-events-none opacity-80" />

                    {/* Dynamic SVG Tractor Beam Layer */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                      {hoveredPlanetId && (() => {
                        const c = candidates.find((x) => x.id === hoveredPlanetId);
                        if (!c) return null;
                        const cx = radarStageRef.current ? radarStageRef.current.clientWidth / 2 : 220;
                        const cy = radarStageRef.current ? radarStageRef.current.clientHeight / 2 : 185;
                        const x = cx + Math.cos(c.angle) * c.currentRadius;
                        const y = cy + Math.sin(c.angle) * c.currentRadius;
                        return (
                          <line
                            x1={cx}
                            y1={cy}
                            x2={x}
                            y2={y}
                            stroke={c.color || "#22D3EE"}
                            strokeWidth="1.8"
                            className="tractor-beam-line"
                          />
                        );
                      })()}
                    </svg>

                    {/* 4 Concentric Stage Orbit Rings */}
                    <div className="absolute w-[336px] h-[336px] rounded-full border border-dashed border-indigo-400/20 pointer-events-none">
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 bg-[#050918] text-[9px] font-mono uppercase tracking-widest text-indigo-300/70">
                        Applied
                      </span>
                    </div>
                    <div className="absolute w-[260px] h-[260px] rounded-full border border-dashed border-violet-400/25 pointer-events-none">
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 bg-[#050918] text-[9px] font-mono uppercase tracking-widest text-violet-300/80">
                        Review
                      </span>
                    </div>
                    <div className="absolute w-[184px] h-[184px] rounded-full border border-cyan-400/30 pointer-events-none">
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 bg-[#050918] text-[9px] font-mono uppercase tracking-widest text-cyan-300">
                        Shortlist
                      </span>
                    </div>
                    <div className="absolute w-[112px] h-[112px] rounded-full border border-emerald-400/35 pointer-events-none">
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 bg-[#050918] text-[9px] font-mono uppercase tracking-widest text-emerald-300">
                        Interview
                      </span>
                    </div>

                    {/* Nexus Core */}
                    <div className="nexus-core relative z-10 w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 via-cyan-500 to-emerald-400 p-[2px] flex items-center justify-center">
                      <div className="w-full h-full rounded-full bg-[#060B1D] flex flex-col items-center justify-center">
                        <span className="text-[9px] font-mono font-bold text-cyan-300 tracking-wider">NEXUS</span>
                        <span className="text-[8px] font-mono text-slate-400">CORE</span>
                      </div>
                    </div>

                    {/* Orbiting Candidate Planets Layer */}
                    <div className="absolute inset-0 pointer-events-auto">
                      {candidates.map((c) => {
                        const cx = radarStageRef.current ? radarStageRef.current.clientWidth / 2 : 220;
                        const cy = radarStageRef.current ? radarStageRef.current.clientHeight / 2 : 185;
                        const x = cx + Math.cos(c.angle) * c.currentRadius;
                        const y = cy + Math.sin(c.angle) * c.currentRadius;
                        const isDimmed = radarStageFilter !== "all" && c.stage !== radarStageFilter;

                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setSelectedDossierCandId(c.id)}
                            onMouseEnter={() => setHoveredPlanetId(c.id)}
                            onMouseLeave={() => setHoveredPlanetId(null)}
                            className={`planet-node absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full p-[2px] cursor-pointer focus:outline-none group ${
                              isDimmed ? "planet-dimmed" : ""
                            }`}
                            style={{
                              left: `${x}px`,
                              top: `${y}px`,
                              background: `linear-gradient(135deg, ${c.color}, #22D3EE)`,
                              boxShadow: `0 0 22px ${c.color}88`,
                            }}
                          >
                            <div className="w-full h-full rounded-full bg-[#070B19] flex flex-col items-center justify-center">
                              <span className="text-[11px] font-display font-bold text-white leading-none">{c.initials}</span>
                              <span className="text-[8.5px] font-mono font-semibold text-cyan-300 leading-none mt-0.5">{c.match}%</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Holographic Hover HUD Tooltip */}
                    {hoveredPlanetId && (
                      <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-72 z-30 p-3 rounded-xl bg-[#070D21]/95 backdrop-blur-xl border border-cyan-400/35 shadow-2xl pointer-events-none animate-fade-in">
                        {(() => {
                          const c = candidates.find((x) => x.id === hoveredPlanetId);
                          if (!c) return null;
                          const st = getStageMeta(c.stage);
                          return (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-xs font-bold text-white">{c.name}</span>
                                <span className="px-1.5 py-0.5 text-[9.5px] font-mono rounded bg-cyan-500/20 text-cyan-300">
                                  {c.match}% Match
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-300 mt-0.5">{c.role}</p>
                              <div className="mt-2 flex items-center justify-between text-[10px] font-mono">
                                <span className="text-slate-400">
                                  Orbit: <strong style={{ color: st.color }}>{st.label}</strong>
                                </span>
                                <span className="text-emerald-400">ATS {c.ats}%</span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}

                {/* MODE B: QUANTUM VELOCITY FLOW */}
                {heroVisualMode === "flow" && (
                  <div className="flex-1 flex flex-col justify-center min-h-[370px] rounded-xl bg-[#040816]/75 border border-white/[0.06] p-4">
                    <svg viewBox="0 0 600 260" className="w-full h-auto">
                      <defs>
                        <linearGradient id="flowBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#818CF8" stopOpacity="0.7" />
                          <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.85" />
                          <stop offset="100%" stopColor="#10B981" stopOpacity="0.9" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 60 130 C 160 70, 240 190, 340 130 C 420 85, 480 155, 540 130"
                        fill="none"
                        stroke="url(#flowBeam)"
                        strokeWidth="18"
                        strokeOpacity="0.16"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 60 130 C 160 70, 240 190, 340 130 C 420 85, 480 155, 540 130"
                        fill="none"
                        stroke="url(#flowBeam)"
                        strokeWidth="2.5"
                        strokeDasharray="6 6"
                      />
                      <circle r="4.5" fill="#67E8F9">
                        <animateMotion dur="3.2s" repeatCount="indefinite" path="M 60 130 C 160 70, 240 190, 340 130 C 420 85, 480 155, 540 130" />
                      </circle>
                      <circle r="3.5" fill="#A78BFA">
                        <animateMotion dur="3.2s" begin="1.4s" repeatCount="indefinite" path="M 60 130 C 160 70, 240 190, 340 130 C 420 85, 480 155, 540 130" />
                      </circle>

                      {STAGES.map((st, idx) => {
                        const count = candidates.filter((c) => c.stage === st.id).length;
                        const x = 60 + idx * 120;
                        return (
                          <g key={st.id} transform={`translate(${x}, 130)`}>
                            <circle r="26" fill="#070C1E" stroke={st.color} strokeWidth="2" />
                            <text y="5" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
                              {count}
                            </text>
                            <text y="48" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">
                              {st.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}

                {/* Radar Interactive Stage Filter Footer */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: "all", label: "All Orbits" },
                      { id: "applied", label: "Applied", dot: "bg-indigo-400" },
                      { id: "review", label: "Review", dot: "bg-violet-400" },
                      { id: "shortlisted", label: "Shortlist", dot: "bg-cyan-400" },
                      { id: "interview", label: "Interview", dot: "bg-emerald-400" },
                    ].map((filter) => {
                      const active = radarStageFilter === filter.id;
                      return (
                        <button
                          key={filter.id}
                          type="button"
                          onClick={() => setRadarStageFilter(filter.id)}
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono transition-all inline-flex items-center gap-1 cursor-pointer ${
                            active
                              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/30"
                              : "bg-white/[0.03] text-slate-400 hover:text-white border border-white/[0.06]"
                          }`}
                        >
                          {filter.dot && <span className={`w-1.5 h-1.5 rounded-full ${filter.dot}`} />}
                          <span>{filter.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => switchSubView("ai-copilot")}
                    className="text-cyan-400 hover:text-cyan-300 font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Ask Orbit AI →</span>
                  </button>
                </div>
              </div>

              {/* RIGHT 5 COLS: PRIORITY CANDIDATE SIGNAL STREAM */}
              <div className="xl:col-span-5 spotlight-card rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                      <h2 className="font-display text-base font-bold text-white">Priority Signal Stream</h2>
                      <p className="text-xs text-slate-400 mt-0.5">Real-time ranked inbound applicants</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchSubView("candidate-applications")}
                      className="text-xs font-medium text-cyan-400 hover:underline cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {candidates.map((c) => {
                      const st = getStageMeta(c.stage);
                      const isShortlistedOrBeyond = ["shortlisted", "interview", "selected"].includes(c.stage);
                      return (
                        <div
                          key={c.id}
                          onClick={() => setSelectedDossierCandId(c.id)}
                          className="cursor-pointer p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] hover:border-cyan-400/35 transition-all flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-xs text-white shrink-0"
                              style={{
                                background: `linear-gradient(135deg, ${c.color}, #1E293B)`,
                                border: `1px solid ${c.color}66`,
                              }}
                            >
                              {c.initials}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                                <span className="px-1.5 py-0.5 text-[9.5px] font-mono rounded bg-emerald-500/15 text-emerald-300">
                                  {c.match}%
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 truncate">{c.role}</p>
                              <p className="text-[10px] font-mono mt-0.5" style={{ color: st.color }}>
                                Orbit: {st.label} • ATS {c.ats}%
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveCandidateStage(c.id, "shortlisted");
                            }}
                            disabled={isShortlistedOrBeyond}
                            className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-semibold shrink-0 transition-all cursor-pointer ${
                              isShortlistedOrBeyond
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 cursor-default"
                                : "bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/30"
                            }`}
                          >
                            {isShortlistedOrBeyond ? "Locked ✓" : "⚡ Shortlist"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Bulk Magnetic Shortlist Footer */}
                <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">
                    Vector calibration: <span className="text-emerald-400 font-mono">Active</span>
                  </span>
                  <button
                    type="button"
                    onClick={bulkShortlistTop}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/30 transition-all inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Auto-Shortlist ≥93%
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: ORBIT AI (CHATGPT & GEMINI CLASS ASSISTANT) */}
        {/* ======================================================== */}
        {(activeSubView === "ai-copilot" || activeSubView === "orbit-ai") && (
          <div className="animate-fade-in">
            <OrbitAIChat role="hirer" onNavigate={onNavigate} />
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 3: REQUISITIONS DECK */}
        {/* ======================================================== */}
        {activeSubView === "requisitions-deck" && (
          <div className="space-y-6 animate-fade-in">
            {/* Page Title Row + Primary Action */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                    Requisitions Deck
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-indigo-500/15 border border-indigo-400/30 px-2.5 py-0.5 text-xs font-mono font-bold text-indigo-300 tabular-nums">
                    {requisitions.length}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Active technical roles open across Nexus Intelligence Labs.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowLaunchModal(true)}
                className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Launch New Requisition</span>
              </button>
            </div>

            {/* Compact Telemetry Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="spotlight-card rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-400">Critical Priority Roles</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-rose-400">
                    {deckMetrics.criticalCount}{" "}
                    <span className="text-xs font-normal text-slate-500">of {requisitions.length} loaded</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                  <SlidersHorizontal className="h-4 w-4" />
                </div>
              </div>

              <div className="spotlight-card rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-400">Active Candidate Dossiers</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-cyan-400">
                    {deckMetrics.totalDossiers}{" "}
                    <span className="text-xs font-normal text-slate-500">in active evaluation</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <Users className="h-4 w-4" />
                </div>
              </div>

              <div className="spotlight-card rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-400">Avg. Compensation Ceiling</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-emerald-400">
                    ${deckMetrics.avgCeiling}k{" "}
                    <span className="text-xs font-normal text-slate-500">base band ({currentTimeframe})</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <DollarSign className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0B101B]/90 p-3">
              {/* Priority Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: "ALL", label: "All Roles" },
                  { key: "Critical", label: "Critical" },
                  { key: "High", label: "High Priority" },
                ].map((pill) => {
                  const active = deckPriorityFilter === pill.key;
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setDeckPriorityFilter(pill.key)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              {/* Search + Department + Sort Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:flex-initial sm:w-56">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={deckSearchQuery}
                    onChange={(e) => setDeckSearchQuery(e.target.value)}
                    placeholder="Filter role, stack, or team..."
                    className="w-full rounded-xl border border-white/[0.09] bg-white/[0.04] pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                  />
                </div>

                <select
                  value={deckDepartmentFilter}
                  onChange={(e) => setDeckDepartmentFilter(e.target.value)}
                  aria-label="Filter by department"
                  className="rounded-xl border border-white/[0.09] bg-[#0E162C] px-3 py-1.5 text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
                >
                  {deckDepartments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept === "ALL" ? "All Departments" : dept}
                    </option>
                  ))}
                </select>

                <select
                  value={deckSortBy}
                  onChange={(e) => setDeckSortBy(e.target.value)}
                  aria-label="Sort requisitions"
                  className="rounded-xl border border-white/[0.09] bg-[#0E162C] px-3 py-1.5 text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="default">Sort: Featured</option>
                  <option value="dossiers-desc">Most Active Dossiers</option>
                  <option value="salary-desc">Highest Compensation</option>
                </select>
              </div>
            </div>

            {/* Two-Column Requisitions Cards Grid */}
            {filteredRequisitions.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-12 text-center">
                <Briefcase className="mx-auto h-9 w-9 text-slate-500 mb-3" />
                <h3 className="text-base font-semibold text-white">No matching requisitions</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Try clearing your search filter or switching priority/department filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDeckSearchQuery("");
                    setDeckPriorityFilter("ALL");
                    setDeckDepartmentFilter("ALL");
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {filteredRequisitions.map((req) => {
                  const isCritical = req.priority === "Critical";
                  const dossiers = req.activeDossiers || req.applicants || 0;
                  const tags = req.tags || req.requiredSkills || [];
                  const comp = req.compensation || req.comp;
                  const dept = req.department || req.dept;

                  return (
                    <article
                      key={req.id}
                      onClick={() => setSelectedDeckReq(req)}
                      className="spotlight-card group cursor-pointer rounded-2xl p-5 transition-all duration-150 hover:border-cyan-400/40"
                    >
                      {/* Top Row: Role Title + Priority Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-[15px] sm:text-[16px] font-bold tracking-tight text-white leading-snug group-hover:text-cyan-300 transition-colors">
                          {req.title}
                        </h3>

                        <span
                          className={`shrink-0 rounded-md px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
                            isCritical
                              ? "bg-rose-500/15 text-rose-300 border border-rose-500/35"
                              : "bg-indigo-500/15 text-indigo-300 border border-indigo-500/35"
                          }`}
                        >
                          {req.priority}
                        </span>
                      </div>

                      {/* Second Row: Department + Compensation */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span className="text-slate-400">{dept}</span>
                        <span className="text-slate-600">•</span>
                        <span className="font-semibold tabular-nums text-emerald-400">{comp}</span>
                      </div>

                      {/* Subtle Skill Tags */}
                      {tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10.5px] font-medium text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Bottom Row: Active Dossiers + Inspect Action */}
                      <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                        <span className={`font-medium tabular-nums ${dossiers === 0 ? "text-slate-500" : "text-slate-400"}`}>
                          {dossiers} active {dossiers === 1 ? "dossier" : "dossiers"}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDeckReq(req);
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-cyan-400 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all cursor-pointer"
                        >
                          <span>Inspect</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Requisition Dossier Drawer */}
            {selectedDeckReq && (
              <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs animate-fade-in">
                <div
                  onClick={() => setSelectedDeckReq(null)}
                  className="flex-1 cursor-pointer"
                />
                <aside className="relative z-10 w-full max-w-lg h-full overflow-y-auto border-l border-white/[0.08] bg-[#0B101C] p-6 shadow-2xl flex flex-col justify-between text-slate-100 animate-slide-left">
                  <div className="space-y-6">
                    {/* Drawer Header */}
                    <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span
                            className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                              selectedDeckReq.priority === "Critical"
                                ? "bg-rose-500/15 text-rose-300 border border-rose-500/35"
                                : "bg-indigo-500/15 text-indigo-300 border border-indigo-500/35"
                            }`}
                          >
                            {selectedDeckReq.priority} Priority
                          </span>
                          <span className="text-xs text-slate-400">
                            Posted {selectedDeckReq.posted || "Recently"}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold leading-snug text-white">
                          {selectedDeckReq.title}
                        </h3>
                        <p className="text-xs mt-0.5 text-slate-400">
                          {selectedDeckReq.department || selectedDeckReq.dept}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedDeckReq(null)}
                        className="rounded-xl p-2 text-slate-400 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                        aria-label="Close drawer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Key Metadata Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Compensation</span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-emerald-400 tabular-nums">
                          {selectedDeckReq.compensation || selectedDeckReq.comp}
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <FileText className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Active Dossiers</span>
                        </div>
                        <div className="mt-1 text-sm font-bold tabular-nums text-white">
                          {selectedDeckReq.activeDossiers || selectedDeckReq.applicants || 0} candidates
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                          <span>Location</span>
                        </div>
                        <div className="mt-1 text-xs font-semibold text-slate-200">
                          {selectedDeckReq.location || "San Francisco / Hybrid"}
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <Clock className="h-3.5 w-3.5 text-amber-400" />
                          <span>Hiring Lead</span>
                        </div>
                        <div className="mt-1 text-xs font-semibold text-slate-200">
                          {selectedDeckReq.hiringLead || user?.fullName || "Sarah Jenkins"}
                        </div>
                      </div>
                    </div>

                    {/* Role Brief */}
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                        Mandate & Scope
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-300">
                        {selectedDeckReq.summary ||
                          selectedDeckReq.description ||
                          "Architect end-to-end AI-native product surfaces, real-time collaborative state engines, and high-throughput web infrastructure."}
                      </p>
                    </div>

                    {/* Top Matched Dossiers */}
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Active Candidate Dossiers
                        </h4>
                        <span className="text-xs text-cyan-400 font-medium">
                          Orbit AI Ranked
                        </span>
                      </div>

                      {(!selectedDeckReq.candidates || selectedDeckReq.candidates.length === 0) ? (
                        <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 text-xs text-slate-400">
                          No dossiers queued yet. Run Orbital Resume Screening to ingest and score matching candidates.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {selectedDeckReq.candidates.map((cand) => (
                            <div
                              key={cand.name}
                              className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] p-3"
                            >
                              <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold flex items-center justify-center">
                                  {cand.avatar || cand.name.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <div className="text-xs font-semibold text-white">{cand.name}</div>
                                  <div className="text-[11px] text-slate-400">{cand.stage}</div>
                                </div>
                              </div>
                              <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-xs font-bold text-emerald-400 tabular-nums">
                                {cand.score}% match
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Drawer Footer Actions */}
                  <div className="pt-6 mt-6 border-t border-white/[0.08] flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        showToast(`Switched to Orbital Resume Screen for "${selectedDeckReq.title}"`, "info");
                        setSelectedDeckReq(null);
                        switchSubView("resume-screening");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:brightness-110 transition-all cursor-pointer shadow-md"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Run Orbital AI Screen</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDeckReq(null)}
                      className="rounded-xl border border-white/[0.1] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.08] transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </aside>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 4: CANDIDATE APPLICATIONS */}
        {/* ======================================================== */}
        {activeSubView === "candidate-applications" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Candidate Applications</h2>
                <p className="text-xs text-slate-400">Filter inbound dossiers by stage or keyword and pull directly into Shortlist.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder="Search name or skill..."
                  className="h-9 px-3 rounded-xl bg-white/[0.04] border border-white/[0.09] text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                />
                <select
                  value={appStageFilter}
                  onChange={(e) => setAppStageFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-[#0B1124] border border-white/[0.09] text-xs text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Stages</option>
                  <option value="applied">Applied</option>
                  <option value="review">Under Review</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="interview">Interview</option>
                  <option value="selected">Selected</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              {candidates
                .filter((c) => {
                  const matchQ =
                    c.name.toLowerCase().includes(appSearch.toLowerCase()) ||
                    c.role.toLowerCase().includes(appSearch.toLowerCase()) ||
                    c.skills.some((s) => s.toLowerCase().includes(appSearch.toLowerCase()));
                  const matchStage = appStageFilter === "all" || c.stage === appStageFilter;
                  return matchQ && matchStage;
                })
                .map((c) => {
                  const st = getStageMeta(c.stage);
                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedDossierCandId(c.id)}
                      className="spotlight-card cursor-pointer rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-xs text-white"
                          style={{ background: `${c.color}33`, border: `1px solid ${c.color}66` }}
                        >
                          {c.initials}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {c.name} <span className="text-xs font-mono text-emerald-400 ml-1">{c.match}% Match</span>
                          </p>
                          <p className="text-xs text-slate-400">
                            {c.role} • {c.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span
                          className="px-2.5 py-1 rounded-lg text-[11px] font-mono"
                          style={{ background: `${st.color}20`, color: st.color }}
                        >
                          {st.label}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveCandidateStage(c.id, "shortlisted");
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/25 cursor-pointer"
                        >
                          Shortlist
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 5: ORBITAL RESUME SCREENING (BULK) */}
        {/* ======================================================== */}
        {activeSubView === "resume-screening" && (
          <div className="spotlight-card rounded-2xl p-6 space-y-5 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Orbital Resume Screening{" "}
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-cyan-500/15 text-cyan-300 align-middle ml-1">
                    BULK AI
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Batch-ingest resumes, tune the ATS vector threshold, and auto-shortlist top talent.
                </p>
              </div>
              <button
                type="button"
                onClick={simulateBulkIngest}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" /> Simulate Batch Ingest (+1 Resume)
              </button>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Minimum ATS Audit Threshold</span>
                  <span className="font-mono font-bold text-cyan-300">{screeningThreshold}%</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="98"
                  value={screeningThreshold}
                  onChange={(e) => setScreeningThreshold(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
              <button
                type="button"
                onClick={autoShortlistByThreshold}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 shrink-0 cursor-pointer"
              >
                ⚡ Auto-Shortlist Above Threshold
              </button>
            </div>

            <div className="space-y-2.5">
              {candidates.map((c) => {
                const passes = c.ats >= screeningThreshold;
                return (
                  <div
                    key={c.id}
                    className={`p-3.5 rounded-xl bg-white/[0.03] border ${
                      passes ? "border-emerald-400/30" : "border-white/[0.06]"
                    } flex items-center justify-between gap-3 text-xs`}
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {c.name} <span className="text-slate-400 font-normal">— {c.role}</span>
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        ATS Audit:{" "}
                        <strong className={`${passes ? "text-emerald-400" : "text-amber-400"} font-mono`}>
                          {c.ats}%
                        </strong>{" "}
                        • Vector Match: {c.match}%
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg font-mono text-[10.5px] ${
                        passes ? "bg-emerald-500/15 text-emerald-300" : "bg-white/[0.05] text-slate-400"
                      }`}
                    >
                      {passes ? "PASSES" : "BELOW"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 6: CANDIDATE COMPARE (6-AXIS VECTOR TELEMETRY) */}
        {/* ======================================================== */}
        {activeSubView === "candidate-compare" && (
          <div className="space-y-6 animate-fade-in">
            {/* Header with 6-Axis Telemetry Badge and Selectors */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-[#0B1124]/90 border border-white/[0.08] backdrop-blur-xl">
              <div>
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 mb-2">
                  <GitCompare className="h-3.5 w-3.5 text-cyan-400" />
                  <span>6-Axis Vector Telemetry</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-display">
                  Candidate Compare
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Precision multi-dimensional capability evaluation across finalist dossiers.
                </p>
              </div>

              {/* Candidate A VS Candidate B Selectors */}
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={compareCandAId}
                  onChange={(e) => setCompareCandAId(e.target.value)}
                  aria-label="Select first candidate"
                  className="rounded-xl border border-cyan-500/40 bg-[#070D1F] px-3.5 py-2 text-xs font-semibold text-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 cursor-pointer shadow-sm"
                >
                  {CANDIDATE_FINALISTS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.match}%)
                    </option>
                  ))}
                </select>

                <span className="rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  VS
                </span>

                <select
                  value={compareCandBId}
                  onChange={(e) => setCompareCandBId(e.target.value)}
                  aria-label="Select second candidate"
                  className="rounded-xl border border-violet-500/40 bg-[#070D1F] px-3.5 py-2 text-xs font-semibold text-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-400/50 cursor-pointer shadow-sm"
                >
                  {CANDIDATE_FINALISTS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.match}%)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Primary Telemetry Card: Radar Overlay + Axis Breakdown Bars */}
            <div className="rounded-2xl border border-white/[0.08] p-5 sm:p-6 bg-[#0B1124]/90 backdrop-blur-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-white/[0.07]">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight text-white font-display">
                    Vector Capability Matrix
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Normalized 0–100 evaluation scores across technical depth, systems craft, execution velocity, and team fit.
                  </p>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                  <span className="inline-flex items-center gap-2 text-cyan-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                    {compareCandidateA.name} ({compareCandidateA.match}%)
                  </span>
                  <span className="inline-flex items-center gap-2 text-violet-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]" />
                    {compareCandidateB.name} ({compareCandidateB.match}%)
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* 6-Axis Radar SVG */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <div className="w-full max-w-[340px] aspect-square relative flex items-center justify-center">
                    <svg viewBox="0 0 320 320" className="w-full h-full overflow-visible">
                      {[0.25, 0.5, 0.75, 1].map((scale) => (
                        <polygon
                          key={scale}
                          points={buildPolygonString(
                            160,
                            160,
                            105 * scale,
                            [100, 100, 100, 100, 100, 100]
                          )}
                          fill={scale === 1 ? "rgba(15, 23, 42, 0.45)" : "none"}
                          stroke="rgba(148, 163, 184, 0.16)"
                          strokeWidth="1"
                        />
                      ))}

                      {AXIS_CONFIG.map((ax, idx) => {
                        const outer = getHexPoint(160, 160, 105, idx, 6);
                        return (
                          <line
                            key={ax.key}
                            x1="160"
                            y1="160"
                            x2={outer.x}
                            y2={outer.y}
                            stroke="rgba(148, 163, 184, 0.16)"
                            strokeWidth="1"
                          />
                        );
                      })}

                      {/* Candidate B Polygon (Violet) */}
                      <polygon
                        points={buildPolygonString(
                          160,
                          160,
                          105,
                          AXIS_CONFIG.map((ax) => compareCandidateB.metrics[ax.key])
                        )}
                        fill="rgba(167, 139, 250, 0.22)"
                        stroke="#A78BFA"
                        strokeWidth="2.2"
                      />

                      {/* Candidate A Polygon (Cyan) */}
                      <polygon
                        points={buildPolygonString(
                          160,
                          160,
                          105,
                          AXIS_CONFIG.map((ax) => compareCandidateA.metrics[ax.key])
                        )}
                        fill="rgba(34, 211, 238, 0.22)"
                        stroke="#22D3EE"
                        strokeWidth="2.2"
                      />

                      {/* Axis Labels */}
                      {AXIS_CONFIG.map((ax, idx) => {
                        const pt = getHexPoint(160, 160, 126, idx, 6);
                        return (
                          <text
                            key={ax.key}
                            x={pt.x}
                            y={pt.y}
                            textAnchor="middle"
                            dominantBaseline="central"
                            className="text-[11px] font-semibold fill-slate-300 font-mono"
                          >
                            {ax.label}
                          </text>
                        );
                      })}
                    </svg>
                  </div>
                </div>

                {/* Per-Axis Score Rows */}
                <div className="lg:col-span-7 space-y-3">
                  {AXIS_CONFIG.map((ax) => {
                    const valA = compareCandidateA.metrics[ax.key];
                    const valB = compareCandidateB.metrics[ax.key];
                    const firstA = compareCandidateA.name.split(" ")[0];
                    const firstB = compareCandidateB.name.split(" ")[0];
                    const diff = valA - valB;

                    return (
                      <div
                        key={ax.key}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 transition-colors hover:border-white/[0.12]"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-200">{ax.label}</span>
                            <span className="text-[11px] font-mono text-slate-400">
                              ({ax.weight} wt)
                            </span>
                          </div>

                          <div className="flex items-center gap-3 tabular-nums text-xs sm:text-sm">
                            <span className="font-semibold text-cyan-300 font-mono">
                              {firstA}: {valA}
                            </span>
                            <span className="font-semibold text-violet-300 font-mono">
                              {firstB}: {valB}
                            </span>
                            {diff !== 0 && (
                              <span
                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold font-mono ${
                                  diff > 0
                                    ? "bg-cyan-500/15 text-cyan-300 border border-cyan-400/30"
                                    : "bg-violet-500/15 text-violet-300 border border-violet-400/30"
                                }`}
                              >
                                {diff > 0 ? `+${diff} ${firstA}` : `+${Math.abs(diff)} ${firstB}`}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-cyan-400"
                              style={{ width: `${valA}%` }}
                            />
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-violet-400"
                              style={{ width: `${valB}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Lower Space: Finalist Profiles + Rubric Table + Panel Deliberation */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-7 space-y-5">
                {/* Finalist Profiles 2-col */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[compareCandidateA, compareCandidateB].map((cand, i) => {
                    const isFirst = i === 0;
                    return (
                      <div
                        key={cand.id}
                        className={`rounded-2xl border p-5 bg-[#0B1124]/90 backdrop-blur-xl ${
                          isFirst ? "border-cyan-500/30" : "border-violet-500/30"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-bold text-white">{cand.name}</h3>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-bold font-mono ${
                                  isFirst
                                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/30"
                                    : "bg-violet-500/20 text-violet-300 border border-violet-400/30"
                                }`}
                              >
                                {cand.match}% Match
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 font-medium mt-1">{cand.role}</p>
                            <p className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {cand.location}
                              </span>
                              <span>·</span>
                              <span>{cand.experience}</span>
                            </p>
                          </div>
                          <span className="rounded-full bg-white/[0.05] border border-white/[0.08] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                            {cand.status}
                          </span>
                        </div>

                        <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Key Evaluation Highlights
                          </p>
                          <ul className="space-y-1.5 text-xs text-slate-300">
                            {cand.highlights.map((h, hIdx) => (
                              <li key={hIdx} className="flex items-start gap-2">
                                <CheckCircle2
                                  className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
                                    isFirst ? "text-cyan-400" : "text-violet-400"
                                  }`}
                                />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Rubric Calibration Breakdown Table */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#0B1124]/90 backdrop-blur-xl p-5">
                  <h3 className="text-sm font-bold text-white mb-3">
                    Rubric Calibration Breakdown
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <th className="py-2.5 px-3">Competency Axis</th>
                          <th className="py-2.5 px-3">Weight</th>
                          <th className="py-2.5 px-3 text-cyan-300">
                            {compareCandidateA.name.split(" ")[0]}
                          </th>
                          <th className="py-2.5 px-3 text-violet-300">
                            {compareCandidateB.name.split(" ")[0]}
                          </th>
                          <th className="py-2.5 px-3 text-right">Telemetry Delta</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05]">
                        {AXIS_CONFIG.map((ax) => {
                          const a = compareCandidateA.metrics[ax.key];
                          const b = compareCandidateB.metrics[ax.key];
                          const delta = a - b;
                          return (
                            <tr key={ax.key} className="hover:bg-white/[0.02]">
                              <td className="py-3 px-3 font-semibold text-slate-200">{ax.label}</td>
                              <td className="py-3 px-3 font-mono text-slate-400">{ax.weight}</td>
                              <td className="py-3 px-3 font-semibold font-mono text-cyan-300">{a}</td>
                              <td className="py-3 px-3 font-semibold font-mono text-violet-300">{b}</td>
                              <td className="py-3 px-3 text-right font-semibold font-mono">
                                {delta === 0 ? (
                                  <span className="text-slate-400">Even</span>
                                ) : delta > 0 ? (
                                  <span className="text-cyan-400">
                                    +{delta} ({compareCandidateA.name.split(" ")[0]})
                                  </span>
                                ) : (
                                  <span className="text-violet-400">
                                    +{Math.abs(delta)} ({compareCandidateB.name.split(" ")[0]})
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Orbit AI Synthesis + Hiring Panel Notes */}
              <div className="xl:col-span-5 space-y-5">
                {/* Orbit AI Synthesis */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#0B1124]/90 backdrop-blur-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                    <Sparkles className="h-4 w-4 text-cyan-400" />
                    <span>Orbit AI Comparative Synthesis</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                    <strong className="text-white">{compareCandidateA.name}</strong> ({compareCandidateA.match}%) and{" "}
                    <strong className="text-white">{compareCandidateB.name}</strong> ({compareCandidateB.match}%) both exceed our hire threshold. Choose{" "}
                    <span className="text-cyan-300 font-semibold">{compareCandidateA.name}</span> for frontier AI &amp; hands-on prototyping leadership, or{" "}
                    <span className="text-violet-300 font-semibold">{compareCandidateB.name}</span> for distributed systems scale &amp; cross-org architectural alignment.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        pushToast(`Shortlisted ${compareCandidateA.name} for Final Offer Packet`)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:brightness-105 transition-all cursor-pointer"
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>Advance {compareCandidateA.name.split(" ")[0]}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        pushToast(`Shortlisted ${compareCandidateB.name} for Final Offer Packet`)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/10 px-3.5 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/20 transition-colors cursor-pointer"
                    >
                      <span>Advance {compareCandidateB.name.split(" ")[0]}</span>
                    </button>
                  </div>
                </div>

                {/* Hiring Panel Calibration Notes */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#0B1124]/90 backdrop-blur-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <MessageSquarePlus className="h-4 w-4 text-indigo-400" />
                      <span>Panel Calibration Notes</span>
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">
                      {compareDeliberationNotes.length} entries
                    </span>
                  </div>

                  <form onSubmit={handleAddCompareNote} className="space-y-2.5">
                    <textarea
                      rows={2}
                      value={comparePanelNote}
                      onChange={(e) => setComparePanelNote(e.target.value)}
                      placeholder="Add debrief takeaway or follow-up signal..."
                      className="w-full rounded-xl border border-white/[0.08] bg-slate-950/70 p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-y"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
                      >
                        Post Note
                      </button>
                    </div>
                  </form>

                  <div className="mt-4 space-y-3 max-h-[260px] overflow-y-auto pr-1">
                    {compareDeliberationNotes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-slate-200">
                            {note.author}{" "}
                            <span className="font-normal text-slate-400">
                              · {note.role}
                            </span>
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">{note.time}</span>
                        </div>
                        <p className="leading-relaxed text-slate-300">{note.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 7: TRAJECTORY BOARD (DRAG-AND-DROP KANBAN) */}
        {/* ======================================================== */}
        {activeSubView === "trajectory-board" && (() => {
          const totalKanban = candidates.length;
          const avgKanbanMatch = totalKanban ? Math.round(candidates.reduce((a, b) => a + b.match, 0) / totalKanban) : 0;
          const avgKanbanAts = totalKanban ? Math.round(candidates.reduce((a, b) => a + (b.atsScore || b.ats || 88), 0) / totalKanban) : 0;
          const advancedKanban = candidates.filter((c) => ["shortlisted", "interview", "selected"].includes(c.stage)).length;

          const q = kanbanSearch.trim().toLowerCase();
          const filteredKanbanCandidates = candidates.filter((c) => {
            const matchMin = !kanbanHighMatchOnly || c.match >= 95;
            const matchText =
              !q ||
              c.name.toLowerCase().includes(q) ||
              (c.role && c.role.toLowerCase().includes(q)) ||
              (c.location && c.location.toLowerCase().includes(q)) ||
              (c.skills && c.skills.some((s) => s.toLowerCase().includes(q)));
            return matchMin && matchText;
          });

          return (
            <div className="space-y-4 animate-fade-in">
              {/* Top Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Trajectory Board</h2>
                  <p className="text-xs text-slate-400">
                    Drag cards across stages (or use quick arrows) — changes live-sync with the Orbit Radar.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={bulkShortlistTop}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 shadow-sm transition-all inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Pull ≥93% to Shortlist</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchSubView("command-center")}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] transition-all inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Radar className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Return to Radar →</span>
                  </button>
                </div>
              </div>

              {/* Pipeline Telemetry Strip & Filter Controls */}
              <div className="spotlight-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1">
                  <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <p className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400">Active Orbit Pool</p>
                    <p className="font-display text-base font-bold text-white mt-0.5 tabular-nums">
                      {totalKanban} <span className="text-[11px] font-normal text-slate-400">dossiers</span>
                    </p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <p className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400">Avg Vector Fit</p>
                    <p className="font-display text-base font-bold text-cyan-300 mt-0.5 tabular-nums">{avgKanbanMatch}%</p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <p className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400">Avg ATS Score</p>
                    <p className="font-display text-base font-bold text-emerald-400 mt-0.5 tabular-nums">{avgKanbanAts}%</p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <p className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400">Shortlist+ Orbits</p>
                    <p className="font-display text-base font-bold text-indigo-300 mt-0.5 tabular-nums">
                      {advancedKanban}/{totalKanban}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <input
                      type="text"
                      value={kanbanSearch}
                      onChange={(e) => setKanbanSearch(e.target.value)}
                      placeholder="Filter candidate, role, skill..."
                      className="h-9 w-52 sm:w-60 pl-3 pr-3 rounded-xl bg-white/[0.04] border border-white/[0.09] text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setKanbanHighMatchOnly((prev) => !prev)}
                    className={`h-9 px-3 rounded-xl text-xs font-mono font-medium border transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                      kanbanHighMatchOnly
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40 shadow-sm"
                        : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border-white/[0.09]"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>95%+ Only</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setKanbanSearch("");
                      setKanbanHighMatchOnly(false);
                    }}
                    className="h-9 px-2.5 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
                    title="Reset filters"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* 5-Stage Kanban Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-3.5 items-start">
                {STAGES.map((st, sIdx) => {
                  const colCands = filteredKanbanCandidates.filter((c) => c.stage === st.id);
                  const stageAvg = colCands.length
                    ? `${Math.round(colCands.reduce((acc, item) => acc + item.match, 0) / colCands.length)}% avg`
                    : "Empty orbit";

                  return (
                    <div
                      key={st.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.add("drag-over");
                      }}
                      onDragLeave={(e) => e.currentTarget.classList.remove("drag-over")}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.remove("drag-over");
                        if (draggedCandId) {
                          moveCandidateStage(draggedCandId, st.id);
                          setDraggedCandId(null);
                        }
                      }}
                      style={{ borderTop: `2px solid ${st.color}88` }}
                      className="kanban-col spotlight-card rounded-2xl p-3.5 flex flex-col min-h-[380px] transition-all"
                    >
                      {/* Column Header */}
                      <div className="pb-2.5 mb-3 border-b border-white/[0.07] space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-xs font-display font-bold text-white">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ background: st.color, boxShadow: `0 0 8px ${st.color}` }}
                            />
                            <span>{st.label}</span>
                          </span>
                          <span className="px-2 py-0.5 text-[10.5px] font-mono font-semibold rounded-md bg-white/[0.06] text-slate-200 tabular-nums">
                            {colCands.length}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>Orbit R-{st.radius}</span>
                          <span style={{ color: st.color }}>{stageAvg}</span>
                        </div>
                      </div>

                      {/* Candidate Cards or Drop Hint */}
                      <div className="space-y-2.5 flex-1 flex flex-col">
                        {colCands.length > 0 ? (
                          colCands.map((c) => {
                            const prevStage = STAGES[Math.max(0, sIdx - 1)];
                            const nextStage = STAGES[Math.min(STAGES.length - 1, sIdx + 1)];
                            const canMoveBack = sIdx > 0;
                            const canMoveNext = sIdx < STAGES.length - 1;
                            const initials =
                              c.initials ||
                              c.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2);

                            return (
                              <div
                                key={c.id}
                                draggable
                                onDragStart={() => setDraggedCandId(c.id)}
                                onClick={() => setSelectedDossierCandId(c.id)}
                                className="group cursor-grab active:cursor-grabbing p-3 rounded-xl bg-white/[0.035] hover:bg-white/[0.075] border border-white/[0.08] hover:border-cyan-400/35 space-y-2.5 transition-all"
                              >
                                {/* Top Identity & Match Badge */}
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div
                                      className="w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-[11px] text-white shrink-0"
                                      style={{
                                        background: `linear-gradient(135deg, ${c.color || "#818CF8"}55, #0F172A)`,
                                        border: `1px solid ${c.color || "#818CF8"}77`,
                                      }}
                                    >
                                      {initials}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors truncate">
                                        {c.name}
                                      </p>
                                      <p className="text-[10.5px] text-slate-400 truncate">{c.role}</p>
                                    </div>
                                  </div>
                                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 shrink-0 tabular-nums">
                                    {c.match}%
                                  </span>
                                </div>

                                {/* Meta & ATS Pill */}
                                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                                  <span className="truncate">
                                    {c.exp} • {c.location ? c.location.split(",")[0] : "Remote"}
                                  </span>
                                  <span className="text-cyan-300 shrink-0">
                                    ATS {c.atsScore || c.ats || 88}%
                                  </span>
                                </div>

                                {/* Top 2 Skill Chips */}
                                {c.skills && c.skills.length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {c.skills.slice(0, 2).map((sk) => (
                                      <span
                                        key={sk}
                                        className="px-1.5 py-0.5 text-[9.5px] font-mono rounded bg-indigo-500/10 text-indigo-200 border border-indigo-400/20"
                                      >
                                        {sk}
                                      </span>
                                    ))}
                                    {c.skills.length > 2 && (
                                      <span className="px-1.5 py-0.5 text-[9.5px] font-mono rounded bg-white/[0.04] text-slate-400">
                                        +{c.skills.length - 2}
                                      </span>
                                    )}
                                  </div>
                                )}

                                {/* Stepper Controls */}
                                <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-1.5">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      moveCandidateStage(c.id, prevStage.id);
                                    }}
                                    disabled={!canMoveBack}
                                    className="px-2 py-1 rounded-lg text-[10px] font-mono bg-white/[0.04] hover:bg-white/[0.1] text-slate-300 disabled:opacity-30 disabled:pointer-events-none inline-flex items-center gap-0.5 transition-colors cursor-pointer"
                                    title={`Move to ${prevStage.label}`}
                                  >
                                    <ChevronLeft className="w-3 h-3" />
                                    <span>Prev</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      moveCandidateStage(c.id, nextStage.id);
                                    }}
                                    disabled={!canMoveNext}
                                    className="px-2 py-1 rounded-lg text-[10px] font-mono bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/25 disabled:opacity-30 disabled:pointer-events-none inline-flex items-center gap-0.5 transition-colors cursor-pointer"
                                    title={`Advance to ${nextStage.label}`}
                                  >
                                    <span>{canMoveNext ? "Pull In" : "Selected"}</span>
                                    <ChevronRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="flex-1 min-h-[220px] rounded-xl border border-dashed border-white/[0.09] bg-white/[0.015] flex flex-col items-center justify-center p-4 text-center gap-1.5">
                            <div
                              className="w-7 h-7 rounded-lg flex items-center justify-center"
                              style={{ background: `${st.color}18`, color: st.color }}
                            >
                              <Radar className="w-3.5 h-3.5" />
                            </div>
                            <p className="text-[11px] font-medium text-slate-400">
                              Drop card into {st.label}
                            </p>
                            <p className="text-[10px] font-mono text-slate-500">or use Pull In arrows</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* ======================================================== */}
        {/* VIEW 9: INTERVIEW INTELLIGENCE */}
        {/* ======================================================== */}
        {activeSubView === "interviews" && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Interview Intelligence</h2>
              <p className="text-xs text-slate-400">Scheduled loops, AI question briefs, and real-time interviewer scorecards.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {candidates
                .filter((c) => c.stage === "interview")
                .map((c) => (
                  <div key={c.id} className="spotlight-card rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-display text-sm font-bold text-white">{c.name} — Technical Architecture Loop</h3>
                        <p className="text-xs text-slate-400">{c.role} • Today at 3:30 PM PST</p>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-500/15 text-emerald-300">
                        LIVE BRIEF READY
                      </span>
                    </div>
                    <textarea
                      rows="2"
                      placeholder="Live interviewer scorecard notes..."
                      className="w-full p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs text-white placeholder:text-slate-500 focus:outline-none"
                    />
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setSelectedBriefCandId(c.id)}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/30 cursor-pointer"
                      >
                        Open AI Interview Brief
                      </button>
                      <button
                        type="button"
                        onClick={() => moveCandidateStage(c.id, "selected")}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 cursor-pointer"
                      >
                        Advance to Offer →
                      </button>
                    </div>
                  </div>
                ))}
              {candidates.filter((c) => c.stage === "interview").length === 0 && (
                <div className="spotlight-card rounded-2xl p-6 text-xs text-slate-400 col-span-2">
                  No candidates currently in the Interview orbit. Pull candidates into Interview from the Radar or Trajectory Board.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 10: SKILL ASSESSMENTS */}
        {/* ======================================================== */}
        {activeSubView === "skill-assessments" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Skill Assessments</h2>
                <p className="text-xs text-slate-400">Automated LLM system design sandboxes &amp; coding evaluations.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  showToast("Dispatched AI Architecture Assessment invite.", "success");
                  logAudit("Sent Skill Assessment invite");
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer"
              >
                + Send Assessment
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="spotlight-card rounded-2xl p-5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-white">Multi-Agent RAG Sandbox</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-500/15 text-emerald-300">96/100</span>
                </div>
                <p className="text-xs text-slate-400">
                  Completed by <strong className="text-slate-200">Maya Lin</strong> • 42 mins
                </p>
              </div>
              <div className="spotlight-card rounded-2xl p-5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-white">Distributed Inference Lab</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-cyan-500/15 text-cyan-300">92/100</span>
                </div>
                <p className="text-xs text-slate-400">
                  Completed by <strong className="text-slate-200">Alex Rivera</strong> • 38 mins
                </p>
              </div>
              <div className="spotlight-card rounded-2xl p-5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-white">TypeScript Full-Stack Core</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-amber-500/15 text-amber-300">In Progress</span>
                </div>
                <p className="text-xs text-slate-400">
                  Assigned to <strong className="text-slate-200">Devon Brooks</strong> • Due tomorrow
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 11: OFFER MANAGEMENT */}
        {/* ======================================================== */}
        {activeSubView === "offer-management" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Offer Management</h2>
                <p className="text-xs text-slate-400">Compensation packages, equity grants, and e-signature tracking.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newOff = {
                    id: "off-" + Date.now(),
                    candidate: "Alex Rivera",
                    role: "Lead Full-Stack Architect",
                    comp: "$230,000 + 0.30% Equity",
                    status: "Drafting",
                  };
                  setOffers((prev) => [...prev, newOff]);
                  logAudit("Drafted new offer for Alex Rivera");
                  showToast("Drafted new offer package for Alex Rivera.", "success");
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 cursor-pointer"
              >
                + Draft New Offer
              </button>
            </div>
            <div className="space-y-3">
              {offers.map((o) => (
                <div
                  key={o.id}
                  className="spotlight-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      {o.candidate} — {o.role}
                    </h3>
                    <p className="text-xs text-emerald-400 font-mono mt-0.5">{o.comp}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const seq = ["Drafting", "Sent", "Signed"];
                      const nextStatus = seq[(seq.indexOf(o.status) + 1) % seq.length];
                      setOffers((prev) =>
                        prev.map((item) => (item.id === o.id ? { ...item, status: nextStatus } : item))
                      );
                      logAudit(`Updated ${o.candidate} offer status to ${nextStatus}`);
                      showToast(`Offer for ${o.candidate} marked as ${nextStatus}.`, "success");
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-indigo-500/20 hover:bg-indigo-500/30 text-cyan-300 border border-cyan-400/30 cursor-pointer"
                  >
                    Status: {o.status} (Click to advance)
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 12: HIRING ANALYTICS */}
        {/* ======================================================== */}
        {activeSubView === "hiring-analytics" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Hiring Analytics</h2>
                <p className="text-xs text-slate-400">Pipeline velocity, source quality, and time-to-offer benchmarks.</p>
              </div>
              <span className="px-3 py-1 rounded-xl text-[11px] font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-400/25">
                Window: Last {currentTimeframe}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="spotlight-card rounded-2xl p-5">
                <p className="text-xs text-slate-400">Avg Time to Hire</p>
                <p className="mt-1 font-display text-3xl font-bold text-cyan-300">
                  {TIMEFRAME_METRICS[currentTimeframe]?.hire || "18.4"}{" "}
                  <span className="text-sm font-normal text-slate-400">days</span>
                </p>
                <p className="text-[11px] text-emerald-400 mt-2">↓ 34% faster with AI screening</p>
              </div>
              <div className="spotlight-card rounded-2xl p-5">
                <p className="text-xs text-slate-400">Offer Acceptance Rate</p>
                <p className="mt-1 font-display text-3xl font-bold text-emerald-400">
                  {TIMEFRAME_METRICS[currentTimeframe]?.offer || "89%"}
                </p>
                <p className="text-[11px] text-slate-400 mt-2">Top decile for AI Labs</p>
              </div>
              <div className="spotlight-card rounded-2xl p-5">
                <p className="text-xs text-slate-400">AI Vector Precision</p>
                <p className="mt-1 font-display text-3xl font-bold text-indigo-300">
                  {TIMEFRAME_METRICS[currentTimeframe]?.prec || "94.6%"}
                </p>
                <p className="text-[11px] text-slate-400 mt-2">Shortlist-to-onsite pass rate</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Source Quality Breakdown */}
              <div className="spotlight-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-sm font-bold text-white">Top Talent Source Quality</h3>
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-300">Orbit AI Vector Search</span>
                      <span className="font-mono text-cyan-300">95% Avg Fit</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.06]">
                      <div className="h-full w-[95%] rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-300">Engineering Referrals</span>
                      <span className="font-mono text-emerald-400">91% Avg Fit</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.06]">
                      <div className="h-full w-[91%] rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-300">GitHub Open-Source Sourcing</span>
                      <span className="font-mono text-violet-300">88% Avg Fit</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.06]">
                      <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-violet-500 to-indigo-400" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-300">Direct Inbound Careers</span>
                      <span className="font-mono text-slate-400">76% Avg Fit</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.06]">
                      <div className="h-full w-[76%] rounded-full bg-slate-500" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Avg Stage Dwell Time */}
              <div className="spotlight-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-sm font-bold text-white">Stage Velocity (Avg Dwell Time)</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                    <p className="text-[10px] font-mono text-indigo-300">APPLIED</p>
                    <p className="mt-1 font-display text-xl font-bold text-white">1.2d</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                    <p className="text-[10px] font-mono text-violet-300">REVIEW</p>
                    <p className="mt-1 font-display text-xl font-bold text-white">2.4d</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                    <p className="text-[10px] font-mono text-cyan-300">SHORTLIST</p>
                    <p className="mt-1 font-display text-xl font-bold text-white">3.1d</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                    <p className="text-[10px] font-mono text-emerald-300">INTERVIEW</p>
                    <p className="mt-1 font-display text-xl font-bold text-white">5.8d</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Automated ATS scoring reduced Applied → Review dwell time by <strong className="text-emerald-400">68%</strong> compared to last quarter.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 13: ENTERPRISE PROFILE */}
        {/* ======================================================== */}
        {activeSubView === "enterprise-profile" && (
          <div className="spotlight-card rounded-2xl p-6 space-y-4 max-w-3xl animate-fade-in">
            <h2 className="font-display text-xl font-bold text-white">Enterprise Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Organization Name</label>
                <input
                  type="text"
                  defaultValue="Nexus Intelligence Labs"
                  className="w-full h-10 px-3 rounded-xl bg-white/[0.04] border border-white/[0.1] text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Headquarters</label>
                <input
                  type="text"
                  defaultValue="San Francisco, CA (Hybrid & Remote)"
                  className="w-full h-10 px-3 rounded-xl bg-white/[0.04] border border-white/[0.1] text-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-slate-400 block mb-1">Employer Mission</label>
                <textarea
                  rows="3"
                  defaultValue="Building autonomous multi-agent infrastructure and enterprise foundation models for global engineering teams."
                  className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/[0.1] text-white focus:outline-none"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                showToast("Enterprise profile saved.", "success");
                logAudit("Updated Enterprise Profile");
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer"
            >
              Save Organization Profile
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 14: TEAM & PERMISSIONS */}
        {/* ======================================================== */}
        {activeSubView === "team-permissions" && (
          <div className="spotlight-card rounded-2xl p-6 space-y-4 animate-fade-in">
            <h2 className="font-display text-xl font-bold text-white">Team &amp; Permissions</h2>
            <div className="divide-y divide-white/[0.07] text-xs">
              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">Sarah Jenkins</p>
                  <p className="text-slate-400">recruiter@talentorbit.ai • VP Technical Talent</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 font-mono">Admin</span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">Dr. Aris Thorne</p>
                  <p className="text-slate-400">aris@nexuslabs.ai • Principal AI Architect</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 font-mono">Hiring Manager</span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">Elena Rostova</p>
                  <p className="text-slate-400">elena@nexuslabs.ai • Staff Recruiter</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white/[0.07] text-slate-300 font-mono">Interviewer</span>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 15: SETTINGS & AUDIT LOGS */}
        {/* ======================================================== */}
        {activeSubView === "settings-audit" && (
          <div className="spotlight-card rounded-2xl p-6 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Settings &amp; Live Audit Logs</h2>
                <p className="text-xs text-slate-400">
                  Every pipeline shift, shortlist action, and requisition launch is cryptographically logged.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                SOC2 TELEMETRY ON
              </span>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto font-mono text-[11px]">
              {auditLogs.map((l, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-between gap-3"
                >
                  <span className="text-slate-300">
                    <span className="text-cyan-400">[{l.time}]</span> <strong>{l.actor}</strong>: {l.action}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* CANDIDATE TELEMETRY DOSSIER DRAWER */}
      {/* ======================================================== */}
      {selectedDossier && (
        <div className="fixed inset-0 z-[70] flex justify-end">
          <div
            onClick={() => setSelectedDossierCandId(null)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in"
          />
          <div className="relative h-full w-full max-w-lg bg-[#070C1D]/95 backdrop-blur-2xl border-l border-cyan-400/20 shadow-2xl flex flex-col animate-slide-right z-10">
            {/* Drawer Header */}
            <div className="p-5 border-b border-white/[0.08] flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center font-display text-base font-bold text-white"
                  style={{
                    background: `linear-gradient(135deg, ${selectedDossier.color}, #0F172A)`,
                    border: `1px solid ${selectedDossier.color}88`,
                  }}
                >
                  {selectedDossier.initials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-white">{selectedDossier.name}</h3>
                    <span className="px-2 py-0.5 text-[10px] font-mono rounded-full bg-cyan-500/15 text-cyan-300">
                      {selectedDossier.match}% Match
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {selectedDossier.role} • {selectedDossier.location}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDossierCandId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <p className="text-[10px] text-slate-400">Current Orbit</p>
                  <p className="mt-1 font-semibold" style={{ color: getStageMeta(selectedDossier.stage).color }}>
                    {getStageMeta(selectedDossier.stage).label}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <p className="text-[10px] text-slate-400">ATS Audit</p>
                  <p className="mt-1 font-mono font-bold text-emerald-400">{selectedDossier.ats}%</p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <p className="text-[10px] text-slate-400">Experience</p>
                  <p className="mt-1 font-semibold text-white">{selectedDossier.exp}</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">AI Executive Brief</p>
                <p className="text-slate-300 leading-relaxed">{selectedDossier.summary}</p>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">Verified Technical Signals</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDossier.skills.map((sk, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-200 border border-indigo-400/25"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">Set Orbital Stage</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {STAGES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => moveCandidateStage(selectedDossier.id, s.id)}
                      className={`py-1.5 px-1 rounded-lg text-[10px] font-medium border transition-all cursor-pointer ${
                        selectedDossier.stage === s.id
                          ? "bg-cyan-500/20 text-white border-cyan-400/50"
                          : "bg-white/[0.03] text-slate-400 border-white/[0.07] hover:text-white"
                      }`}
                    >
                      {s.label.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-white/[0.08] flex items-center gap-2.5">
              {(() => {
                const sIdx = STAGES.findIndex((s) => s.id === selectedDossier.stage);
                const nextSt = STAGES[Math.min(STAGES.length - 1, sIdx + 1)];
                return (
                  <button
                    type="button"
                    onClick={() => moveCandidateStage(selectedDossier.id, nextSt.id)}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-indigo-400 hover:brightness-110 transition-all cursor-pointer"
                  >
                    Pull to Inner Orbit ({nextSt.label})
                  </button>
                );
              })()}
              <button
                type="button"
                onClick={() => {
                  setSelectedBriefCandId(selectedDossier.id);
                  setSelectedDossierCandId(null);
                }}
                className="px-3.5 py-2.5 rounded-xl text-xs font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 hover:bg-emerald-500/25 cursor-pointer"
              >
                AI Brief
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* LAUNCH OPPORTUNITY STUDIO (AI-Powered Requisition Engine) */}
      {/* ======================================================== */}
      {showLaunchModal && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5">
          <div
            onClick={() => handleCloseLaunchModal()}
            className="absolute inset-0 bg-black/80 backdrop-blur-md animate-fade-in"
          />
          <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-[#090D1E]/95 border border-cyan-400/30 shadow-[0_25px_80px_rgba(0,0,0,0.85)] overflow-hidden animate-scale-in z-10 backdrop-blur-2xl">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 border border-cyan-400/35 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.25)]">
                  <Rocket className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-white tracking-tight">
                      Launch Opportunity Studio
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                      Orbit AI Assisted
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Publish high-converting technical openings with structured competencies, automated quality gates, and AI job spec synthesis.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCloseLaunchModal()}
                className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Fast-Track Archetype Quick-Picks Banner */}
            <div className="px-6 py-2.5 bg-gradient-to-r from-cyan-950/30 via-indigo-950/20 to-transparent border-b border-white/[0.06] flex items-center justify-between gap-3 overflow-x-auto shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-cyan-400 shrink-0 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" /> Fast Archetypes:
                </span>
                <div className="flex items-center gap-1.5 flex-nowrap">
                  {OPPORTUNITY_ARCHETYPES.map((arch) => {
                    const isSelected = newReqTitle === arch.title;
                    return (
                      <button
                        key={arch.id}
                        type="button"
                        onClick={() => applyOpportunityArchetype(arch)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition shrink-0 cursor-pointer flex items-center gap-1 ${
                          isSelected
                            ? "bg-cyan-500/25 text-cyan-200 border-cyan-400/40 shadow-[0_0_10px_rgba(34,211,238,0.25)] font-semibold"
                            : "bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 hover:text-white border-white/[0.08] hover:border-cyan-400/30"
                        }`}
                      >
                        <span>⚡</span>
                        <span className="truncate max-w-[130px]">{arch.title.split(" ")[1] || arch.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetForm}
                className="text-[10.5px] font-mono text-slate-400 hover:text-slate-200 underline cursor-pointer shrink-0"
              >
                Reset Blank
              </button>
            </div>

            {/* Studio 3-Step Navigation Tabs */}
            <div className="px-6 pt-3 border-b border-white/[0.06] flex items-center justify-between bg-white/[0.01] shrink-0">
              <div className="flex items-center gap-3 sm:gap-6">
                {[
                  { id: "scope", step: "1", label: "Scope & Overview", icon: Layers, isDone: Boolean(newReqTitle.trim()) },
                  { id: "skills", step: "2", label: "Skills & Screening", icon: Code2, isDone: newReqRequiredSkills.length > 0 },
                  { id: "spec", step: "3", label: "AI Requisition Spec", icon: Sparkles, isDone: Boolean(newReqDescription.trim()) },
                ].map((tab) => {
                  const TabIcon = tab.icon;
                  const active = newReqActiveTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setNewReqActiveTab(tab.id)}
                      className={`pb-2.5 text-xs font-semibold flex items-center gap-2 transition border-b-2 cursor-pointer ${
                        active
                          ? "text-cyan-300 border-cyan-400"
                          : "text-slate-400 hover:text-slate-200 border-transparent"
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full text-[10px] font-mono flex items-center justify-center font-bold ${
                        active
                          ? "bg-cyan-400 text-slate-950"
                          : tab.isDone
                          ? "bg-emerald-500/25 text-emerald-300 border border-emerald-400/40"
                          : "bg-white/[0.08] text-slate-400"
                      }`}>
                        {tab.isDone && !active ? "✓" : tab.step}
                      </span>
                      <TabIcon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Progress readiness indicator */}
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                <span>Readiness:</span>
                <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                  newReqTitle.trim() && newReqRequiredSkills.length > 0
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                    : "bg-amber-500/15 text-amber-300 border border-amber-400/30"
                }`}>
                  {newReqTitle.trim() && newReqRequiredSkills.length > 0 ? "Ready to Launch" : "Draft In-Progress"}
                </span>
              </div>
            </div>

            {/* Modal Body: Scrollable Tab Contents */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              {/* TAB 1: SCOPE & OVERVIEW */}
              {newReqActiveTab === "scope" && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1.5">
                      Role Title <span className="text-cyan-400">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      value={newReqTitle}
                      onChange={(e) => {
                        setNewReqTitle(e.target.value);
                        if (scopeTouched && e.target.value.trim()) setScopeTouched(false);
                      }}
                      placeholder="e.g. Staff AI Infrastructure Engineer"
                      className={`w-full h-11 px-3.5 rounded-xl bg-white/[0.04] border text-white text-xs sm:text-sm focus:outline-none focus:ring-2 transition ${
                        scopeTouched && !newReqTitle.trim()
                          ? "border-red-400/60 focus:ring-red-400/20"
                          : "border-white/[0.1] focus:border-cyan-400/60 focus:ring-cyan-400/20"
                      }`}
                    />
                    {scopeTouched && !newReqTitle.trim() && (
                      <p className="mt-1 text-[11px] text-red-400">Please provide a role title before proceeding.</p>
                    )}
                    {/* Role Title Quick Tags */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[10px] text-slate-400">Popular:</span>
                      {[
                        "Staff AI Infrastructure Engineer",
                        "Lead Multi-Agent Systems Architect",
                        "Principal Full-Stack Product Engineer",
                        "Senior DevSecOps Engineer",
                      ].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => {
                            setNewReqTitle(t);
                            if (scopeTouched) setScopeTouched(false);
                          }}
                          className="px-2 py-0.5 rounded text-[10px] bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/[0.06] cursor-pointer"
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1.5">Department / Squad</label>
                      <input
                        required
                        type="text"
                        value={newReqDept}
                        onChange={(e) => setNewReqDept(e.target.value)}
                        placeholder="Core AI Systems"
                        className="w-full h-10 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-white focus:border-cyan-400/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1.5">Compensation Band (USD)</label>
                      <input
                        required
                        type="text"
                        value={newReqComp}
                        onChange={(e) => setNewReqComp(e.target.value)}
                        placeholder="$210,000 – $265,000 + Equity"
                        className="w-full h-10 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-white focus:border-cyan-400/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Work Mode */}
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1.5">Work Mode</label>
                      <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/[0.04] p-1 border border-white/[0.1]">
                        {["Remote", "Hybrid", "Onsite"].map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setNewReqWorkMode(mode)}
                            className={`py-1.5 rounded-lg text-center font-medium transition cursor-pointer text-[11px] ${
                              newReqWorkMode === mode
                                ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow font-semibold"
                                : "text-slate-400 hover:text-white"
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1.5">Primary Location</label>
                      <div className="relative">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={newReqLocation}
                          onChange={(e) => setNewReqLocation(e.target.value)}
                          placeholder="San Francisco, CA"
                          className="w-full h-10 pl-8 pr-3 rounded-xl bg-white/[0.04] border border-white/[0.1] text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Openings */}
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1.5">Headcount Openings</label>
                      <select
                        value={newReqOpenings}
                        onChange={(e) => setNewReqOpenings(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-xl bg-[#0e162d] border border-white/[0.1] text-white focus:outline-none"
                      >
                        <option value={1}>1 Open Seat</option>
                        <option value={2}>2 Open Seats</option>
                        <option value={3}>3+ Squad Expansion</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1.5">Experience Seniority</label>
                      <select
                        value={newReqExp}
                        onChange={(e) => setNewReqExp(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#0e162d] border border-white/[0.1] text-white focus:outline-none"
                      >
                        <option value="3-5 years">Mid-Senior (3–5 years)</option>
                        <option value="5+ years">Senior (5+ years)</option>
                        <option value="7+ years">Staff / Principal (7+ years)</option>
                        <option value="10+ years">Director / Architect (10+ years)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1.5">Employment Agreement</label>
                      <select
                        value={newReqEmpType}
                        onChange={(e) => setNewReqEmpType(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#0e162d] border border-white/[0.1] text-white focus:outline-none"
                      >
                        <option value="Full-time">Full-time Employee (W2)</option>
                        <option value="Contract">Contract / Consultant (C2C)</option>
                        <option value="Part-time">Part-time Specialist</option>
                      </select>
                    </div>
                  </div>

                  {/* Forward Action to Tab 2 */}
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!newReqTitle.trim()) {
                          setScopeTouched(true);
                          showToast("Please provide a role title first.", "warning");
                          return;
                        }
                        setNewReqActiveTab("skills");
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/[0.12] hover:border-cyan-400/40 transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <span>Continue to Skills & Screening</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: SKILLS & SCREENING */}
              {newReqActiveTab === "skills" && (
                <div className="space-y-5 animate-fade-in">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-slate-300 font-semibold">
                        Core Required Skills <span className="text-cyan-400">*</span>
                      </label>
                      <span className="text-[10px] text-slate-400">Weighted at 35% of Orbital Match Score</span>
                    </div>

                    {/* Skill Tags */}
                    <div className="min-h-[46px] p-2 rounded-xl bg-white/[0.04] border border-white/[0.1] flex flex-wrap items-center gap-1.5">
                      {newReqRequiredSkills.map((sk) => (
                        <span
                          key={sk}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-400/30"
                        >
                          <span>{sk}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveRequiredSkill(sk)}
                            className="hover:text-white cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      <input
                        type="text"
                        value={newReqSkillInput}
                        onChange={(e) => setNewReqSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddRequiredSkill();
                          }
                        }}
                        placeholder="Type skill & press Enter..."
                        className="flex-1 min-w-[140px] bg-transparent text-white text-xs px-2 py-1 focus:outline-none"
                      />
                    </div>

                    {/* Quick Skill Recommendations */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] text-slate-400">Quick Add:</span>
                      {[
                        "PyTorch",
                        "Python",
                        "TypeScript",
                        "Vector DBs",
                        "LangGraph",
                        "Kubernetes",
                        "Docker",
                        "FastAPI",
                        "CUDA",
                        "System Architecture",
                      ].map((sk) => (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => handleAddRequiredSkill(sk)}
                          className="px-2 py-0.5 rounded text-[10.5px] bg-white/[0.04] hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-200 border border-white/[0.06] hover:border-cyan-400/30 transition cursor-pointer"
                        >
                          + {sk}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* AI Match Screening Quality Gate */}
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-cyan-400" />
                        <div>
                          <p className="text-xs font-semibold text-white">AI Screening Quality Gate</p>
                          <p className="text-[11px] text-slate-400">
                            Automated threshold for fast-track interview radar notifications.
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/35">
                        {newReqScreeningThreshold}% Benchmark
                      </span>
                    </div>

                    <input
                      type="range"
                      min="70"
                      max="95"
                      step="1"
                      value={newReqScreeningThreshold}
                      onChange={(e) => setNewReqScreeningThreshold(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />

                    <div className="flex justify-between text-[10px] font-mono text-slate-500">
                      <span>70% (Broad Ingest)</span>
                      <span>85% (Recommended High Quality)</span>
                      <span>95% (Top 1% Elite Only)</span>
                    </div>
                  </div>

                  {/* Standard Scoring Weight Formula */}
                  <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-400/20 space-y-2">
                    <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" /> Orbital Requisition Weight Formula:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-[11px] text-slate-300">
                      <div className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-center">
                        <span className="block text-cyan-400 font-bold">35%</span>
                        <span className="text-[10px] text-slate-400">Skills Match</span>
                      </div>
                      <div className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-center">
                        <span className="block text-indigo-400 font-bold">25%</span>
                        <span className="text-[10px] text-slate-400">Experience</span>
                      </div>
                      <div className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-center">
                        <span className="block text-emerald-400 font-bold">20%</span>
                        <span className="text-[10px] text-slate-400">Projects</span>
                      </div>
                      <div className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-center">
                        <span className="block text-amber-400 font-bold">10%</span>
                        <span className="text-[10px] text-slate-400">Education</span>
                      </div>
                      <div className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-center">
                        <span className="block text-violet-400 font-bold">10%</span>
                        <span className="text-[10px] text-slate-400">Certifications</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions to Navigate */}
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setNewReqActiveTab("scope")}
                      className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>←</span>
                      <span>Back: Scope & Overview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (newReqRequiredSkills.length === 0) {
                          showToast("Please add at least one required skill.", "warning");
                          return;
                        }
                        setNewReqActiveTab("spec");
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/[0.12] hover:border-cyan-400/40 transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <span>Continue to AI Requisition Spec</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: AI REQUISITION SPEC */}
              {newReqActiveTab === "spec" && (
                <div className="space-y-4 animate-fade-in">
                  {/* Style Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10.5px] font-mono text-slate-400">Quick Spec Presets:</span>
                    {[
                      { label: "🚀 High-Growth AI Startup", tone: "startup" },
                      { label: "🏢 Enterprise Systems", tone: "enterprise" },
                      { label: "🔬 Frontier AI Lab", tone: "research" },
                    ].map((preset) => (
                      <button
                        key={preset.tone}
                        type="button"
                        onClick={() => applySpecTonePreset(preset.tone)}
                        className="px-2.5 py-1 rounded-lg text-[10.5px] bg-white/[0.04] hover:bg-violet-500/20 text-slate-300 hover:text-violet-200 border border-white/[0.08] hover:border-violet-400/30 transition cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-gradient-to-r from-violet-500/15 via-indigo-500/15 to-cyan-500/10 border border-violet-400/30">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-violet-400 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-white">Synthesize Job Spec with Orbit AI</p>
                        <p className="text-[11px] text-slate-300">
                          Generates executive summary, responsibilities, 90-day goals, and culture pitch.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isGeneratingJD}
                      onClick={generateJobDescriptionAI}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-500 to-indigo-500 hover:brightness-110 shadow-md inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {isGeneratingJD ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Synthesizing...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Generate with AI</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-slate-300 font-semibold">
                        Requisition Description & Deliverables
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handleCopySpec}
                          className="inline-flex items-center gap-1 text-[10.5px] font-mono text-slate-400 hover:text-cyan-300 transition cursor-pointer"
                        >
                          {specCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-300 font-bold">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Spec</span>
                            </>
                          )}
                        </button>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {newReqDescription.split(/\s+/).filter(Boolean).length} words · Markdown
                        </span>
                      </div>
                    </div>
                    <textarea
                      rows={10}
                      value={newReqDescription}
                      onChange={(e) => setNewReqDescription(e.target.value)}
                      placeholder="Click 'Generate with AI' or choose a quick spec preset above to populate the requisition description..."
                      className="w-full rounded-2xl bg-white/[0.04] border border-white/[0.1] p-4 text-xs font-mono leading-relaxed text-slate-200 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition resize-y"
                    />
                  </div>

                  {/* Actions to Navigate */}
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setNewReqActiveTab("skills")}
                      className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>←</span>
                      <span>Back: Skills & Screening</span>
                    </button>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Ready to launch below
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Sticky Footer */}
            <div className="px-6 py-4 border-t border-white/[0.08] bg-white/[0.02] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 text-xs text-slate-400 font-mono">
                <span className={`w-2 h-2 rounded-full ${newReqTitle.trim() ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
                <span>
                  Requisition Status:{" "}
                  <strong className={newReqTitle.trim() ? "text-emerald-300" : "text-amber-300"}>
                    {newReqTitle.trim() ? `${newReqTitle} (${newReqWorkMode})` : "Enter Role Title"}
                  </strong>
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCloseLaunchModal()}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isPublishingReq}
                  onClick={(e) => submitNewOpportunity(e, "draft")}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] transition cursor-pointer disabled:opacity-50"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={isPublishingReq}
                  onClick={(e) => submitNewOpportunity(e, "published")}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 hover:brightness-110 shadow-[0_0_20px_rgba(34,211,238,0.35)] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isPublishingReq ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4" />
                      <span>Launch Requisition</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* AI INTERVIEW BRIEF MODAL */}
      {/* ======================================================== */}
      {selectedBrief && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
          <div
            onClick={() => setSelectedBriefCandId(null)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in"
          />
          <div className="relative w-full max-w-lg rounded-2xl bg-[#0A1024] border border-emerald-400/25 shadow-2xl overflow-hidden animate-scale-in z-10">
            <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-white">AI Interview Brief — {selectedBrief.name}</h3>
              <button
                type="button"
                onClick={() => setSelectedBriefCandId(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs text-slate-300">
              <p className="text-emerald-300 font-mono">Recommended Focus Areas ({selectedBrief.role}):</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Probe latency vs. accuracy trade-offs in production LLM agent tool-calling loops.</li>
                <li>
                  Deep-dive into fault tolerance and observability across {selectedBrief.skills.slice(0, 3).join(", ")}.
                </li>
                <li>Assess architectural trade-offs from their highest-scale production launch.</li>
              </ul>
              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedBriefCandId(null)}
                  className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-semibold cursor-pointer"
                >
                  Ready for Round
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* COMMAND PALETTE (⌘K) */}
      {/* ======================================================== */}
      {showCmdPalette && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center pt-[13vh] px-4">
          <div
            onClick={() => setShowCmdPalette(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in"
          />
          <div className="relative w-full max-w-lg rounded-2xl bg-[#090F22]/95 backdrop-blur-2xl border border-cyan-400/25 shadow-2xl overflow-hidden animate-scale-in z-10">
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08]">
              <Search className="w-4 h-4 text-cyan-400" />
              <input
                autoFocus
                type="text"
                value={cmdSearch}
                onChange={(e) => {
                  setCmdSearch(e.target.value);
                  setCmdSelectedIdx(0);
                }}
                placeholder="Jump to any view, candidate, or action..."
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-white/[0.07] text-slate-400">ESC</kbd>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
              {filteredCommands.length > 0 ? (
                filteredCommands.map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setShowCmdPalette(false);
                      item.fn();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      i === cmdSelectedIdx ? "bg-cyan-500/20 text-white" : "text-slate-300 hover:bg-white/[0.05]"
                    }`}
                  >
                    <span className="truncate">{item.title}</span>
                    <span className="text-[10px] font-mono text-slate-500 ml-2">{item.group}</span>
                  </button>
                ))
              ) : (
                <p className="py-6 text-center text-xs text-slate-500">No matching commands.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TOAST NOTIFICATION CONTAINER */}
      {/* ======================================================== */}
      <div className="fixed bottom-5 right-5 z-[95] flex flex-col gap-2 pointer-events-none max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl bg-[#0A1126]/95 backdrop-blur-xl text-white border ${
              t.type === "success" ? "border-emerald-400/35" : "border-cyan-400/30"
            } shadow-2xl text-xs font-medium animate-scale-in`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
