/**
 * skillGapAnalyzer.js
 * AI Career Navigation & Dynamic Skill Gap Identifier.
 * Uses taxonomy/alias resolution + directed skill relations without confusing related skills for exact matches.
 */

import { db } from "../../services/db.js";
import { retrievalEngine } from "../../src/ai/RetrievalEngine.js";
import { aiOrchestrator } from "../../src/ai/AIOrchestrator.js";

const DOMAIN_TAXONOMY = {
  ai: ["Python", "PyTorch", "LangChain", "Vector DBs", "FastAPI", "Docker", "LLMOps", "Model Evaluation"],
  llm: ["Python", "PyTorch", "LangChain", "Vector DBs", "FastAPI", "Docker", "LLMOps", "Model Evaluation"],
  "full-stack": ["React", "TypeScript", "Node.js", "Next.js", "Tailwind CSS", "PostgreSQL", "GraphQL", "REST APIs"],
  frontend: ["React", "TypeScript", "Tailwind CSS", "Next.js", "State Management", "Jest", "Web Performance"],
  backend: ["Python", "Node.js", "PostgreSQL", "Docker", "Redis", "Microservices", "REST APIs", "FastAPI"],
  devops: ["Kubernetes", "Docker", "Terraform", "CI/CD", "Linux", "Prometheus", "Cloud Architecture", "AWS"],
  sre: ["Kubernetes", "Docker", "Terraform", "Prometheus", "Linux", "Go", "Incident Response", "Distributed Systems"],
  data: ["Apache Spark", "Kafka", "SQL", "Python", "Data Engineering", "Snowflake", "ETL Pipelines"],
  design: ["Figma", "UI/UX", "Design Systems", "Prototyping", "User Research"],
  spatial: ["Figma", "UI/UX", "Design Systems", "Prototyping", "User Research"],
  robotics: ["C++", "ROS2", "Linux", "Embedded Systems", "Sensor Fusion", "Real-Time Systems"],
  embedded: ["C++", "ROS2", "Linux", "Embedded Systems", "Sensor Fusion", "Real-Time Systems"],
  security: ["Penetration Testing", "Application Security", "Linux", "Python", "Network Security", "Cryptography"],
  cyber: ["Penetration Testing", "Application Security", "Linux", "Python", "Network Security", "Cryptography"],
  qa: ["Playwright", "Cypress", "Jest", "TypeScript", "CI/CD"],
  mobile: ["React Native", "TypeScript", "Mobile Architecture", "REST APIs", "State Management"],
  product: ["Product Strategy", "Agile", "Roadmapping", "User Research", "Data Analytics", "API Products"],
};

/**
 * Deterministically calculate candidate skill gap against target role using taxonomy & evidence.
 */
