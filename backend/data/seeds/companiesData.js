/**
 * 8 Detailed Company Profiles with rich semantic metadata.
 */

export const SEED_COMPANIES = [
  {
    id: "comp-1",
    name: "Nexus Intelligence Labs",
    logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&h=100&fit=crop",
    website: "https://nexusintel.ai",
    industry: "Enterprise AI & Cloud Infrastructure",
    companySize: "150-500 employees",
    headquarters: "San Francisco, CA & Remote",
    location: "San Francisco, CA & Remote",
    description: "Nexus Intelligence Labs pioneers autonomous multi-agent recruitment networks and foundational workplace intelligence systems.",
    mission: "To eliminate hiring friction and bias by orchestrating explainable intelligence across the global workforce.",
    culture: "Autonomous ownership, intellectual transparency, 90th percentile compensation, and rapid experimentation.",
    benefits: [
      "Top-tier health, dental, and vision with 100% premium coverage",
      "Flexible hybrid & remote options with home office stipend ($2,000)",
      "Generous 401(k) matching up to 6% and equity packages",
      "$3,500 annual continuous learning and conference budget",
      "Unlimited paid time off with mandatory 3-week minimum"
    ],
    hiringDepartments: ["AI Infrastructure", "Platform Engineering", "Core Backend", "Product Design"],
    verified: true,
    verificationStatus: "Verified Enterprise",
    foundedYear: 2021
  },
  {
    id: "comp-2",
    name: "NeuralFlow Technologies",
    logo: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=100&h=100&fit=crop",
    website: "https://neuralflow.tech",
    industry: "AI Infrastructure & Agent Systems",
    companySize: "50-150 employees",
    headquarters: "San Francisco, CA",
    location: "San Francisco, CA (Hybrid)",
    description: "NeuralFlow builds low-latency model evaluation runtimes, vector database infrastructure, and agent orchestration frameworks.",
    mission: "Empowering developers to deploy reliable, hallucination-resistant LLM workflows at hyper-scale.",
    culture: "High engineering velocity, rigorous benchmarking, paper reading clubs, and extreme curiosity.",
    benefits: [
      "Comprehensive medical, dental, and vision plans",
      "Top-spec hardware allowance (M3 Max / Dual 4K displays)",
      "Wellness stipend and catered gourmet lunches daily",
      "Generous stock options with early exercise provisions"
    ],
    hiringDepartments: ["AI Research", "Distributed Systems", "Applied ML", "Developer Relations"],
    verified: true,
    verificationStatus: "Verified Enterprise",
    foundedYear: 2022
  },
  {
    id: "comp-3",
    name: "Aether AI Cloud",
    logo: "https://images.unsplash.com/photo-1542744094-3a31f272c490?w=100&h=100&fit=crop",
    website: "https://aethercloud.io",
    industry: "Distributed Cloud & Developer Platforms",
    companySize: "500-1000 employees",
    headquarters: "New York, NY",
    location: "New York, NY / Remote",
    description: "Aether AI Cloud provides serverless edge computing and GPU-accelerated micro-frontend hosting across 60 global data centers.",
    mission: "Unifying distributed compute, edge inference, and frontend performance into one developer-first cloud.",
    culture: "Remote-first asynchronous collaboration, documentation-driven design, and blameless post-mortems.",
    benefits: [
      "Global remote flexibility with location-independent tier-1 salaries",
      "Full family healthcare coverage and fertility support",
      "Annual company retreats in international locations",
      "Home workspace setup budget of $2,500"
    ],
    hiringDepartments: ["Frontend Infrastructure", "Cloud Reliability", "Product Management", "Security"],
    verified: true,
    verificationStatus: "Verified Enterprise",
    foundedYear: 2019
  },
  {
    id: "comp-4",
    name: "HyperScale Robotics",
    logo: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=100&h=100&fit=crop",
    website: "https://hyperscalerobotics.com",
    industry: "Autonomous Robotics & Spatial AI",
    companySize: "200-500 employees",
    headquarters: "Austin, TX",
    location: "Austin, TX (On-Site & Hybrid)",
    description: "HyperScale Robotics produces vision-language-action foundation models driving autonomous warehouse and fulfillment robots.",
    mission: "Accelerating physical automation through embodied multimodal AI and real-time spatial computing.",
    culture: "Hands-on prototyping, hardware-software co-design, safety-first mindset, and collaborative grit.",
    benefits: [
      "Premier healthcare coverage + on-site fitness and wellness center",
      "Relocation packages with transitional housing assistance",
      "Patent filing bonuses ($5,000 per granted patent)",
      "Continuous tuition assistance for graduate degrees"
    ],
    hiringDepartments: ["Robotics Software", "Computer Vision", "Embedded Systems", "Hardware Architecture"],
    verified: true,
    verificationStatus: "Verified Enterprise",
    foundedYear: 2020
  },
  {
    id: "comp-5",
    name: "QuantumCyber Systems",
    logo: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=100&h=100&fit=crop",
    website: "https://quantumcyber.sec",
    industry: "Cybersecurity & Post-Quantum Cryptography",
    companySize: "100-250 employees",
    headquarters: "Boston, MA",
    location: "Boston, MA & Remote",
    description: "QuantumCyber safeguards Fortune 500 infrastructure with quantum-resistant key exchange algorithms and zero-trust identity layers.",
    mission: "Defending critical global digital infrastructure against tomorrow's algorithmic and quantum threats.",
    culture: "High integrity, paranoid security posture, deep academic rigor, and public-benefit contributions.",
    benefits: [
      "Comprehensive medical/vision/dental + mental health therapy allowance",
      "Flexible schedule with 4-day workweek during summer months",
      "Full funding for OSCP, CISSP, and specialized security certifications",
      "Competitive 401(k) with immediate 100% vesting"
    ],
    hiringDepartments: ["Security Engineering", "Cryptography Research", "Red Team Operations", "Compliance"],
    verified: true,
    verificationStatus: "Verified Enterprise",
    foundedYear: 2021
  },
  {
    id: "comp-6",
    name: "Horizon Fintech Labs",
    logo: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=100&h=100&fit=crop",
    website: "https://horizonfintech.io",
    industry: "Algorithmic Trading & Financial Intelligence",
    companySize: "50-200 employees",
    headquarters: "Chicago, IL",
    location: "Chicago, IL",
    description: "Horizon Fintech constructs ultra-low latency execution engines, decentralized liquidity bridges, and risk analytics suites.",
    mission: "Democratizing institutional-grade liquidity and market intelligence with microsecond precision.",
    culture: "Meritocratic, data-driven, relentless optimization, and celebrate-the-numbers culture.",
    benefits: [
      "Top-of-market compensation packages with substantial performance bonuses",
      "100% employer-sponsored health, dental, and life insurance",
      "Daily breakfast, lunch, and dinner prepared by on-site chefs",
      "Executive health evaluations and annual wellness retreats"
    ],
    hiringDepartments: ["Quantitative Engineering", "Low-Latency C++", "Data Pipelines", "Product Strategy"],
    verified: true,
    verificationStatus: "Verified Enterprise",
    foundedYear: 2018
  },
  {
    id: "comp-7",
    name: "BioGenix Digital Health",
    logo: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=100&h=100&fit=crop",
    website: "https://biogenixhealth.ai",
    industry: "Digital Health & Genomic AI",
    companySize: "150-400 employees",
    headquarters: "Seattle, WA",
    location: "Seattle, WA & Remote",
    description: "BioGenix leverages generative AI to analyze genomic sequences, accelerate drug discovery, and optimize patient clinical pathways.",
    mission: "Harnessing multimodal biological data to cure rare diseases and personalize clinical therapeutics.",
    culture: "Empathy-driven, scientific excellence, patient-centric mission, and high ethical standards.",
    benefits: [
      "Comprehensive medical including gene therapy and clinical trial access",
      "Generous parental leave (20 weeks fully paid for all new parents)",
      "Student loan repayment assistance ($500/month)",
      "Annual continuing education and research sabbatical options"
    ],
    hiringDepartments: ["Computational Biology", "ML Healthcare", "Backend Engineering", "Regulatory Affairs"],
    verified: true,
    verificationStatus: "Verified Enterprise",
    foundedYear: 2020
  },
  {
    id: "comp-8",
    name: "OrbitUX Studio",
    logo: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=100&h=100&fit=crop",
    website: "https://orbitux.design",
    industry: "Design Systems & Spatial UI/UX",
    companySize: "30-80 employees",
    headquarters: "Los Angeles, CA",
    location: "Los Angeles, CA & Remote",
    description: "OrbitUX Studio designs award-winning luxury 3D interfaces, spatial computing applications, and AI design systems.",
    mission: "Transforming human-AI interaction into intuitive, aesthetically breathtaking spatial experiences.",
    culture: "Design craft obsession, pixel perfection, radical creativity, and playful experimentation.",
    benefits: [
      "Premium creative hardware setup (Pro Display XDR / Vision Pro)",
      "Co-working pass everywhere in the world + travel stipend",
      "Comprehensive health, vision, and mental health plans",
      "Creative exploration days every Friday"
    ],
    hiringDepartments: ["Design Systems", "Spatial Design", "Creative Technology", "User Research"],
    verified: true,
    verificationStatus: "Verified Enterprise",
    foundedYear: 2022
  }
];
