# TalentOrbit — AI-Powered Two-Sided Recruitment Ecosystem

> **Your Talent. Your Universe. Your Opportunity.**  
> A venture-grade, dual-portal AI recruitment platform featuring an interactive **Candidate Universe** and an orbital **Hirer Command Suite** powered by neural candidate matching, deep semantic ATS resume auditing, and 6-axis vector telemetry.

---

## 🌌 Overview

**TalentOrbit** bridges top-tier technical candidates and forward-thinking engineering organizations through an intelligent, bidirectional talent ecosystem. Unlike legacy applicant tracking systems (ATS), TalentOrbit provides real-time semantic analysis, explainable evaluation metrics, interactive spatial visualizations, and generative AI copilot assistance.

### Key Highlights
- **Dual Portal Experience**: Dedicated, isolated workspaces for **Candidates** and **Hirers/Recruiters**.
- **Spatial Orbital Command Radar**: Real-time canvas radar with orbital physics simulating candidate gravity, candidate screening distance, and interactive dossier inspection.
- **6-Axis Vector Telemetry**: Head-to-head candidate capability comparison with overlaid hexagonal SVG radar charts, rubric calibration matrices, and panel debrief notes.
- **AI Resume Deep Audit (v2)**: Transparent 20/20/20/15/15/10 ATS scoring formula, real-time keyword density, and Google XYZ framework (*Accomplished [X] as measured by [Y], by doing [Z]*) bullet point rewrites with 1-click clipboard copy and draft injection.
- **5-Factor Orbital Job Matching**: Demographic-neutral matching weighted across Required Skills (35%), Experience (25%), Projects (20%), Education (10%), and Certifications (10%).
- **Central AI Orchestration Engine**: Resilient LLM pipeline with multi-model fallback, prompt injection sanitation, strict Zod schema validation, circuit breakers, and an instant deterministic heuristic fallback engine.

---

## 🏛️ System Architecture

```
                                    ┌────────────────────────────────────────────────────────┐
                                    │               TalentOrbit Web Client                   │
                                    │            (React 18 + Vite 5 + Tailwind)              │
                                    └───────────────────────────┬────────────────────────────┘
                                                                │ HTTP / REST / JWT
                                                                ▼
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                              Express API Gateway (Node.js)                                         │
│                                                                                                                    │
│   ┌─────────────────────┐   ┌──────────────────────┐   ┌──────────────────────┐   ┌────────────────────────────┐   │
│   │   Auth & RBAC       │   │  Candidate Routes    │   │     Hirer Routes     │   │      AI Chat & Copilot     │   │
│   │ (JWT / Google Auth) │   │ (Audit / Match / JD) │   │(Requisitions/Pipeline)│  │   (Contextual Assistant)   │   │
│   └──────────┬──────────┘   └──────────┬───────────┘   └──────────┬───────────┘   └─────────────┬──────────────┘   │
└──────────────┼─────────────────────────┼──────────────────────────┼─────────────────────────────┼──────────────────┘
               │                         │                          │                             │
               ▼                         ▼                          ▼                             ▼
┌──────────────────────────────┐ ┌──────────────────────────────────────────────┐ ┌──────────────────────────────────┐
│      Persistent Database     │ │              Central AI Orchestrator         │ │     LLM Inference Providers      │
│     (db.json / Atomic DB)    │ │                                              │ │                                  │
│  - 27 Semantic Collections   │ │  - Security Sanitization (Injection Guard)   │ │  - Google Gemini 3.5 Flash Lite  │
│  - 40+ Technical Candidates  │ │  - Multi-Model Fallback Cascade              │ │  - Google Gemini 1.5 Flash       │
│  - 20+ Active Requisitions   │ │  - Strict Zod Schema Verification            │ │  - Circuit Breaker Protection    │
│  - 100+ Skill Taxonomy Graph │ │  - Deterministic Heuristic Engine Fallback   │ │  - Token & Budget Management     │
└──────────────────────────────┘ └──────────────────────────────────────────────┘ └──────────────────────────────────┘
```

---

## 🚀 Key Modules & Capabilities

