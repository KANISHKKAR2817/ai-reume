/**
 * Interconnected Semantic Intelligence Seed Data:
 * - candidateSkills
 * - jobCompetencies (weights total 100 per job)
 * - candidateProjects
 * - candidateEducation
 * - candidateCertifications
 * - matchAnalyses (explainable scores with breakdown and evidence)
 * - assessments, assessmentQuestions, assessmentResults
 * - interviewQuestions, interviewEvaluations
 * - recommendations (candidates & hirers)
 * - recruiterActivities
 * - hiringPipelines
 */

// 1. CANDIDATE SKILLS
export const SEED_CANDIDATE_SKILLS = [
  // Alex Rivera (usr_candidate_demo)
  {
    id: "csk-1",
    candidateId: "usr_candidate_demo",
    skillId: "skill-python",
    proficiency: "expert",
    proficiencyScore: 96,
    yearsOfExperience: 6,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Built high-throughput microservices in FastAPI", "Authored NeuralSearch Vector Indexer project"],
    source: "project"
  },
  {
    id: "csk-2",
    candidateId: "usr_candidate_demo",
    skillId: "skill-pytorch",
    proficiency: "advanced",
    proficiencyScore: 92,
    yearsOfExperience: 4,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Trained dense vector embeddings and cross-encoders"],
    source: "work_experience"
  },
  {
    id: "csk-3",
    candidateId: "usr_candidate_demo",
    skillId: "skill-react",
    proficiency: "expert",
    proficiencyScore: 98,
    yearsOfExperience: 6,
    lastUsed: "2026",
    verificationStatus: "assessment_verified",
    evidence: ["Scored 98/100 on Advanced React System Architecture Assessment"],
    source: "assessment"
  },
  {
    id: "csk-4",
    candidateId: "usr_candidate_demo",
    skillId: "skill-typescript",
    proficiency: "expert",
    proficiencyScore: 95,
    yearsOfExperience: 5,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Maintained 150k LOC TypeScript codebase with strict typing"],
    source: "work_experience"
  },
  {
    id: "csk-5",
    candidateId: "usr_candidate_demo",
    skillId: "skill-gemini-api",
    proficiency: "expert",
    proficiencyScore: 96,
    yearsOfExperience: 3,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Integrated multi-agent function calling and multimodal generation"],
    source: "project"
  },
  {
    id: "csk-6",
    candidateId: "usr_candidate_demo",
    skillId: "skill-vector-dbs",
    proficiency: "advanced",
    proficiencyScore: 91,
    yearsOfExperience: 3,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Deployed Qdrant and pgvector indexing 2.5M vectors"],
    source: "work_experience"
  },

  // Marcus Chen (usr_candidate_marcus)
  {
    id: "csk-7",
    candidateId: "usr_candidate_marcus",
    skillId: "skill-react",
    proficiency: "expert",
    proficiencyScore: 97,
    yearsOfExperience: 8,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Led micro-frontend architecture at Apex Enterprise Cloud"],
    source: "work_experience"
  },
  {
    id: "csk-8",
    candidateId: "usr_candidate_marcus",
    skillId: "skill-graphql",
    proficiency: "expert",
    proficiencyScore: 96,
    yearsOfExperience: 6,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Architected Apollo Mesh Gateway handling 150k req/min"],
    source: "project"
  },
  {
    id: "csk-9",
    candidateId: "usr_candidate_marcus",
    skillId: "skill-kubernetes",
    proficiency: "advanced",
    proficiencyScore: 90,
    yearsOfExperience: 5,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Managed multi-region K8s deployment pipelines with Helm and ArgoCD"],
    source: "work_experience"
  },

  // Elena Rostova (usr_candidate_elena)
  {
    id: "csk-10",
    candidateId: "usr_candidate_elena",
    skillId: "skill-figma",
    proficiency: "expert",
    proficiencyScore: 98,
    yearsOfExperience: 5,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Designed Orbit Glassmorphism Kit with 200+ Figma components and token exports"],
    source: "project"
  },
  {
    id: "csk-11",
    candidateId: "usr_candidate_elena",
    skillId: "skill-design-systems",
    proficiency: "expert",
    proficiencyScore: 96,
    yearsOfExperience: 5,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Authored enterprise design token specification linking Figma to Tailwind variables"],
    source: "work_experience"
  },
  {
    id: "csk-12",
    candidateId: "usr_candidate_elena",
    skillId: "skill-glassmorphism",
    proficiency: "expert",
    proficiencyScore: 99,
    yearsOfExperience: 4,
    lastUsed: "2026",
    verificationStatus: "verified",
    evidence: ["Pioneered 3D translucent depth interfaces for Cosmic Studio Labs"],
    source: "project"
  }
];

