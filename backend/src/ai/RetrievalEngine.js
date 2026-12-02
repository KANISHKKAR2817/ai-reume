/**
 * RetrievalEngine.js
 * Semantic retrieval over RESUMEIQ's 27-collection database, skill taxonomy,
 * and candidate/hirer evidence records with strict authorization filtering.
 */

import { db } from "../../services/db.js";

// Curated high-precision domain relationship clusters (distinct from equivalence)
const DOMAIN_RELATIONSHIPS = {
  java: ["spring boot", "jvm", "maven", "gradle", "microservices", "backend engineering"],
  "spring boot": ["java", "rest apis", "microservices", "backend engineering"],
  python: ["machine learning", "deep learning", "fastapi", "django", "pytorch", "data science", "nlp"],
  "machine learning": ["python", "pytorch", "tensorflow", "scikit-learn", "model evaluation", "mlops"],
  react: ["frontend development", "typescript", "javascript", "next.js", "redux", "tailwind css"],
  sql: ["database management", "postgresql", "mysql", "data modeling", "query optimization"],
  postgresql: ["sql", "database management", "pgvector", "relational databases"],
  "rest apis": ["backend engineering", "node.js", "express", "fastapi", "http", "openapi"],
  docker: ["containerization", "kubernetes", "ci/cd", "devops"],
  kubernetes: ["docker", "helm", "container orchestration", "cloud infrastructure"],
};

export class RetrievalEngine {
  /**
   * Build escaped word-boundary regex for safe token matching without substring collisions
   * (prevents "go" from matching "google", "java" matching "javascript", "git" matching "digital").
   */
  buildBoundaryRegex(term = "") {
    const clean = String(term || "").trim().toLowerCase();
    if (!clean) return null;
    const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Use lookarounds so tokens like C++, C#, Node.js, CI/CD, React.js match accurately
    return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i");
  }

  hasTerm(text = "", term = "") {
    if (!text || !term) return false;
    const rx = this.buildBoundaryRegex(term);
    if (!rx) return false;
    return rx.test(text);
  }

  /**
   * Resolve a skill string against the DB skill taxonomy (canonical name & exact aliases only).
   */
  resolveCanonicalSkill(skillName = "") {
    const clean = String(skillName || "").trim();
    if (!clean) return null;

    const found = db.findSkillByName ? db.findSkillByName(clean) : null;
    if (found) {
      return {
        id: found.id,
        canonical: found.name,
        category: found.category,
        aliases: found.aliases || [],
        relatedSkills: found.relatedSkills || [],
        transferableSkills: found.transferableSkills || [],
      };
    }

    // Handle dotted / alias variants (e.g. "NextJS" -> "Next.js", "NodeJS" -> "Node.js", "k8s" -> "Kubernetes")
    const normalized = clean.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ");
    const allSkills = db.getSkills ? db.getSkills() : [];
    const matched = allSkills.find((s) => {
      const sNorm = s.name.toLowerCase().replace(/\./g, "");
      if (sNorm === normalized) return true;
      return (s.aliases || []).some((a) => a.toLowerCase().replace(/\./g, "") === normalized);
    });

    if (matched) {
      return {
        id: matched.id,
        canonical: matched.name,
        category: matched.category,
        aliases: matched.aliases || [],
        relatedSkills: matched.relatedSkills || [],
        transferableSkills: matched.transferableSkills || [],
      };
    }

    return {
      id: null,
      canonical: clean,
      category: "Custom",
      aliases: [],
      relatedSkills: DOMAIN_RELATIONSHIPS[clean.toLowerCase()] || [],
      transferableSkills: [],
    };
  }