### 1. Candidate Universe Portal
- **Career Universe Dashboard**: Real-time high-level telemetry, active application counters, saved roles, ATS health scores, and quick action launches.
- **AI Resume Deep Audit (v2)**:
  - **Standardized ATS Rubric (20/20/20/15/15/10)**: Completeness (20%), Keywords (20%), Skills (20%), Experience Relevance (15%), Impact (15%), Readability (10%).
  - **Quantified Bullet Optimizations**: Action-driven rewrites based on Google's XYZ framework with 1-click in-place draft replacement or clipboard copy.
  - **Dynamic Multi-Format Ingest**: Supports PDF, DOCX, and TXT resume files or raw plain text with live word counter.
- **AI Resume Enhancer**: Interactive refinement studio for punchier action verbs, metric amplification, and bullet punchiness scoring.
- **Resume Builder & A4 Studio**: Live printable A4 sheet preview with real-time typography scaling, section rearrangement, and export-ready formatting.
- **Orbital Job Matching**: Two-sided semantic compatibility scoring with breakdown radar and gap explanations.
- **Skill Gap Analyzer**: Interactive radar benchmark against industry target roles with personalized learning recommendations.
- **Interview Preparation Simulator**: AI mock interviewer evaluating behavioral and technical responses via the STAR methodology.
- **Orbit AI Copilot**: Contextual career assistant equipped with prompt engineering presets.

### 2. Hirer Orbital Command Suite
- **Spatial Orbital Command Radar**:
  - Interactive HTML5 Canvas radar with multi-orbit physics simulation (Shortlisted, Review, Inbound).
  - Real-time filtering by discipline, minimum match threshold, and search queries.
  - Interactive candidate nodes with hover inspection, quick status updates, and slide-out dossier drawers.
- **Requisitions Deck**:
  - Pre-populated portfolio of 12+ frontier AI, spatial, and distributed systems roles.
  - Comprehensive filtering by department, priority (Critical, High, Medium), salary, and search keywords.
  - Slide-out Requisition Dossier with candidate match telemetry, role compensation, and hiring lead information.
- **Create Opportunity Studio**:
  - Streamlined 3-step wizard: **Scope & Overview**, **Skills & Screening**, and **AI Requisition Spec**.
  - Quick Spec Archetype Presets (**Startup**, **Enterprise**, **Frontier Lab**) generating complete job descriptions in one click.
  - Automated threshold configuration and copy-to-clipboard functionality.
- **Orbital Resume Screening**:
  - Batch resume ingest simulation with automated ATS gating against user-configured threshold benchmarks.
- **Candidate Compare (6-Axis Vector Telemetry)**:
  - Head-to-head candidate capability comparison.
  - Overlaid 6-axis hexagonal SVG radar chart (AI Depth, Systems, Coding, Comms, Culture, Velocity).
  - Per-axis score differential badges (`+6 Maya`, `+2 Alex`) with dual horizontal progress bars.
  - Finalist profile highlight cards and rubric calibration breakdown table.
  - Orbit AI comparative synthesis and interactive hiring panel deliberation notes ledger.
- **Trajectory Board (Kanban)**: Drag-and-drop workflow across recruitment stages (*Applied*, *Screening*, *Interview Loop*, *Offer*, *Hired*).
- **Interview Intelligence**: Multi-criteria evaluation scorecards and STAR method rubrics.
- **Enterprise Analytics & Settings**: Hiring velocity telemetry, funnel conversion rates, team permissions, and audit logs.

---

## 🎨 Design System & Theme Engine

Built on a minimalist luxury glassmorphism philosophy:

| Design Token | Value | Applied To |
|---|---|---|
| **Obsidian Core** | `#070B18` / `#0B1124` | Primary dark surface & spatial canvas |
| **Glass Panel** | `rgba(11, 17, 36, 0.90)` | Bento grid tiles, modal surfaces, cards |
| **Glass Border** | `rgba(255, 255, 255, 0.08)` | Subtle high-craft borders and dividers |
| **Electric Cyan** | `#22D3EE` / `#38BDF8` | Primary telemetry, Candidate A radar, ATS scores |
| **Royal Violet** | `#818CF8` / `#A78BFA` | Hirer actions, Candidate B radar, AI copilot |
| **Emerald Signal** | `#10B981` / `#34D399` | Match pass indicators, strengths, verification badges |
| **Amber Caution** | `#F59E0B` / `#FBBF24` | Skill gaps, areas to strengthen, pending reviews |