// 2. JOB COMPETENCIES (Weights total 100 per job!)
export const SEED_JOB_COMPETENCIES = [
  // Job 1: Senior AI / ML Engineer (comp-1) - Total Weight = 100
  {
    id: "jcomp-1",
    jobId: "job-1",
    competency: "Vector Search & Retrieval-Augmented Generation",
    category: "technical",
    importance: "critical",
    weight: 35,
    requiredLevel: "expert",
    requiredYears: 4,
    relatedSkills: ["skill-vector-dbs", "skill-rag", "skill-python"],
    description: "Architecting high-throughput semantic vector search pipelines and dense chunking strategies.",
    evaluationCriteria: "Demonstrated ability to tune HNSW index parameters, handle hybrid dense/sparse search, and eliminate retrieval latency."
  },
  {
    id: "jcomp-2",
    jobId: "job-1",
    competency: "Deep Learning with PyTorch",
    category: "technical",
    importance: "high",
    weight: 25,
    requiredLevel: "advanced",
    requiredYears: 4,
    relatedSkills: ["skill-pytorch", "skill-deep-learning"],
    description: "Training, evaluating, and fine-tuning neural network models.",
    evaluationCriteria: "Hands-on experience with autograd, custom Loss functions, tensor optimization, and mixed precision."
  },
  {
    id: "jcomp-3",
    jobId: "job-1",
    competency: "Microservices & Container Deployment",
    category: "architecture",
    importance: "high",
    weight: 20,
    requiredLevel: "advanced",
    requiredYears: 3,
    relatedSkills: ["skill-docker", "skill-fastapi", "skill-kubernetes"],
    description: "Packaging low-latency Python inference services in Docker and orchestrating on Kubernetes.",
    evaluationCriteria: "Zero-downtime rolling updates, memory footprint optimization, and health checks."
  },
  {
    id: "jcomp-4",
    jobId: "job-1",
    competency: "Technical Communication & Explainable AI",
    category: "collaboration",
    importance: "medium",
    weight: 20,
    requiredLevel: "advanced",
    requiredYears: 3,
    relatedSkills: ["skill-collaboration", "skill-prompt-engineering"],
    description: "Communicating model trade-offs and building transparent scoring explanations for end users.",
    evaluationCriteria: "Clear articulation of score derivation and limitation boundaries without jargon."
  },

  // Job 2: Staff Distributed Backend Systems Engineer (comp-1) - Total Weight = 100
  {
    id: "jcomp-5",
    jobId: "job-2",
    competency: "Distributed Concurrency & Consensus in Go",
    category: "technical",
    importance: "critical",
    weight: 35,
    requiredLevel: "expert",
    requiredYears: 5,
    relatedSkills: ["skill-go", "skill-microservices"],
    description: "Writing high-concurrency Go services utilizing goroutines, channels, and Raft consensus.",
    evaluationCriteria: "Race condition elimination, memory allocator tuning, and distributed consensus handling."
  },
  {
    id: "jcomp-6",
    jobId: "job-2",
    competency: "Relational Database Scaling & PostgreSQL",
    category: "architecture",
    importance: "high",
    weight: 25,
    requiredLevel: "expert",
    requiredYears: 5,
    relatedSkills: ["skill-postgresql", "skill-sql"],
    description: "High-scale PostgreSQL schema partitioning, logical replication, and lock contention debugging.",
    evaluationCriteria: "Proven query plan tuning with EXPLAIN ANALYZE and zero-downtime migration scripts."
  },
  {
    id: "jcomp-7",
    jobId: "job-2",
    competency: "gRPC & Protocol Buffers",
    category: "architecture",
    importance: "high",
    weight: 20,
    requiredLevel: "advanced",
    requiredYears: 4,
    relatedSkills: ["skill-grpc", "skill-microservices"],
    description: "Designing efficient binary inter-service RPC schemas with deadline propagation.",
    evaluationCriteria: "Mastery of streaming RPCs, proto3 syntax, and backward-compatible schema evolution."
  },
  {
    id: "jcomp-8",
    jobId: "job-2",
    competency: "Fault Tolerance & System Resilience",
    category: "delivery",
    importance: "medium",
    weight: 20,
    requiredLevel: "advanced",
    requiredYears: 4,
    relatedSkills: ["skill-system-design", "skill-kubernetes"],
    description: "Designing circuit breakers, retry managers, and automated failover topologies.",
    evaluationCriteria: "Documented experience keeping systems available during major cloud zone outages."
  },

  // Job 6: Lead Full-Stack Architect (comp-3) - Total Weight = 100
  {
    id: "jcomp-9",
    jobId: "job-6",
    competency: "Full-Stack React & Node Architecture",
    category: "technical",
    importance: "critical",
    weight: 35,
    requiredLevel: "expert",
    requiredYears: 6,
    relatedSkills: ["skill-react", "skill-typescript", "skill-nodejs"],
    description: "Architecting large-scale React micro-frontends and scalable Node.js services.",
    evaluationCriteria: "Code modularity, strict TypeScript standards, state decoupling, and bundle optimization."
  },
  {
    id: "jcomp-10",
    jobId: "job-6",
    competency: "Federated GraphQL API Gateways",
    category: "architecture",
    importance: "high",
    weight: 25,
    requiredLevel: "expert",
    requiredYears: 4,
    relatedSkills: ["skill-graphql"],
    description: "Designing federated schema topologies, DataLoader caching, and N+1 prevention.",
    evaluationCriteria: "Sub-millisecond query parsing and robust schema governance across multi-team graphs."
  },
  {
    id: "jcomp-11",
    jobId: "job-6",
    competency: "Kubernetes & Cloud Infrastructure",
    category: "architecture",
    importance: "high",
    weight: 20,
    requiredLevel: "advanced",
    requiredYears: 4,
    relatedSkills: ["skill-kubernetes", "skill-docker", "skill-aws"],
    description: "Deploying and maintaining multi-region containerized services on cloud infrastructure.",
    evaluationCriteria: "Automated scaling policies, secure secret injection, and zero-downtime rolling deploys."
  },
  {
    id: "jcomp-12",
    jobId: "job-6",
    competency: "Technical Leadership & Squad Mentorship",
    category: "collaboration",
    importance: "medium",
    weight: 20,
    requiredLevel: "expert",
    requiredYears: 4,
    relatedSkills: ["skill-tech-leadership", "skill-collaboration"],
    description: "Mentoring engineers, authoring RFC design proposals, and setting engineering bar.",
    evaluationCriteria: "History of elevating junior developers and driving cross-team alignment."
  }
];