  /**
   * Compare a job requirement skill against a candidate's skills & evidence.
   * Explicitly distinguishes: exact match > alias match > related/adjacent skill > missing.
   * Never treats related technologies as equivalent skills!
   */
  matchSkillWithTaxonomy(requiredSkill, candidateSkillNames = [], evidenceText = "") {
    const reqMeta = this.resolveCanonicalSkill(requiredSkill);
    const reqLower = reqMeta.canonical.toLowerCase();
    const reqForms = Array.from(new Set([requiredSkill.toLowerCase(), reqLower, ...reqMeta.aliases.map((a) => a.toLowerCase())]));

    // 1. Check exact / canonical alias match in candidate skills list
    for (const cSkill of candidateSkillNames) {
      const cMeta = this.resolveCanonicalSkill(cSkill);
      const cLower = cMeta.canonical.toLowerCase();
      if (reqForms.includes(cLower) || reqForms.includes(cSkill.toLowerCase().trim())) {
        const demonstratedInText = evidenceText ? reqForms.some((f) => this.hasTerm(evidenceText, f)) : false;
        return {
          matchType: "exact",
          credit: 1.0,
          matchedVia: cSkill,
          canonicalSkill: reqMeta.canonical,
          demonstratedInText,
          confidence: demonstratedInText ? 0.96 : 0.84,
        };
      }
    }

    // 2. Check evidence text (projects / resume / work history) via word boundary
    if (evidenceText) {
      for (const form of reqForms) {
        if (this.hasTerm(evidenceText, form)) {
          return {
            matchType: "evidence_text",
            credit: 0.9,
            matchedVia: form,
            canonicalSkill: reqMeta.canonical,
            demonstratedInText: true,
            confidence: 0.85,
          };
        }
      }
    }

    // 3. Check related/transferable relationship via db.skillRelations + DOMAIN_RELATIONSHIPS
    let relatedHits = [];
    if (reqMeta.id && db.getRelatedSkills) {
      const rel = db.getRelatedSkills(reqMeta.id) || [];
      rel.forEach((r) => relatedHits.push(r.name.toLowerCase()));
    }
    relatedHits.push(...(reqMeta.relatedSkills || []).map((r) => r.toLowerCase()));
    relatedHits.push(...(reqMeta.transferableSkills || []).map((r) => r.toLowerCase()));
    relatedHits.push(...(DOMAIN_RELATIONSHIPS[reqLower] || []));
    const relatedSet = new Set(relatedHits);

    for (const cSkill of candidateSkillNames) {
      const cCanon = this.resolveCanonicalSkill(cSkill).canonical.toLowerCase();
      if (relatedSet.has(cCanon) || relatedSet.has(cSkill.toLowerCase())) {
        return {
          matchType: "related",
          credit: 0.45, // Partial transferable credit — NEVER treated as equivalent (1.0)
          matchedVia: cSkill,
          canonicalSkill: reqMeta.canonical,
          demonstratedInText: false,
          confidence: 0.65,
        };
      }
    }

    return {
      matchType: "missing",
      credit: 0,
      matchedVia: null,
      canonicalSkill: reqMeta.canonical,
      demonstratedInText: false,
      confidence: 0.9,
    };
  }

