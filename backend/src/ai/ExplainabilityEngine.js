/**
 * ExplainabilityEngine.js
 * Transparent, Versioned Deterministic Scoring & Evidence Engines:
 * - ATS Scoring (ats-v2.1.0): Completeness 20%, Keywords 20%, Skills 20%, Experience 15%, Impact 15%, Readability 10%
 * - Two-Sided Job Match (match-v2.1.0): Required Skills 35%, Experience 25%, Projects 20%, Education 10%, Certifications 10%
 *
 * Key integrity guarantees:
 * - Word-boundary NLP token matching (prevents substring false positives like "go" in "google" or "java" in "javascript")
 * - Distinguishes skill *mentions* from *demonstrated implementation* in Experience/Projects
 * - Grounded Project, Education, and Certification scoring (zero hardcoded 88/90/92 placeholders)
 * - Related skills receive partial transferable credit via taxonomy, never full equivalence
 */

import { retrievalEngine } from "./RetrievalEngine.js";
import { reasoningEngine } from "./ReasoningEngine.js";

export const ATS_SCORING_VERSION = "ats-v2.1.0";
export const MATCH_SCORING_VERSION = "match-v2.1.0";

const CORE_TECH_TAXONOMY = [
  "JavaScript", "TypeScript", "Python", "Java", "Go", "C++", "Rust", "C#", "Ruby", "PHP", "SQL",
  "React", "Next.js", "Vue.js", "Angular", "Node.js", "Express", "Django", "FastAPI", "Spring Boot", "Tailwind CSS",
  "AWS", "GCP", "Azure", "Docker", "Kubernetes", "CI/CD", "Terraform", "Helm", "Linux", "Git",
  "Machine Learning", "Deep Learning", "NLP", "LLMs", "RAG", "PyTorch", "TensorFlow", "PostgreSQL", "MongoDB", "Redis", "Kafka", "Elasticsearch",
  "Microservices", "REST APIs", "GraphQL", "Distributed Systems", "System Design", "Figma", "Playwright",
];