// 3. CANDIDATE PROJECTS
export const SEED_CANDIDATE_PROJECTS = [
  {
    id: "proj-1",
    candidateId: "usr_candidate_demo",
    projectTitle: "NeuralSearch Vector Indexer",
    category: "AI & Distributed Systems",
    problemStatement: "Traditional keyword search failed on semantic intent and multi-paragraph technical queries.",
    solution: "Built a hybrid retrieval index combining BM25 sparse scoring with dense vector embeddings stored in Qdrant.",
    technicalArchitecture: "Python FastAPI server with asynchronous pipeline workers and Redis query cache.",
    technologies: ["Python", "FastAPI", "Qdrant", "PyTorch", "Docker"],
    individualContributions: "Implemented hybrid reciprocal rank fusion algorithm and automated benchmarking harness.",
    complexity: "High – Real-time vector re-ranking over 2.5M records with sub-40ms response times.",
    measurableOutcomes: "Improved search relevance (NDCG@10) by 32% and cut query latency by 45%.",
    githubUrl: "https://github.com/alexrivera-ai/neuralsearch",
    demoUrl: "https://neuralsearch-demo.alexrivera.dev",
    skillsDemonstrated: ["skill-python", "skill-vector-dbs", "skill-fastapi", "skill-pytorch"],
    verificationStatus: "verified"
  },
  {
    id: "proj-2",
    candidateId: "usr_candidate_marcus",
    projectTitle: "Apollo Mesh Gateway",
    category: "Distributed Architecture",
    problemStatement: "Frontend teams experienced massive bottlenecks waiting for centralized monolithic API deployments.",
    solution: "Designed a federated GraphQL gateway that composed 8 independent domain subgraphs seamlessly.",
    technicalArchitecture: "Node.js and TypeScript gateway with Redis response caching and DataLoader N+1 batching.",
    technologies: ["TypeScript", "GraphQL", "Node.js", "Redis", "Docker"],
    individualContributions: "Sole architect of the federation layer and automated schema validation CI checks.",
    complexity: "High – Handled 150,000 requests/minute with 99.99% uptime across multi-region clusters.",
    measurableOutcomes: "Decreased frontend feature delivery cycle from 3 weeks to 4 days.",
    githubUrl: "https://github.com/marcuschen-dev/apollo-mesh",
    demoUrl: "https://mesh.marcuschen.tech",
    skillsDemonstrated: ["skill-graphql", "skill-typescript", "skill-nodejs", "skill-redis"],
    verificationStatus: "verified"
  },
  {
    id: "proj-3",
    candidateId: "usr_candidate_elena",
    projectTitle: "Orbit 3D Glassmorphism Design System",
    category: "Design Systems & UI/UX",
    problemStatement: "AI applications felt flat, clinical, and difficult to comprehend for non-technical users.",
    solution: "Crafted a luxury 3D cosmic glassmorphism interface system with depth-cues and luminous feedback states.",
    technicalArchitecture: "Figma design tokens mapped through Style Dictionary directly to TailwindCSS utility classes.",
    technologies: ["Figma", "TailwindCSS", "CSS3 / Modern CSS", "React"],
    individualContributions: "Designed all 200+ components, accessibility contrast ratios, and dark/light mode parity tokens.",
    complexity: "Medium-High – Ensuring translucent backdrop-filter blur renders at 60fps on mobile devices.",
    measurableOutcomes: "Adopted by 3 enterprise AI platforms; lifted user task completion efficiency by 24%.",
    githubUrl: "https://github.com/elenarostova-ui/orbit-kit",
    demoUrl: "https://orbit-ui.elenarostova.design",
    skillsDemonstrated: ["skill-figma", "skill-design-systems", "skill-glassmorphism", "skill-tailwindcss"],
    verificationStatus: "verified"
  }
];

