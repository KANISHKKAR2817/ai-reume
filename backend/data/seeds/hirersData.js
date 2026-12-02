import bcrypt from "bcryptjs";

export const DEFAULT_PASSWORD_HASH = bcrypt.hashSync("ResumeIQ@2026", 10);

/**
 * 8 Realistic Hirer / Recruiter Accounts across different companies.
 */
export const SEED_HIRERS = [
  {
    id: "usr_hirer_demo",
    role: "hirer",
    fullName: "Sarah Jenkins",
    email: "recruiter@resumeiq.ai",
    passwordHash: DEFAULT_PASSWORD_HASH,
    companyId: "comp-1",
    companyName: "Nexus Intelligence Labs",
    jobTitle: "VP of Technical Talent",
    hiringDepartment: "Global Talent Acquisition",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=faces",
    isEmailVerified: true,
    isDemo: true,
    status: "active",
    permissions: ["manage_jobs", "review_candidates", "schedule_interviews", "make_offers", "admin_governance"],
    recruitmentStatistics: {
      requisitionsManaged: 12,
      activeJobs: 4,
      totalCandidatesScreened: 384,
      interviewsCompleted: 62,
      offersExtended: 18,
      avgTimeToHireDays: 22,
      candidateSatisfactionScore: 94
    },
    profile: {
      companySize: "150-500 employees",
      industry: "Enterprise AI & Cloud Infrastructure",
      activeListings: 4,
      totalInterviews: 38,
      verifiedCompany: true
    },
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString()
  },
  {
    id: "usr_hirer_neuralflow",
    role: "hirer",
    fullName: "David Sterling",
    email: "david.sterling@neuralflow.tech",
    passwordHash: DEFAULT_PASSWORD_HASH,
    companyId: "comp-2",
    companyName: "NeuralFlow Technologies",
    jobTitle: "Head of AI Recruiting",
    hiringDepartment: "AI & Systems Engineering",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=faces",
    isEmailVerified: true,
    isDemo: true,
    status: "active",
    permissions: ["manage_jobs", "review_candidates", "schedule_interviews"],
    recruitmentStatistics: {
      requisitionsManaged: 8,
      activeJobs: 3,
      totalCandidatesScreened: 240,
      interviewsCompleted: 45,
      offersExtended: 11,
      avgTimeToHireDays: 19,
      candidateSatisfactionScore: 92
    },
    profile: {
      companySize: "50-150 employees",
      industry: "AI Infrastructure & Agent Systems",
      activeListings: 3,
      totalInterviews: 45,
      verifiedCompany: true
    },
    createdAt: new Date(Date.now() - 50 * 86400000).toISOString()
  },
  {
    id: "usr_hirer_aether",
    role: "hirer",
    fullName: "Priya Sharma",
    email: "priya.sharma@aethercloud.io",
    passwordHash: DEFAULT_PASSWORD_HASH,
    companyId: "comp-3",
    companyName: "Aether AI Cloud",
    jobTitle: "Principal Technical Recruiter",
    hiringDepartment: "Distributed Platform Engineering",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=faces",
    isEmailVerified: true,
    isDemo: true,
    status: "active",
    permissions: ["manage_jobs", "review_candidates", "schedule_interviews", "make_offers"],
    recruitmentStatistics: {
      requisitionsManaged: 14,
      activeJobs: 5,
      totalCandidatesScreened: 410,
      interviewsCompleted: 78,
      offersExtended: 24,
      avgTimeToHireDays: 24,
      candidateSatisfactionScore: 96
    },
    profile: {
      companySize: "500-1000 employees",
      industry: "Distributed Cloud & Developer Platforms",
      activeListings: 5,
      totalInterviews: 78,
      verifiedCompany: true
    },
    createdAt: new Date(Date.now() - 45 * 86400000).toISOString()
  },
  {
    id: "usr_hirer_hyperscale",
    role: "hirer",
    fullName: "Carlos Mendoza",
    email: "carlos.mendoza@hyperscalerobotics.com",
    passwordHash: DEFAULT_PASSWORD_HASH,
    companyId: "comp-4",
    companyName: "HyperScale Robotics",
    jobTitle: "Director of Technical Talent",
    hiringDepartment: "Robotics & Spatial Computing",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&crop=faces",
    isEmailVerified: true,
    isDemo: true,
    status: "active",
    permissions: ["manage_jobs", "review_candidates", "schedule_interviews", "make_offers"],
    recruitmentStatistics: {
      requisitionsManaged: 10,
      activeJobs: 3,
      totalCandidatesScreened: 290,
      interviewsCompleted: 51,
      offersExtended: 14,
      avgTimeToHireDays: 26,
      candidateSatisfactionScore: 91
    },
    profile: {
      companySize: "200-500 employees",
      industry: "Autonomous Robotics & Spatial AI",
      activeListings: 3,
      totalInterviews: 51,
      verifiedCompany: true
    },
    createdAt: new Date(Date.now() - 40 * 86400000).toISOString()
  },
  {
    id: "usr_hirer_quantumcyber",
    role: "hirer",
    fullName: "Hannah Vance",
    email: "hannah.vance@quantumcyber.sec",
    passwordHash: DEFAULT_PASSWORD_HASH,
    companyId: "comp-5",
    companyName: "QuantumCyber Systems",
    jobTitle: "Senior Talent Partner",
    hiringDepartment: "Security & Cryptography",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=faces",
    isEmailVerified: true,
    isDemo: true,
    status: "active",
    permissions: ["manage_jobs", "review_candidates", "schedule_interviews"],
    recruitmentStatistics: {
      requisitionsManaged: 7,
      activeJobs: 2,
      totalCandidatesScreened: 180,
      interviewsCompleted: 34,
      offersExtended: 9,
      avgTimeToHireDays: 28,
      candidateSatisfactionScore: 89
    },
    profile: {
      companySize: "100-250 employees",
      industry: "Cybersecurity & Post-Quantum Cryptography",
      activeListings: 2,
      totalInterviews: 34,
      verifiedCompany: true
    },
    createdAt: new Date(Date.now() - 35 * 86400000).toISOString()
  },
  {
    id: "usr_hirer_horizon",
    role: "hirer",
    fullName: "Alexander Wright",
    email: "alexander.wright@horizonfintech.io",
    passwordHash: DEFAULT_PASSWORD_HASH,
    companyId: "comp-6",
    companyName: "Horizon Fintech Labs",
    jobTitle: "Head of Quantitative Recruiting",
    hiringDepartment: "Trading Systems & C++ Core",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=faces",
    isEmailVerified: true,
    isDemo: true,
    status: "active",
    permissions: ["manage_jobs", "review_candidates", "schedule_interviews", "make_offers"],
    recruitmentStatistics: {
      requisitionsManaged: 9,
      activeJobs: 3,
      totalCandidatesScreened: 310,
      interviewsCompleted: 58,
      offersExtended: 16,
      avgTimeToHireDays: 18,
      candidateSatisfactionScore: 93
    },
    profile: {
      companySize: "50-200 employees",
      industry: "Algorithmic Trading & Financial Intelligence",
      activeListings: 3,
      totalInterviews: 58,
      verifiedCompany: true
    },
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString()
  },
  {
    id: "usr_hirer_biogenix",
    role: "hirer",
    fullName: "Rachel Gomez",
    email: "rachel.gomez@biogenixhealth.ai",
    passwordHash: DEFAULT_PASSWORD_HASH,
    companyId: "comp-7",
    companyName: "BioGenix Digital Health",
    jobTitle: "Life Sciences Talent Lead",
    hiringDepartment: "Genomic AI & Therapeutics",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces",
    isEmailVerified: true,
    isDemo: true,
    status: "active",
    permissions: ["manage_jobs", "review_candidates", "schedule_interviews"],
    recruitmentStatistics: {
      requisitionsManaged: 6,
      activeJobs: 2,
      totalCandidatesScreened: 165,
      interviewsCompleted: 29,
      offersExtended: 8,
      avgTimeToHireDays: 31,
      candidateSatisfactionScore: 95
    },
    profile: {
      companySize: "150-400 employees",
      industry: "Digital Health & Genomic AI",
      activeListings: 2,
      totalInterviews: 29,
      verifiedCompany: true
    },
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString()
  },
  {
    id: "usr_hirer_orbitux",
    role: "hirer",
    fullName: "Julian Thorne",
    email: "julian.thorne@orbitux.design",
    passwordHash: DEFAULT_PASSWORD_HASH,
    companyId: "comp-8",
    companyName: "OrbitUX Studio",
    jobTitle: "Design Partner & Talent Director",
    hiringDepartment: "Design Systems & Spatial UI",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=faces",
    isEmailVerified: true,
    isDemo: true,
    status: "active",
    permissions: ["manage_jobs", "review_candidates", "schedule_interviews", "make_offers"],
    recruitmentStatistics: {
      requisitionsManaged: 5,
      activeJobs: 2,
      totalCandidatesScreened: 195,
      interviewsCompleted: 36,
      offersExtended: 7,
      avgTimeToHireDays: 20,
      candidateSatisfactionScore: 97
    },
    profile: {
      companySize: "30-80 employees",
      industry: "Design Systems & Spatial UI/UX",
      activeListings: 2,
      totalInterviews: 36,
      verifiedCompany: true
    },
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString()
  }
];