  /**
   * Retrieve complete authorized evidence graph for a candidate user.
   */
  retrieveCandidateEvidence(candidateId) {
    if (!candidateId) return null;
    const user = db.findUserById ? db.findUserById(candidateId) : null;
    const skillRecords = db.getCandidateSkills ? db.getCandidateSkills(candidateId) : [];
    const projects = db.getCandidateProjects ? db.getCandidateProjects(candidateId) : [];
    const education = db.getCandidateEducation ? db.getCandidateEducation(candidateId) : [];
    const certifications = db.getCandidateCertifications ? db.getCandidateCertifications(candidateId) : [];
    const latestAnalysis = db.getLatestResumeAnalysis ? db.getLatestResumeAnalysis(candidateId) : null;
    const resumeDrafts = db.getResumeDrafts ? db.getResumeDrafts(candidateId) : [];
    const applications = db.getApplicationsByCandidate ? db.getApplicationsByCandidate(candidateId) : [];
    const savedJobs = db.getSavedJobs ? db.getSavedJobs(candidateId) : [];
    const assessmentResults = db.getAssessmentResultsByCandidate ? db.getAssessmentResultsByCandidate(candidateId) : [];

    // Resolve skill names for normalized skillRecords
    const enrichedSkills = skillRecords.map((sr) => {
      const meta = sr.skillId && db.getSkillById ? db.getSkillById(sr.skillId) : null;
      return {
        ...sr,
        skillName: sr.skillName || meta?.name || sr.skillId?.replace(/^skill-/, "") || "Unknown Skill",
      };
    });

    // Check analysis freshness (flag > 30 days)
    let analysisStale = false;
    if (latestAnalysis?.createdAt) {
      const ageDays = (Date.now() - new Date(latestAnalysis.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      analysisStale = ageDays > 30;
    }

    return {
      user,
      skillRecords: enrichedSkills,
      projects,
      education: education.length > 0 ? education : (user?.profile?.education || []),
      certifications: certifications.length > 0 ? certifications : (user?.profile?.certifications || []),
      latestAnalysis,
      analysisStale,
      resumeDrafts,
      applications,
      savedJobs,
      assessmentResults,
    };
  }

  /**
   * Retrieve complete authorized context graph for a hirer's company ONLY.
   */
  retrieveHirerTenantEvidence(hirerUser) {
    if (!hirerUser || hirerUser.role !== "hirer") return null;

    const companyId = hirerUser.companyId;
    const companyName = (hirerUser.companyName || "").toLowerCase();
    const company = companyId && db.getCompany ? db.getCompany(companyId) : null;

    // Enforce strict tenant isolation: jobs must explicitly belong to this companyId or exact company name
    const allJobs = db.getJobs ? db.getJobs() : [];
    const authorizedJobs = allJobs.filter((j) => {
      if (companyId && j.companyId) return j.companyId === companyId;
      if (companyName && j.company) return j.company.toLowerCase() === companyName;
      return false;
    });

    const jobIds = new Set(authorizedJobs.map((j) => j.id));
    const jobCompetencies = {};
    authorizedJobs.forEach((j) => {
      jobCompetencies[j.id] = db.getJobCompetencies ? db.getJobCompetencies(j.id) : [];
    });

    const allApps = db.getApplications ? db.getApplications() : [];
    const authorizedApps = allApps.filter((a) => jobIds.has(a.jobId));

    const allInterviews = db.getInterviewsByHirer ? db.getInterviewsByHirer(hirerUser.id) : [];
    const authorizedInterviews = allInterviews.filter((i) => !i.jobId || jobIds.has(i.jobId));

    // Attach interview evaluations & candidate projects ONLY for candidates who applied to authorized jobs
    const enrichedApplicants = authorizedApps.map((app) => {
      const candProjects = app.candidateId && db.getCandidateProjects ? db.getCandidateProjects(app.candidateId) : [];
      const candEducation = app.candidateId && db.getCandidateEducation ? db.getCandidateEducation(app.candidateId) : [];
      const candCerts = app.candidateId && db.getCandidateCertifications ? db.getCandidateCertifications(app.candidateId) : [];
      const relatedInterview = authorizedInterviews.find((iv) => iv.candidateId === app.candidateId && iv.jobId === app.jobId);
      const interviewEvals = relatedInterview && db.getInterviewEvaluations ? db.getInterviewEvaluations(relatedInterview.id) : [];

      return {
        ...app,
        projects: candProjects,
        education: candEducation,
        certifications: candCerts,
        interviewEvaluations: interviewEvals,
        interviewScorecard: relatedInterview?.scorecard || null,
      };
    });

    return {
      company,
      jobs: authorizedJobs,
      jobCompetencies,
      applications: enrichedApplicants,
      interviews: authorizedInterviews,
    };
  }

  /**
   * Retrieve job competencies & detailed requirements for a single authorized job.
   */
  retrieveJobDetails(jobId) {
    if (!jobId) return null;
    const job = db.getJobById ? db.getJobById(jobId) : null;
    if (!job) return null;
    const competencies = db.getJobCompetencies ? db.getJobCompetencies(jobId) : [];
    const interviewQuestions = db.getInterviewQuestions ? db.getInterviewQuestions(jobId) : [];
    return { job, competencies, interviewQuestions };
  }
}

export const retrievalEngine = new RetrievalEngine();