// 4. CANDIDATE EDUCATION
export const SEED_CANDIDATE_EDUCATION = [
  {
    id: "edu-1",
    candidateId: "usr_candidate_demo",
    degree: "B.S. in Computer Science",
    fieldOfStudy: "Artificial Intelligence & Distributed Systems",
    institution: "University of California, Berkeley",
    location: "Berkeley, CA",
    startYear: 2016,
    endYear: 2020,
    gpa: "3.85 / 4.0",
    honors: "Summa Cum Laude, Dean's Honors List (All Semesters)",
    relevantCoursework: ["CS162 Operating Systems", "CS189 Machine Learning", "CS168 Computer Networks", "CS170 Algorithms"],
    verificationStatus: "verified"
  },
  {
    id: "edu-2",
    candidateId: "usr_candidate_marcus",
    degree: "M.S. in Software Engineering",
    fieldOfStudy: "Cloud & Distributed Systems",
    institution: "Columbia University",
    location: "New York, NY",
    startYear: 2018,
    endYear: 2020,
    gpa: "3.90 / 4.0",
    honors: "Graduate Research Scholar",
    relevantCoursework: ["Distributed Computing", "Advanced Database Systems", "Software Architecture"],
    verificationStatus: "verified"
  },
  {
    id: "edu-3",
    candidateId: "usr_candidate_elena",
    degree: "B.F.A. in Interaction Design",
    fieldOfStudy: "Human-Computer Interaction & Spatial Systems",
    institution: "Rhode Island School of Design (RISD)",
    location: "Providence, RI",
    startYear: 2017,
    endYear: 2021,
    gpa: "3.90 / 4.0",
    honors: "Presidential Honors",
    relevantCoursework: ["Spatial Typography", "Design Systems Architecture", "Cognitive Ergonomics", "3D Modeling"],
    verificationStatus: "verified"
  }
];