---

## ⚡ Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (tested on Node v20 and v24)
- **npm**: v9.0.0 or higher

### 2. Installation
Clone the repository and install dependencies for the root, backend, and frontend:
```bash
# Clone repository
git clone https://github.com/your-org/talentorbit.git
cd talentorbit

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install

# Return to root
cd ..
```

### 3. Environment Configuration
Create or configure `.env` in the `backend/` directory (or use the root `.env`):
```env
# Application Port
PORT=5001

# JWT Secret Key
JWT_SECRET=talentorbit_super_secret_jwt_key_2026_luxury_auth_experience

# Google Gemini API Key (Optional — Heuristic engine activates automatically if omitted)
GEMINI_API_KEY=your_gemini_api_key_here

# Google OAuth Credentials (Optional)
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
```

### 4. Running the Platform
Start both the backend API and frontend Vite server concurrently with one command:
```bash
npm run dev
```

- **Frontend Client**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5001](http://localhost:5001)

Or run individual services:
```bash
# Backend only
npm run dev:backend

# Frontend only
npm run dev:frontend

# Production build
npm run build
```

---

## 🔑 Demo Access Credentials

The authentication portal includes instant 1-click credential autofill buttons:

| Portal | Email | Password | Access Level |
|---|---|---|---|
| **Candidate Universe** | `candidate@resumeiq.ai` *(or `candidate@talentorbit.ai`)* | `ResumeIQ@2026` | Full candidate tooling, resume audits, job matching |
| **Hirer Command Suite** | `recruiter@resumeiq.ai` *(or `recruiter@talentorbit.ai`)* | `ResumeIQ@2026` | Orbital radar, requisitions deck, candidate compare, pipeline |

---

## 🧪 Automated Test Suites

The platform includes exhaustive automated test suites verifying database schema integrity, skill taxonomy relationships, and AI orchestration pipelines:

```bash
# Run Semantic Database Integrity Suite (30 Tests)
node backend/tests/semanticDatabase.test.js

# Run Central AI Orchestration & Rubric Suite (38 Tests)
node backend/tests/aiOrchestrator.test.js

# Run AI Quality, Anti-Hallucination & Security Benchmark Suite (37 Checks)
node backend/tests/aiQualityBenchmark.js

# Run All Test Suites
node backend/tests/semanticDatabase.test.js && node backend/tests/aiOrchestrator.test.js && node backend/tests/aiQualityBenchmark.js
```

### Architecture & AI Engineering Documentation
- [AI_QUALITY_AUDIT.md](AI_QUALITY_AUDIT.md) — Audit of prompt quality, scoring accuracy, context retrieval, and hallucination risks
- [AI_ARCHITECTURE.md](AI_ARCHITECTURE.md) — 9-stage reasoning pipeline, tenant isolation, and module specifications
- [PROMPT_ENGINEERING_GUIDE.md](PROMPT_ENGINEERING_GUIDE.md) — Versioned task prompts (v3.0.0) & prompt injection defenses
- [AI_EVALUATION_FRAMEWORK.md](AI_EVALUATION_FRAMEWORK.md) — 10-criteria deterministic quality gate & feedback loop
- [AI_BENCHMARK_REPORT.md](AI_BENCHMARK_REPORT.md) — Synthetic benchmark methodology, measured scores, and limitations

### Test Coverage Highlights
- **Schema & Collections**: Verifies all 27 database collections, candidate models, job foreign keys, and enterprise company profiles.
- **Skill Taxonomy**: Validates 100+ normalized skills, synonym resolution, and graph similarity weights.
- **Deterministic Rubrics**: Ensures exact mathematical consistency for 20/20/20/15/15/10 ATS scoring and 35/25/20/10/10 job match formulas.
- **Fault-Tolerant Circuit Breakers**: Tests graceful degradation to heuristic scoring during upstream API outages.

---

## 📂 Repository Directory Layout

```
.
├── backend/
│   ├── ai/
│   │   └── resume/
│   │       └── resumeAnalyzer.js       # ATS resume parsing & prompt logic
│   ├── config/
│   │   └── jwt.js                      # JWT signer, verifier & token config
│   ├── data/
│   │   └── db.json                     # Semantic database store (27 collections)
│   ├── middleware/
│   │   └── authMiddleware.js           # RBAC & authentication guards
│   ├── routes/
│   │   ├── authRoutes.js               # Auth, Google OAuth & password recovery
│   │   ├── candidateRoutes.js          # Candidate dashboard, applications & audits
│   │   └── hirerRoutes.js              # Hirer requisitions, candidates & compare
│   ├── services/
│   │   └── db.js                       # Atomic file-backed semantic database engine
│   ├── src/
│   │   └── ai/
│   │       └── AIOrchestrator.js       # Central AI engine with fallback & circuit breakers
│   ├── tests/
│   │   ├── aiOrchestrator.test.js      # 38-test AI orchestration suite
│   │   └── semanticDatabase.test.js    # 30-test database integrity suite
│   ├── server.js                       # Express application server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/                   # Authentication & onboarding views
│   │   │   ├── candidate/              # Candidate Universe views
│   │   │   │   ├── CandidateOverview.jsx
│   │   │   │   ├── ResumeAnalyzer.jsx  # AI Resume Deep Audit (v2)
│   │   │   │   ├── ResumeEnhancer.jsx  # Interactive bullet refiner
│   │   │   │   ├── ResumeBuilder.jsx   # Printable A4 studio & builder
│   │   │   │   ├── AIJobMatching.jsx   # 5-factor orbital matcher
│   │   │   │   ├── SkillGapAnalyzer.jsx# Radar skill gap visualizer
│   │   │   │   ├── InterviewPreparation.jsx
│   │   │   │   └── SavedJobs.jsx
│   │   │   ├── common/                 # Shared widgets & Orbit AI chat
│   │   │   ├── dashboard/              # Top-level portal containers
│   │   │   ├── hirer/                  # Hirer Orbital Command Suite
│   │   │   │   ├── HirerOverview.jsx   # Orbital Radar, Deck & Compare Suite
│   │   │   │   ├── CreateJob.jsx       # 3-step opportunity creator
│   │   │   │   ├── CandidateComparison.jsx
│   │   │   │   ├── RecruitmentPipeline.jsx # Trajectory board Kanban
│   │   │   │   ├── InterviewIntelligence.jsx
│   │   │   │   └── HiringAnalytics.jsx
│   │   │   └── navigation/             # Universal Header and Sidebar
│   │   ├── context/                    # Auth and Theme context providers
│   │   ├── styles/                     # Glassmorphic animations & auth styling
│   │   ├── App.jsx                     # Core application router
│   │   ├── main.jsx                    # Application entrypoint
│   │   └── index.css                   # Global styles & Tailwind directives
│   ├── vite.config.js                  # Vite configuration
│   └── package.json
├── start-dev.js                        # Multi-server concurrent orchestrator
├── package.json                        # Root package manifest
└── README.md                           # Master platform documentation
```

---

## 🔒 Security & Data Integrity
1. **Password Hashing**: Passwords are cryptographically hashed using `bcryptjs` (10 rounds). Plaintext credentials are never stored.
2. **Stateless JWT Sessions**: Cryptographically signed JSON Web Tokens (`HS256`, 7-day TTL).
3. **Role Isolation**: Strict role-based middleware (`requireRole('candidate')` and `requireRole('hirer')`) protects cross-portal endpoints.
4. **Brute Force Defense**: Account lockout policies triggered after 5 consecutive failed attempts with IP rate limiting.
5. **Prompt Injection Protection**: Inbound text inputs are scrubbed of LLM boundary delimiters and control tokens prior to model submission.
6. **Non-Demographic Scoring**: Candidate matching algorithms operate strictly on competencies, skills, progression, and measurable impact, filtering demographic parameters from matching vectors.

---

## 📄 License
This project is licensed under the [MIT License](LICENSE). Built by **TalentOrbit Engineering**.