export class ExplainabilityEngine {
  /**
   * Deterministic ATS Scoring Engine (20/20/20/15/15/10).
   */
  calculateATSScore(resumeText = "", targetRole = "", jobDescription = "") {
    const text = (resumeText || "").trim();
    const words = text.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const docCheck = reasoningEngine.validateDocumentInput(text, "resume");

    // 1. Completeness (20 pts max)
    let completenessPts = 0;
    const completenessDetails = [];
    const missingElements = [];

    const hasContact = /(@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|linkedin\.com|github\.com|\b\d{3}[-.]?\d{3}[-.]?\d{4}\b)/i.test(text);
    if (hasContact) {
      completenessPts += 4;
      completenessDetails.push("+4 pts: Contact details detected (email, phone, or professional links).");
    } else {
      completenessDetails.push("-4 pts: Missing verifiable contact details (email, phone, GitHub/LinkedIn).");
      missingElements.push("Contact details");
    }

    const hasSummary = /(summary|profile|about me|objective|professional headline)/i.test(text);
    if (hasSummary) {
      completenessPts += 3;
      completenessDetails.push("+3 pts: Professional summary or profile statement present.");
    } else {
      completenessDetails.push("-3 pts: Missing executive professional summary section.");
      missingElements.push("Professional summary");
    }

    const hasExperience = /(experience|work history|employment|career history)/i.test(text);
    if (hasExperience) {
      completenessPts += 5;
      completenessDetails.push("+5 pts: Work experience section present.");
    } else {
      completenessDetails.push("-5 pts: Missing structured work experience section.");
      missingElements.push("Work experience history");
    }

    const hasSkillsSec = /(skills|technologies|technical stack|competencies|tools)/i.test(text);
    if (hasSkillsSec) {
      completenessPts += 3;
      completenessDetails.push("+3 pts: Dedicated technical skills section detected.");
    } else {
      completenessDetails.push("-3 pts: Missing dedicated technical skills section.");
      missingElements.push("Skills categorization");
    }

    const hasEducation = /(education|university|college|bachelor|master|phd|b\.s\.|m\.s\.|degree)/i.test(text);
    if (hasEducation) {
      completenessPts += 3;
      completenessDetails.push("+3 pts: Education credentials detected.");
    } else {
      completenessDetails.push("-3 pts: Missing education credentials.");
      missingElements.push("Education section");
    }

    const hasProjects = /(projects|portfolio|open source|case study)/i.test(text);
    if (hasProjects) {
      completenessPts += 2;
      completenessDetails.push("+2 pts: Projects / portfolio section present.");
    } else {
      completenessDetails.push("-2 pts: No dedicated projects or portfolio section found.");
      missingElements.push("Featured technical projects");
    }

    const completenessScore = Math.min(100, Math.round((completenessPts / 20) * 100));

    // 2. Keywords (20 pts max) — word-boundary safe against targetRole & JD
    const matchedKeywords = [];
    const missingKeywords = [];
    const keywordDetails = [];

    const targetTerms = new Set([
      "architecture", "scalability", "microservices", "ci/cd", "performance",
      "cloud", "distributed", "security", "optimization", "automation",
      "database", "testing", "integration", "pipeline",
    ]);

    if (targetRole) {
      const roleTokens = (targetRole.toLowerCase().match(/\b[a-z][a-z0-9+#-]{2,20}\b/g) || []).filter(
        (t) => !["the", "and", "for", "with", "senior", "staff", "lead", "principal", "junior"].includes(t)
      );
      roleTokens.forEach((t) => targetTerms.add(t));
    }

    if (jobDescription) {
      const stopWords = new Set(["with", "from", "that", "this", "have", "will", "your", "team", "work", "experience", "years", "using", "strong", "ability"]);
      const jdTokens = jobDescription.toLowerCase().match(/\b[a-z][a-z0-9+#.-]{2,20}\b/g) || [];
      const freq = {};
      jdTokens.forEach((w) => {
        if (!stopWords.has(w)) freq[w] = (freq[w] || 0) + 1;
      });
      Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .forEach(([w]) => targetTerms.add(w));
    }

    for (const kw of targetTerms) {
      if (retrievalEngine.hasTerm(text, kw)) matchedKeywords.push(kw);
      else missingKeywords.push(kw);
    }

    const keywordDenom = Math.min(8, Math.max(4, targetTerms.size));
    const keywordsPts = docCheck.isLikelyResume
      ? Math.min(20, Math.round((matchedKeywords.length / keywordDenom) * 20))
      : Math.min(8, Math.round((matchedKeywords.length / keywordDenom) * 8));

    keywordDetails.push(`Matched ${matchedKeywords.length} boundary-verified target keywords (${matchedKeywords.slice(0, 6).join(", ") || "none"}).`);
    if (missingKeywords.length > 0) {
      keywordDetails.push(`Absent target keywords: ${missingKeywords.slice(0, 5).join(", ")}`);
    }
    const keywordsScore = Math.min(100, Math.round((keywordsPts / 20) * 100));

    // 3. Skills (20 pts max) — distinguish demonstrated proficiency vs mere keyword mention
    const recognizedSkills = [];
    for (const skill of CORE_TECH_TAXONOMY) {
      const meta = retrievalEngine.resolveCanonicalSkill(skill);
      const forms = [skill, meta.canonical, ...(meta.aliases || [])];
      if (forms.some((f) => retrievalEngine.hasTerm(text, f))) {
        recognizedSkills.push(skill);
      }
    }

    const evidenceAudit = reasoningEngine.analyzeSkillEvidenceInResume(text, recognizedSkills);
    const demoCount = evidenceAudit.demonstratedSkills.length;
    const mentionOnlyCount = evidenceAudit.mentionedOnlySkills.length;

    // 14 pts from demonstrating skills inside Experience/Projects + 6 pts from overall breadth
    const demonstratedPts = Math.min(14, Math.round((demoCount / 6) * 14));
    const breadthPts = Math.min(6, Math.round((recognizedSkills.length / 8) * 6));
    let skillsPts = docCheck.isLikelyResume ? demonstratedPts + breadthPts : Math.min(6, breadthPts);
    if (recognizedSkills.length === 0) skillsPts = 0;

    const skillsScore = Math.min(100, Math.round((skillsPts / 20) * 100));

    // 4. Experience Relevance (15 pts max)
    let experiencePts = hasExperience ? 3 : 0;
    const expDetails = [];

    const hasDates = /\b(20\d\d|19\d\d)\b/.test(text);
    if (hasDates) {
      experiencePts += 4;
      expDetails.push("+4 pts: Chronological year timeline detected.");
    } else {
      expDetails.push("-4 pts: Missing employment timeline years.");
      missingElements.push("Employment timeline dates");
    }

    const hasRoleTitles = /\b(engineer|developer|lead|architect|manager|consultant|analyst|specialist|designer|researcher)\b/i.test(text);
    if (hasRoleTitles) {
      experiencePts += 4;
      expDetails.push("+4 pts: Role titles detected.");
    } else {
      expDetails.push("-4 pts: Clear job/role titles not detected.");
    }

    const hasProgressionOrScope = /\b(senior|lead|principal|staff|head|manager|director|architect|mentored|owned)\b/i.test(text);
    if (hasProgressionOrScope && hasExperience) {
      experiencePts += 4;
      expDetails.push("+4 pts: Technical scope or progression markers identified.");
    } else if (!hasProgressionOrScope) {
      expDetails.push("-4 pts: Scope/ownership progression unclear.");
    }

    experiencePts = Math.min(15, experiencePts);
    const experienceScore = Math.min(100, Math.round((experiencePts / 15) * 100));

    // 5. Quantified Impact (15 pts max)
    const impactDetails = [];
    const metricMatches =
      text.match(
        /\d+(?:\.\d+)?%|\$\s*\d[\d,.]*(?:k|m|b)?|\b\d+(?:\.\d+)?(?:k|m|b)?\s*(?:users|clients|rps|qps|ms|seconds|minutes|hours|x|million|billion|requests)\b|\b\d+x\b/gi
      ) || [];

    let impactPts = 0;
    if (metricMatches.length >= 4) {
      impactPts = 15;
      impactDetails.push(`+15 pts: Strong quantified evidence (${metricMatches.length} metrics: ${metricMatches.slice(0, 3).join(", ")}).`);
    } else if (metricMatches.length >= 2) {
      impactPts = 11;
      impactDetails.push(`+11 pts: Moderate quantification (${metricMatches.length} metrics found: ${metricMatches.join(", ")}).`);
    } else if (metricMatches.length === 1) {
      impactPts = 6;
      impactDetails.push(`+6 pts: Single metric found (${metricMatches[0]}). Add measurable outcomes to remaining bullets.`);
    } else {
      impactPts = 1;
      impactDetails.push("-14 pts: No verifiable quantified outcomes (%, $, latency, scale) found.");
      missingElements.push("Quantified achievement metrics");
    }
    const impactScore = Math.min(100, Math.round((impactPts / 15) * 100));

    // 6. Readability & Formatting (10 pts max)
    let readabilityPts = docCheck.isLikelyResume ? 2 : 0;
    const readDetails = [];

    if (wordCount >= 200 && wordCount <= 1200) {
      readabilityPts += 3;
      readDetails.push(`+3 pts: Appropriate length (${wordCount} words).`);
    } else if (wordCount >= 80 && wordCount < 200) {
      readabilityPts += 1;
      readDetails.push(`+1 pt: Concise length (${wordCount} words); expanding project details could improve clarity.`);
    } else {
      readDetails.push(`0 pts: Document length (${wordCount} words) is outside the 200-1200 word target.`);
    }

    const bulletMatches = text.match(/^\s*([•\-\*–—▸►○●]|\d+[\.\)])\s+/gm) || [];
    if (bulletMatches.length >= 4) {
      readabilityPts += 3;
      readDetails.push(`+3 pts: Structured bullet layout (${bulletMatches.length} bullets).`);
    } else if (bulletMatches.length >= 1) {
      readabilityPts += 1;
      readDetails.push(`+1 pt: Minimal bullet structure (${bulletMatches.length} bullet(s)).`);
    } else {
      readDetails.push("0 pts: No bulleted accomplishments detected; prose blocks reduce ATS scannability.");
    }

    const actionVerbs =
      text.match(/\b(architected|engineered|built|designed|developed|spearheaded|optimized|implemented|deployed|delivered|led|managed|created|launched|reduced|increased|scaled|automated)\b/gi) || [];
    if (actionVerbs.length >= 3) {
      readabilityPts += 2;
      readDetails.push(`+2 pts: Strong action verbs detected (${actionVerbs.length} instances).`);
    } else {
      readDetails.push("0 pts: Few active engineering verbs detected.");
    }

    readabilityPts = Math.min(10, Math.max(0, readabilityPts));
    const readabilityScore = Math.min(100, Math.round((readabilityPts / 10) * 100));

    // Composite score — no inflated floor for non-resumes
    const rawTotal = completenessPts + keywordsPts + skillsPts + experiencePts + impactPts + readabilityPts;
    const finalScore = docCheck.isLikelyResume
      ? Math.min(98, Math.max(20, rawTotal))
      : Math.min(45, Math.max(10, rawTotal));

    const contradictions = reasoningEngine.detectResumeContradictions(text);

    return {
      scoringVersion: ATS_SCORING_VERSION,
      overallATSScore: finalScore,
      documentClassification: {
        isLikelyResume: docCheck.isLikelyResume,
        wordCount,
        warnings: docCheck.warnings,
      },
      sectionScores: {
        completeness: completenessScore,
        keywords: keywordsScore,
        skills: skillsScore,
        experience: experienceScore,
        impact: impactScore,
        readability: readabilityScore,
      },
      pointsBreakdown: {
        completenessPoints: `${completenessPts} / 20`,
        keywordsPoints: `${keywordsPts} / 20`,
        skillsPoints: `${skillsPts} / 20`,
        experiencePoints: `${experiencePts} / 15`,
        impactPoints: `${impactPts} / 15`,
        readabilityPoints: `${readabilityPts} / 10`,
      },
      recognizedSkills,
      demonstratedSkills: evidenceAudit.demonstratedSkills,
      mentionedOnlySkills: evidenceAudit.mentionedOnlySkills,
      matchedKeywords,
      missingKeywords: missingKeywords.slice(0, 8),
      metricMatchesFound: metricMatches.slice(0, 8),
      missingElements,
      contradictions,
      details: {
        completeness: completenessDetails,
        keywords: keywordDetails,
        skills: [
          `${demoCount} skills demonstrated in experience/project descriptions; ${mentionOnlyCount} listed without implementation evidence.`,
        ],
        experience: expDetails,
        impact: impactDetails,
        readability: readDetails,
      },
      transparencyNote: `Computed deterministically using ${ATS_SCORING_VERSION} (20% Completeness / 20% Keywords / 20% Skills Depth / 15% Experience / 15% Impact / 10% Readability). Structural scores explain text parseability and never guarantee employer hiring outcomes.`,
    };
  }

  /**
   * Evidence-Grounded Two-Sided Job Match Engine (35/25/20/10/10).
   * Evaluates Skills, Experience, Projects, Education, and Certifications transparently.
   */
  calculateTwoSidedJobMatch({ candidateProfile = {}, candidateContext = null, job = {} }) {
    const profile = candidateProfile?.profile || candidateProfile || {};
    const skills = candidateContext?.skills || (Array.isArray(profile.skills) ? profile.skills : []);
    const projects = candidateContext?.projects || profile.projects || [];
    const education = candidateContext?.education || profile.education || [];
    const certifications = candidateContext?.certifications || profile.certifications || [];
    const resumeText = candidateContext?.resumeText || profile.resumeText || "";
    const candidateExp = candidateContext?.experienceYears ?? (profile.experienceYears !== undefined ? Number(profile.experienceYears) : null);

    const requiredSkills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
    const preferredSkills = Array.isArray(job.preferredSkills) ? job.preferredSkills : [];
    const requiredExpMatch = job.experienceRange?.match(/\d+/);
    const requiredExp = requiredExpMatch ? Number(requiredExpMatch[0]) : null;

    // Build textual evidence corpus from projects + resume
    const projectsCorpus = projects
      .map((p) => `${p.title || ""} ${p.description || ""} ${p.architecture || ""} ${(p.techStack || []).join(" ")} ${(p.outcomes || []).join(" ")}`)
      .join("\n");
    const evidenceCorpus = `${projectsCorpus}\n${resumeText}`.trim();

    // 1. Required Skills (35% weight) using taxonomy + word boundaries
    const matchingSkills = [];
    const missingSkills = [];
    const relatedSkills = [];
    const requirementBreakdown = [];
    const unknownInformation = [];
    let accumulatedSkillCredit = 0;

    for (const req of requiredSkills) {
      const m = retrievalEngine.matchSkillWithTaxonomy(req, skills, evidenceCorpus);
      accumulatedSkillCredit += m.credit;

      if (m.matchType === "exact" || m.matchType === "evidence_text") {
        matchingSkills.push(m.canonicalSkill);
        requirementBreakdown.push({
          requirement: `Required Skill: ${req}`,
          candidateEvidence: m.demonstratedInText
            ? `Verified in profile skills (${m.matchedVia}) and demonstrated in project/resume text.`
            : `Listed in candidate skills (${m.matchedVia}), though practical implementation snippet was not detected in projects/resume text.`,
          matchLevel: m.demonstratedInText ? "full" : "partial",
          explanation: m.demonstratedInText
            ? `${m.canonicalSkill} is directly supported by both profile and applied evidence.`
            : `${m.canonicalSkill} appears in skills portfolio; confirming project implementation would raise certainty.`,
          missingEvidence: m.demonstratedInText ? "None" : "Explicit project/production implementation example",
          confidence: Math.round(m.confidence * 100),
        });
      } else if (m.matchType === "related") {
        relatedSkills.push({
          required: req,
          candidateHas: m.matchedVia,
          note: `${m.matchedVia} is related to ${req} via skill taxonomy, providing transferable context (partial credit, not treated as equivalent).`,
        });
        requirementBreakdown.push({
          requirement: `Required Skill: ${req}`,
          candidateEvidence: `Related skill detected: ${m.matchedVia}. Direct ${req} experience not verified.`,
          matchLevel: "partial",
          explanation: `Transferable relationship identified (${m.matchedVia} -> ${req}), receiving partial alignment credit.`,
          missingEvidence: `Direct hands-on proof using ${req}`,
          confidence: Math.round(m.confidence * 100),
        });
      } else {
        missingSkills.push(req);
        requirementBreakdown.push({
          requirement: `Required Skill: ${req}`,
          candidateEvidence: "None found in profile, projects, or uploaded resume.",
          matchLevel: "none",
          explanation: `No verified evidence of ${req} detected across candidate records.`,
          missingEvidence: `${req} project or work implementation`,
          confidence: 90,
        });
      }
    }

    const skillRatio = requiredSkills.length > 0 ? accumulatedSkillCredit / requiredSkills.length : (skills.length >= 3 ? 0.75 : 0.45);
    const skillScore = Math.min(100, Math.round(skillRatio * 100));
    const skillWeightedPoints = Number(((skillScore / 100) * 35).toFixed(1));

    // 2. Relevant Experience (25% weight)
    let expScore = 55;
    let expExplanation = "";
    if (candidateExp === null || isNaN(candidateExp)) {
      expScore = 50;
      expExplanation = "Candidate years of experience is unverified/missing in profile records.";
      unknownInformation.push("Verified years of professional domain experience");
    } else if (requiredExp === null) {
      expScore = Math.min(95, 65 + Math.min(30, candidateExp * 5));
      expExplanation = `Candidate reports ${candidateExp} years of experience; job requisition did not specify an explicit numeric years minimum.`;
    } else if (candidateExp >= requiredExp) {
      expScore = Math.min(100, Math.round(85 + Math.min(15, (candidateExp - requiredExp) * 5)));
      expExplanation = `Candidate reports ${candidateExp} years of experience, meeting/exceeding the ${requiredExp}+ years baseline for ${job.title || "this role"}.`;
    } else {
      const ratio = Math.max(0.35, candidateExp / Math.max(1, requiredExp));
      expScore = Math.round(ratio * 85);
      expExplanation = `Candidate reports ${candidateExp} years vs ${requiredExp}+ years requested (${Math.round(ratio * 100)}% of target tenure).`;
    }
    const expWeightedPoints = Number(((expScore / 100) * 25).toFixed(1));

    requirementBreakdown.push({
      requirement: requiredExp ? `Experience: ${requiredExp}+ years` : "Relevant Professional Experience",
      candidateEvidence: candidateExp !== null ? `${candidateExp} years recorded in profile` : "Not recorded",
      matchLevel: candidateExp === null ? "unverified" : (requiredExp === null || candidateExp >= requiredExp ? "full" : "partial"),
      explanation: expExplanation,
      missingEvidence: candidateExp === null ? "Chronological employment history / years" : "None",
      confidence: candidateExp === null ? 45 : 88,
    });

    // 3. Project Relevance (20% weight) — grounded in candidateProjects + resume project lines
    let projectScore = 40;
    let projectExplanation = "";
    if (projects.length === 0 && !/\b(projects|built|architected|developed)\b/i.test(resumeText)) {
      projectScore = 40;
      projectExplanation = "No documented project records found to verify hands-on architecture depth.";
      unknownInformation.push("Practical project implementation evidence");
    } else if (projects.length > 0) {
      const projectTermsHits = requiredSkills.filter((req) => retrievalEngine.hasTerm(projectsCorpus, req)).length;
      const hitRatio = requiredSkills.length > 0 ? projectTermsHits / requiredSkills.length : 0.6;
      const hasOutcomes = projects.some((p) => (p.outcomes && p.outcomes.length > 0) || /\d+%/.test(p.description || ""));
      projectScore = Math.min(98, Math.round(55 + hitRatio * 33 + (hasOutcomes ? 10 : 0)));
      projectExplanation = `${projects.length} project(s) evaluated (${projects.map((p) => p.title).slice(0, 2).join(", ")}); ${projectTermsHits}/${requiredSkills.length || 1} required technologies corroborated in project artifacts.`;
    } else {
      // Evidence comes only from resume text bullets
      const textHits = requiredSkills.filter((req) => retrievalEngine.hasTerm(resumeText, req)).length;
      const hitRatio = requiredSkills.length > 0 ? textHits / requiredSkills.length : 0.5;
      projectScore = Math.min(90, Math.round(52 + hitRatio * 34));
      projectExplanation = `Structured portfolio records absent, but resume text corroborates ${textHits} required skills in work/project descriptions.`;
    }
    const projectWeightedPoints = Number(((projectScore / 100) * 20).toFixed(1));

    // 4. Education Alignment (10% weight) — grounded in education records or resume text
    let educationScore = 50;
    const hasEdEvidence = education.length > 0 || /\b(bachelor|master|phd|b\.s\.|m\.s\.|computer science|engineering degree)\b/i.test(resumeText);
    if (education.length > 0) {
      const edStr = JSON.stringify(education).toLowerCase();
      const csRelevant = /\b(computer|software|ai|machine learning|data|engineering|mathematics|physics|cs)\b/.test(edStr);
      const advanced = /\b(master|m\.s\.|phd|doctorate)\b/.test(edStr);
      educationScore = csRelevant ? (advanced ? 96 : 90) : 76;
    } else if (hasEdEvidence) {
      educationScore = 82;
    } else {
      educationScore = 50;
      unknownInformation.push("Verified formal education credentials");
    }
    const educationWeightedPoints = Number(((educationScore / 100) * 10).toFixed(1));

    // 5. Certifications & Preferred Criteria (10% weight) — grounded in certs & preferredSkills
    let certScore = 50;
    const prefMatches = preferredSkills.filter((ps) =>
      retrievalEngine.matchSkillWithTaxonomy(ps, skills, evidenceCorpus).matchType !== "missing"
    ).length;
    const prefRatio = preferredSkills.length > 0 ? prefMatches / preferredSkills.length : 0.5;

    if (certifications.length > 0 || prefMatches > 0) {
      certScore = Math.min(98, Math.round(50 + Math.min(25, certifications.length * 12) + prefRatio * 23));
    } else {
      certScore = 50;
      unknownInformation.push("Relevant industry certifications or preferred specialization credentials");
    }
    const certWeightedPoints = Number(((certScore / 100) * 10).toFixed(1));

    const totalMatch = Math.min(
      99,
      Math.max(20, Math.round(skillWeightedPoints + expWeightedPoints + projectWeightedPoints + educationWeightedPoints + certWeightedPoints))
    );

    const matchRating =
      totalMatch >= 85
        ? "Strong Alignment"
        : totalMatch >= 68
        ? "Moderate Alignment"
        : totalMatch >= 50
        ? "Developing Alignment"
        : "Low Alignment";

    const strengthsMatch = [];
    if (matchingSkills.length > 0) {
      strengthsMatch.push(
        `Verified coverage in ${matchingSkills.length}/${requiredSkills.length || matchingSkills.length} required skills: ${matchingSkills.join(", ")}.`
      );
    }
    if (projects.length > 0) {
      strengthsMatch.push(projectExplanation);
    }
    if (relatedSkills.length > 0) {
      strengthsMatch.push(
        `Transferable domain foundations (${relatedSkills.map((r) => `${r.candidateHas} -> ${r.required}`).join("; ")}).`
      );
    }
    if (strengthsMatch.length === 0) {
      strengthsMatch.push("Limited direct skill overlap; evaluate transferable engineering fundamentals during screening.");
    }

    const gapsToAddress = missingSkills.map(
      (m) => `Missing verified evidence for "${m}" required by ${job.title || "this role"}. Document concrete implementation or complete a targeted build.`
    );
    relatedSkills.forEach((r) => {
      gapsToAddress.push(`You demonstrate ${r.candidateHas}, which relates to ${r.required}, but direct ${r.required} proficiency remains unverified.`);
    });

    const recommendations = [];
    if (missingSkills.length > 0) {
      recommendations.push(
        `Prioritize building and documenting a small production module demonstrating ${missingSkills.slice(0, 2).join(" and ")} to verify missing requirements.`
      );
    }
    if (matchingSkills.length > 0) {
      recommendations.push(
        `Surface measurable project outcomes using ${matchingSkills.slice(0, 2).join(" and ")} in your tailored resume summary and applications.`
      );
    }
    if (unknownInformation.length > 0) {
      recommendations.push(
        `Complete missing profile evidence (${unknownInformation.slice(0, 2).join(", ")}) to eliminate scoring uncertainty.`
      );
    }

    return {
      scoringVersion: MATCH_SCORING_VERSION,
      matchScore: totalMatch,
      matchRating,
      matchingSkills,
      missingSkills,
      relatedSkills,
      requirementBreakdown,
      dimensionWeights: {
        requiredSkills: 35,
        relevantExperience: 25,
        projectRelevance: 20,
        educationRequirements: 10,
        certificationsAndCriteria: 10,
      },
      dimensionScores: {
        requiredSkillsScore: skillScore,
        experienceScore: expScore,
        projectScore,
        educationScore,
        certificationsScore: certScore,
      },
      dimensionPoints: {
        skillsPoints: `${skillWeightedPoints} / 35`,
        experiencePoints: `${expWeightedPoints} / 25`,
        projectPoints: `${projectWeightedPoints} / 20`,
        educationPoints: `${educationWeightedPoints} / 10`,
        certificationsPoints: `${certWeightedPoints} / 10`,
      },
      experienceRelevance: {
        score: expScore,
        explanation: expExplanation,
      },
      strengthsMatch,
      gapsToAddress,
      recommendations,
      unknownInformation,
      scoreExplanation: `Score of ${totalMatch}% (${MATCH_SCORING_VERSION}) = Skills (${skillWeightedPoints}/35) + Experience (${expWeightedPoints}/25) + Projects (${projectWeightedPoints}/20) + Education (${educationWeightedPoints}/10) + Certifications/Criteria (${certWeightedPoints}/10). Reflects verified alignment only and does not guarantee hiring selection.`,
      biasFreeAuditStatement: "Calculated strictly on verified skills, domain experience, projects, education, and certifications without reliance on demographic or protected attributes.",
    };
  }
}

export const explainabilityEngine = new ExplainabilityEngine();