// 5. CANDIDATE CERTIFICATIONS
export const SEED_CANDIDATE_CERTIFICATIONS = [
  {
    id: "cert-1",
    candidateId: "usr_candidate_demo",
    name: "Google Cloud Professional Cloud Architect",
    issuingOrganization: "Google Cloud",
    issueDate: "2023-04-15",
    expirationDate: "2026-04-15",
    credentialId: "GCP-PCA-983192",
    credentialUrl: "https://google.accredible.com/GCP-PCA-983192",
    verificationStatus: "verified",
    relevantSkills: ["skill-gcp", "skill-kubernetes", "skill-docker"]
  },
  {
    id: "cert-2",
    candidateId: "usr_candidate_demo",
    name: "DeepLearning.AI LangChain & Generative Agents Specialist",
    issuingOrganization: "DeepLearning.AI",
    issueDate: "2024-02-10",
    expirationDate: null,
    credentialId: "DLAI-LC-440219",
    credentialUrl: "https://coursera.org/verify/DLAI-LC-440219",
    verificationStatus: "verified",
    relevantSkills: ["skill-langchain", "skill-rag", "skill-python"]
  },
  {
    id: "cert-3",
    candidateId: "usr_candidate_marcus",
    name: "AWS Certified Solutions Architect – Professional",
    issuingOrganization: "Amazon Web Services",
    issueDate: "2022-09-20",
    expirationDate: "2025-09-20",
    credentialId: "AWS-PSA-771924",
    credentialUrl: "https://aws.amazon.com/verification/AWS-PSA-771924",
    verificationStatus: "verified",
    relevantSkills: ["skill-aws", "skill-kubernetes"]
  },
  {
    id: "cert-4",
    candidateId: "usr_candidate_elena",
    name: "Nielsen Norman Group UX Master Certified",
    issuingOrganization: "Nielsen Norman Group",
    issueDate: "2023-06-18",
    expirationDate: null,
    credentialId: "NNG-UXM-102938",
    credentialUrl: "https://nngroup.com/certificates/102938",
    verificationStatus: "verified",
    relevantSkills: ["skill-figma", "skill-design-systems"]
  }
];