export function calculateDeterministicSkillGap(
  currentSkills = [],
  targetRole = "Staff AI / LLM Systems Engineer",
  candidateProfile = {}
) {
  const targetLower = (targetRole || "").trim().toLowerCase();

  // 1. Resolve required skills from live jobs or domain taxonomy
  const jobs = db.getJobs ? db.getJobs() : [];
  const matchedJob = jobs.find((j) => {
    const jTitle = (j.title || "").toLowerCase();
    return jTitle === targetLower || jTitle.includes(targetLower) || targetLower.includes(jTitle);
  });

  let requiredSkills = matchedJob?.requiredSkills ? [...matchedJob.requiredSkills] : null;
  if (!requiredSkills || requiredSkills.length === 0) {
    for (const [key, skills] of Object.entries(DOMAIN_TAXONOMY)) {
      if (targetLower.includes(key)) {
        requiredSkills = [...skills];
        break;
      }
    }
  }
  if (!requiredSkills || requiredSkills.length === 0) {
    requiredSkills = ["System Architecture", "REST APIs", "Automated Testing", "Git", "CI/CD", "SQL"];
  }

  // Gather evidence text from projects & resume if available
  const projects = candidateProfile?.projects || [];
  const resumeText = candidateProfile?.resumeText || "";
  const evidenceCorpus = `${projects.map((p) => `${p.title || ""} ${p.description || ""} ${(p.techStack || []).join(" ")}`).join("\n")}\n${resumeText}`.trim();

  // 2. Classify into existing, adjacent/related, and missing via RetrievalEngine
  const existingSkills = [];
  const partiallyMatchingSkills = [];
  const missingSkills = [];

  for (const req of requiredSkills) {
    const match = retrievalEngine.matchSkillWithTaxonomy(req, currentSkills, evidenceCorpus);
    if (match.matchType === "exact" || match.matchType === "evidence_text") {
      existingSkills.push(req);
    } else if (match.matchType === "related") {
      partiallyMatchingSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  }

  // 3. Weighted Readiness Score (exact=1.0, related=0.45)
  const totalReq = Math.max(1, requiredSkills.length);
  const weightedHits = existingSkills.length * 1.0 + partiallyMatchingSkills.length * 0.45;
  const readinessScore = currentSkills.length === 0
    ? 15
    : Math.min(97, Math.max(18, Math.round(15 + (weightedHits / totalReq) * 78 + Math.min(6, projects.length * 2))));

  const poolToLearn = [...missingSkills, ...partiallyMatchingSkills];
  const existingAnchor = existingSkills.slice(0, 2).join(" & ") || currentSkills.slice(0, 2).join(" & ") || "core software fundamentals";

  const prioritySkillsToLearn = (poolToLearn.length > 0
    ? poolToLearn.slice(0, 3)
    : ["Production Observability & Tracing", "Load & Fault-Injection Testing"]
  ).map((sk, idx) => ({
    skill: sk,
    urgency: idx === 0 && missingSkills.includes(sk) ? "Critical" : idx === 1 ? "High" : "Medium",
    estimatedTimeToMastery: idx === 0 ? "2-4 weeks" : "2-3 weeks",
    whyItMatters: `You already cover ${existingAnchor}, whereas ${targetRole} roles expect verifiable execution with ${sk}.`,
    recommendedAction: `Implement a scoped deliverable combining ${existingSkills[0] || "your existing stack"} with ${sk}, complete integration tests, and document trade-offs.`,
    expectedOutcome: `Demonstrated ${sk} artifact ready to reference in projects, resume bullets, and technical interviews.`,
  }));

  const targetSkillsForProjects = poolToLearn.length > 0 ? poolToLearn.slice(0, 3) : requiredSkills.slice(0, 3);
  const anchorSkill = existingSkills[0] || currentSkills[0] || "TypeScript";
  const suggestedProjects = [
    {
      title: `${targetRole.replace(/\b(senior|staff|lead|principal)\b/gi, "").trim() || "Target Role"} Bridge: ${anchorSkill} + ${targetSkillsForProjects[0]}`,
      description: `Build an end-to-end production module connecting your confirmed strength (${anchorSkill}) to missing requirement(s) (${targetSkillsForProjects.join(", ")}), backed by automated verification tests and benchmark latency/throughput logs.`,
      skillsCovered: Array.from(new Set([anchorSkill, ...targetSkillsForProjects])).slice(0, 4),
    },
    {
      title: `Reliability & Evaluation Testbed for ${targetSkillsForProjects[1] || targetSkillsForProjects[0]}`,
      description: `Add observability, input schema validation, and failure recovery scenarios around ${targetSkillsForProjects[1] || targetSkillsForProjects[0]} so you can cite concrete engineering evidence during interviews.`,
      skillsCovered: Array.from(new Set([...targetSkillsForProjects, "Automated Testing"])).slice(0, 4),
    },
  ];

  return {
    targetRole,
    readinessScore,
    existingSkills,
    missingSkills,
    partiallyMatchingSkills,
    prioritySkillsToLearn,
    suggestedProjects,
  };
}

/**
 * Main async entry point routing through Central AIOrchestrator.
 */
export async function analyzeSkillGap({
  currentSkills = [],
  targetRole = "Staff AI / LLM Systems Engineer",
  candidateUser = null,
  candidateProfile = {},
  skipCache = false,
}) {
  return await aiOrchestrator.analyzeSkillGap({
    currentSkills,
    targetRole,
    candidateUser,
    candidateProfile,
    options: { skipCache },
  });
}

export default { analyzeSkillGap, calculateDeterministicSkillGap };