// 6. EXPLAINABLE MATCH ANALYSES
export const SEED_MATCH_ANALYSES = [
  {
    id: "match-1",
    candidateId: "usr_candidate_demo",
    jobId: "job-1",
    applicationId: "app-1",
    overallScore: 97,
    scoreBreakdown: {
      skillsMatch: 98,
      experienceMatch: 95,
      educationMatch: 96,
      projectRelevance: 98,
      roleAlignment: 96
    },
    matchedSkills: ["Python", "PyTorch", "LangChain", "Vector DBs", "Docker", "FastAPI"],
    transferableSkills: ["Gemini API", "Distributed Caching"],
    missingSkills: ["OpenTelemetry"],
    strengths: [
      "Extensive production experience deploying Qdrant and FastAPI vector pipelines.",
      "High-impact open-source contributor with NeuralSearch Vector Indexer project.",
      "Google Cloud Professional Architect certified backed by UC Berkeley CS degree."
    ],
    improvementAreas: [
      "No direct OpenTelemetry distributed tracing listed on primary resume."
    ],
    explanation: "Candidate matches 100% of required technical competencies and 75% of preferred competencies. Past projects directly reflect the job's vector indexing responsibilities.",
    confidence: 0.98,
    modelVersion: "talentorbit-semantic-match-v3",
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: "match-2",
    candidateId: "usr_candidate_marcus",
    jobId: "job-2",
    applicationId: "app-2",
    overallScore: 93,
    scoreBreakdown: {
      skillsMatch: 94,
      experienceMatch: 92,
      educationMatch: 95,
      projectRelevance: 93,
      roleAlignment: 92
    },
    matchedSkills: ["React", "TypeScript", "Node.js", "GraphQL", "Kubernetes", "TailwindCSS"],
    transferableSkills: ["PostgreSQL", "Kafka"],
    missingSkills: ["Redis"],
    strengths: [
      "Proven track record scaling federated GraphQL gateways at Apex Enterprise Cloud.",
      "AWS Certified Solutions Architect with deep Kubernetes orchestration experience."
    ],
    improvementAreas: [
      "Less emphasis on in-memory Redis clustering on primary resume."
    ],
    explanation: "Excellent alignment with Lead Full-Stack Architect requirements. 8 years of distributed frontend and gateway experience.",
    confidence: 0.94,
    modelVersion: "talentorbit-semantic-match-v3",
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: "match-3",
    candidateId: "usr_candidate_elena",
    jobId: "job-3",
    applicationId: "app-3",
    overallScore: 89,
    scoreBreakdown: {
      skillsMatch: 92,
      experienceMatch: 86,
      educationMatch: 90,
      projectRelevance: 90,
      roleAlignment: 88
    },
    matchedSkills: ["Figma", "UI/UX", "3D Glassmorphism", "Design Systems", "Prototyping"],
    transferableSkills: ["TailwindCSS"],
    missingSkills: ["Design Tokens automation pipeline"],
    strengths: [
      "Pioneering luxury glassmorphic design aesthetic tailored for spatial and AI interfaces.",
      "NN/g UX Master certified backed by elite RISD design degree."
    ],
    improvementAreas: [
      "Job asks for 5+ years; candidate has exactly 5 years experience."
    ],
    explanation: "Exceptional visual craft match. Highly recommended for creative review.",
    confidence: 0.91,
    modelVersion: "talentorbit-semantic-match-v3",
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
  }
];

// 7. ASSESSMENTS & QUESTIONS
export const SEED_ASSESSMENTS = [
  {
    id: "asm-1",
    title: "Advanced AI Vector Search & RAG Architecture",
    category: "Technical AI/ML",
    difficulty: "Advanced",
    durationMinutes: 45,
    passingScore: 80,
    description: "Evaluates dense embedding generation, HNSW index optimization, hybrid search fusion, and context budgeting."
  },
  {
    id: "asm-2",
    title: "Distributed Systems & Concurrency (Go & C++)",
    category: "Distributed Architecture",
    difficulty: "Expert",
    durationMinutes: 60,
    passingScore: 85,
    description: "Evaluates race condition resolution, Raft consensus mechanics, memory synchronization, and lock-free data structures."
  },
  {
    id: "asm-3",
    title: "Enterprise Design Systems & Accessibility (Figma to Code)",
    category: "UI/UX Engineering",
    difficulty: "Intermediate",
    durationMinutes: 40,
    passingScore: 75,
    description: "Evaluates token hierarchies, WCAG AA color contrast rules, component variant states, and responsive design systems."
  }
];

export const SEED_ASSESSMENT_QUESTIONS = [
  {
    id: "asm-q-1",
    assessmentId: "asm-1",
    question: "When constructing a hybrid search pipeline combining BM25 and dense vector embeddings, what is the mathematical rationale for using Reciprocal Rank Fusion (RRF) over raw score summation?",
    difficulty: "advanced",
    expectedConcepts: ["Score normalization across disparate distributions", "RRF constant k smoothing", "Outlier suppression"],
    evaluationCriteria: "Explains that dense cosine scores (-1 to 1) and sparse BM25 scores (0 to unbounded) operate on incompatible scales.",
    durationMinutes: 10
  },
  {
    id: "asm-q-2",
    assessmentId: "asm-1",
    question: "In an HNSW (Hierarchical Navigable Small World) vector index, how do the parameters M (max edges per node) and efConstruction affect index build time and query recall?",
    difficulty: "advanced",
    expectedConcepts: ["Graph connectivity", "Greedy search recall", "Memory consumption versus search accuracy trade-off"],
    evaluationCriteria: "Accurately details that higher M and efConstruction increase recall but exponentially increase build time and memory usage.",
    durationMinutes: 10
  },
  {
    id: "asm-q-3",
    assessmentId: "asm-2",
    question: "Explain how Go's sync.Mutex differs from sync.RWMutex, and describe a high-concurrency scenario where using sync.RWMutex could actually hurt performance due to write starvation or cache invalidation.",
    difficulty: "expert",
    expectedConcepts: ["Multiple reader locks vs exclusive writer locks", "Reader contention on shared atomic counter", "CPU cache coherency"],
    evaluationCriteria: "Identifies that high reader concurrency with frequent cache-line ping-pong can degrade RWMutex performance below Mutex.",
    durationMinutes: 15
  }
];

export const SEED_ASSESSMENT_RESULTS = [
  {
    id: "asm-res-1",
    candidateId: "usr_candidate_demo",
    assessmentId: "asm-1",
    score: 96,
    passed: true,
    answers: [
      { questionId: "asm-q-1", answer: "RRF converts unbounded BM25 scores and normalized vector cosine scores to rank positions: 1 / (k + rank), eliminating scale mismatch without fragile empirical weights.", score: 98 },
      { questionId: "asm-q-2", answer: "M determines graph degree per node; higher values increase memory and search precision. efConstruction controls candidate beam size during construction.", score: 94 }
    ],
    feedback: "Exceptional mastery of modern vector indexing mechanics and mathematical score calibration.",
    completedAt: new Date(Date.now() - 5 * 86400000).toISOString()
  }
];

// 8. INTERVIEW QUESTIONS & EVALUATIONS
export const SEED_INTERVIEW_QUESTIONS = [
  {
    id: "iq-1",
    jobId: "job-1",
    competency: "Vector Search & Retrieval-Augmented Generation",
    category: "Technical Deep-Dive",
    difficulty: "Advanced",
    question: "Walk us through how you would architect an enterprise RAG system that indexes 10 million legal documents while guaranteeing that private tenant data never leaks across search responses.",
    expectedConcepts: ["Tenant metadata payload filtering in Qdrant/Pinecone", "Chunk-level cryptographic HMAC or tenant IDs", "Embedding isolation"],
    evaluationCriteria: "Candidate must emphasize multi-tenant namespace isolation before vector cosine computation, not post-query filtering.",
    durationMinutes: 20
  },
  {
    id: "iq-2",
    jobId: "job-2",
    competency: "Distributed Concurrency & Consensus in Go",
    category: "System Architecture",
    difficulty: "Expert",
    question: "How do you detect and recover from network partition split-brain scenarios in a custom Raft consensus implementation in Go?",
    expectedConcepts: ["Quorum majority voting", "Term incrementation", "Log replication commit rollback"],
    evaluationCriteria: "Candidate demonstrates clear understanding that partition with minority cannot elect a leader or commit entries.",
    durationMinutes: 25
  }
];

export const SEED_INTERVIEW_EVALUATIONS = [
  {
    id: "inteval-1",
    interviewId: "int-1",
    candidateId: "usr_candidate_marcus",
    jobId: "job-2",
    reviewerId: "usr_hirer_demo",
    evaluatedCompetencies: [
      { competency: "Micro-Frontend System Architecture", score: 5, evidence: "Described federated module loading and decoupled deployment pipelines effortlessly." },
      { competency: "GraphQL Gateway Performance", score: 5, evidence: "Explained DataLoader batching and schema AST validation caching." },
      { competency: "Leadership & Communication", score: 4, evidence: "Articulate and structured answers following STAR principles." }
    ],
    scores: { technical: 95, communication: 90, leadership: 90, overall: 94 },
    strengths: ["Exceptional clarity on distributed system trade-offs", "Strong production leadership background"],
    improvementAreas: ["Could deepen familiarity with low-level kernel eBPF tracing"],
    overallRecommendation: "Strong Hire",
    humanReviewStatus: "Approved by VP of Technical Talent",
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

// 9. RECOMMENDATIONS (Candidates & Hirers)
export const SEED_RECOMMENDATIONS = [
  // Candidate Recommendations
  {
    id: "rec-1",
    userId: "usr_candidate_demo",
    targetType: "candidate",
    type: "job_match",
    title: "High 96% Match: Senior AI / ML Engineer at Nexus Intelligence Labs",
    reason: "Your expertise in Python, PyTorch, LangChain, and Qdrant aligns with 100% of required competencies.",
    actionLink: "find-jobs",
    isRead: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "rec-2",
    userId: "usr_candidate_demo",
    targetType: "candidate",
    type: "skill_improvement",
    title: "Add OpenTelemetry to increase match rate to 99%",
    reason: "OpenTelemetry is listed as a preferred skill across 4 high-compensation AI Engineering roles.",
    actionLink: "my-skills",
    isRead: false,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  // Hirer Recommendations
  {
    id: "rec-3",
    userId: "usr_hirer_demo",
    targetType: "hirer",
    type: "candidate_discovery",
    title: "Top Candidate: Alex Rivera matches 97% of Job ID: job-1",
    reason: "Alex possesses verified PyTorch and Vector DB skills, backed by UC Berkeley degree and open-source contributions.",
    actionLink: "applications",
    isRead: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "rec-4",
    userId: "usr_hirer_demo",
    targetType: "hirer",
    type: "pipeline_insight",
    title: "Requisition job-1 bottleneck detected at Technical Screen stage",
    reason: "Candidates spend an average of 4.2 days in Technical Screen. Consider automated assessment asm-1 to accelerate triage.",
    actionLink: "hiring-pipeline",
    isRead: false,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

// 10. RECRUITER ACTIVITIES
export const SEED_RECRUITER_ACTIVITIES = [
  {
    id: "act-1",
    hirerId: "usr_hirer_demo",
    hirerName: "Sarah Jenkins",
    action: "CANDIDATE_SHORTLISTED",
    targetCandidateId: "usr_candidate_demo",
    targetCandidateName: "Alex Rivera",
    targetJobId: "job-1",
    targetJobTitle: "Senior AI / ML Engineer",
    details: "Shortlisted Alex Rivera after reviewing 97% AI match score and open-source NeuralSearch indexer.",
    timestamp: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    id: "act-2",
    hirerId: "usr_hirer_demo",
    hirerName: "Sarah Jenkins",
    action: "INTERVIEW_SCHEDULED",
    targetCandidateId: "usr_candidate_marcus",
    targetCandidateName: "Marcus Chen",
    targetJobId: "job-2",
    targetJobTitle: "Lead Full-Stack Architect",
    details: "Scheduled Technical System Architecture interview with Marcus Chen.",
    timestamp: new Date(Date.now() - 2 * 86400000).toISOString()
  }
];

// 11. HIRING PIPELINES
export const SEED_HIRING_PIPELINES = [
  {
    id: "pipe-1",
    jobId: "job-1",
    companyId: "comp-1",
    jobTitle: "Senior AI / ML Engineer",
    stages: [
      { name: "Sourced", count: 42, activeCandidates: [] },
      { name: "Applied", count: 26, activeCandidates: [] },
      { name: "Under Review", count: 8, activeCandidates: [] },
      { name: "Shortlisted", count: 3, activeCandidates: ["usr_candidate_demo"] },
      { name: "Assessment", count: 2, activeCandidates: [] },
      { name: "Interview", count: 1, activeCandidates: [] },
      { name: "Offer", count: 0, activeCandidates: [] },
      { name: "Hired", count: 0, activeCandidates: [] }
    ],
    updatedAt: new Date().toISOString()
  },
  {
    id: "pipe-2",
    jobId: "job-2",
    companyId: "comp-1",
    jobTitle: "Staff Distributed Backend Systems Engineer",
    stages: [
      { name: "Sourced", count: 28, activeCandidates: [] },
      { name: "Applied", count: 16, activeCandidates: [] },
      { name: "Under Review", count: 5, activeCandidates: [] },
      { name: "Shortlisted", count: 2, activeCandidates: [] },
      { name: "Assessment", count: 1, activeCandidates: [] },
      { name: "Interview", count: 1, activeCandidates: ["usr_candidate_marcus"] },
      { name: "Offer", count: 0, activeCandidates: [] },
      { name: "Hired", count: 0, activeCandidates: [] }
    ],
    updatedAt: new Date().toISOString()
  }
];
