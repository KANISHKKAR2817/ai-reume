/**
 * ReasoningEngine.js
 * Implements Intent Detection, Data Validation (including Non-Resume Detection),
 * Multi-Step Task Planning, Domain Relationship Analysis, and Contradiction Detection.
 */

import { retrievalEngine } from "./RetrievalEngine.js";

const NON_RESUME_SIGNALS = [
  /^\s*(import|export|const|let|var|function|class|def|public class|package)\b/m,
  /<html[\s>]|<!doctype html>/i,
  /\b(lorem ipsum|dolor sit amet|consectetur adipiscing elit)\b/i,
  /\b(preheat oven|tablespoon|teaspoon|ingredients:|instructions:\s*\n\s*1\.)/i,
];

const RESUME_SECTION_SIGNALS = [
  /\b(experience|work history|employment|career history|positions)\b/i,
  /\b(education|university|college|bachelor|master|phd|b\.s\.|m\.s\.|degree)\b/i,
  /\b(skills|technologies|technical stack|proficiencies|competencies|tools)\b/i,
  /\b(projects|portfolio|summary|profile|objective|certifications)\b/i,
];

const ACTION_VERBS = new Set([
  "architected", "engineered", "built", "designed", "developed", "spearheaded",
  "optimized", "implemented", "deployed", "delivered", "led", "managed",
  "created", "launched", "reduced", "increased", "scaled", "migrated",
  "automated", "refactored", "instrumented", "designed", "integrated", "established",
]);

export class ReasoningEngine {
  /**
   * 1. INTENT DETECTION
   * Determines primary pipeline task, conversational sub-intent, and complexity tier.
   */
  detectIntent(task, payload = {}) {
    if (task === "candidate_assistant" || task === "hiring_assistant") {
      const q = (payload.query || "").toLowerCase();
      let subIntent = "general_guidance";

      if (task === "hiring_assistant") {
        if (/\b(compare|vs|versus|side[- ]by[- ]side)\b/.test(q)) subIntent = "candidate_comparison";
        else if (/\b(rubric|interview|kit|questions|scorecard)\b/.test(q)) subIntent = "interview_design";
        else if (/\b(bottleneck|pipeline|dwell|velocity|funnel|stage)\b/.test(q)) subIntent = "pipeline_diagnostics";
        else if (/\b(top|best|match|shortlist|find|rank|recommend|who)\b/.test(q)) subIntent = "candidate_ranking";
        else if (/\b(offer|comp|compensation|salary|equity|package)\b/.test(q)) subIntent = "compensation_benchmark";
      } else {
        if (/\b(bullet|rewrite|xyz|quantif|improve.*experience|impact)\b/.test(q)) subIntent = "resume_rewriting";
        else if (/\b(ats|score|audit|keywords?|pass)\b/.test(q)) subIntent = "ats_diagnostics";
        else if (/\b(interview|mock|star|practice|system design)\b/.test(q)) subIntent = "interview_coaching";
        else if (/\b(gap|learn|missing|roadmap|staff|principal|career|level up|next role)\b/.test(q)) subIntent = "career_strategy";
        else if (/\b(match|fit|job|apply|role)\b/.test(q)) subIntent = "job_fit_analysis";
      }

      return {
        primaryTask: task,
        subIntent,
        complexity: ["candidate_comparison", "career_strategy", "ats_diagnostics"].includes(subIntent) ? "deep" : "balanced",
      };
    }

    const complexityMap = {
      resume_analysis: "deep",
      job_match: "deep",
      candidate_eval: "deep",
      career_roadmap: "deep",
      evaluate_answer: "deep",
      resume_enhance: "balanced",
      interview_prep: "balanced",
      skill_gap: "balanced",
      hirer_interview_kit: "balanced",
      job_description: "balanced",
      bulk_screening: "fast",
    };

    return {
      primaryTask: task,
      subIntent: task,
      complexity: complexityMap[task] || "balanced",
    };
  }

  /**
   * 2. DATA & DOCUMENT VALIDATION (Including Non-Resume Detection)
   */
  validateDocumentInput(text = "", kind = "resume") {
    const clean = (text || "").trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const warnings = [];

    if (!clean) {
      return {
        isValid: false,
        isLikelyResume: false,
        wordCount: 0,
        warnings: ["Input text is empty."],
        rejectionReason: `No ${kind} content provided.`,
      };
    }

    if (kind === "resume") {
      if (words.length < 15) {
        return {
          isValid: false,
          isLikelyResume: false,
          wordCount: words.length,
          warnings: [`Resume content too short (${words.length} words). At least 25+ words are required for reliable parsing.`],
          rejectionReason: "Document too short to evaluate as a resume.",
        };
      }

      const matchesNonResume = NON_RESUME_SIGNALS.some((rx) => rx.test(clean));
      const sectionHits = RESUME_SECTION_SIGNALS.filter((rx) => rx.test(clean)).length;
      const hasBulletOrDate = /^\s*[•\-\*▸►●]|(19|20)\d{2}/m.test(clean);
      const hasContact = /@|\blinkedin\.com|\bgithub\.com|\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/i.test(clean);

      const isLikelyResume = !matchesNonResume && (sectionHits >= 2 || (sectionHits >= 1 && (hasBulletOrDate || hasContact)));

      if (!isLikelyResume) {
        warnings.push(
          "Document lacks standard resume structure (sections like Experience, Education, Skills, Contact, or chronological dates). Confidence and score accuracy are degraded."
        );
      }
      if (words.length < 100) {
        warnings.push("Resume is brief (<100 words); several profile sections may be missing.");
      }

      return {
        isValid: true,
        isLikelyResume,
        sectionHits,
        wordCount: words.length,
        warnings,
        rejectionReason: isLikelyResume ? null : "Low resume structural confidence.",
      };
    }

    return { isValid: true, isLikelyResume: false, wordCount: words.length, warnings };
  }

  /**
   * 3. MULTI-STEP TASK PLANNING
   */
  planExecution(intent, contextSummary = {}) {
    const steps = [
      "intent_detected",
      "authorized_context_loaded",
      "input_validated",
    ];

    if (intent.primaryTask === "resume_analysis") {
      steps.push("structural_ats_scoring", "skill_depth_vs_mention_audit", "contradiction_scan");
    } else if (intent.primaryTask === "job_match" || intent.primaryTask === "bulk_screening") {
      steps.push("requirement_classification", "taxonomy_skill_mapping", "weighted_evidence_scoring");
    } else if (intent.primaryTask === "resume_enhance") {
      steps.push("factual_meaning_extraction", "xyz_transformation", "unsupported_claim_guard");
    } else {
      steps.push("domain_reasoning");
    }

    steps.push("ai_or_deterministic_synthesis", "evidence_verification", "schema_validation", "quality_assessment");

    return {
      intent: intent.primaryTask,
      subIntent: intent.subIntent,
      complexity: intent.complexity,
      hasJobContext: Boolean(contextSummary.hasJob),
      hasResumeText: Boolean(contextSummary.hasResume),
      steps,
    };
  }

  /**
   * 4. SKILL DEPTH VS MENTION ANALYSIS
   * Distinguishes listing a skill keyword from proving hands-on usage in Experience/Projects.
   */
  analyzeSkillEvidenceInResume(resumeText = "", candidateSkills = []) {
    const text = (resumeText || "").trim();
    if (!text) return { demonstratedSkills: [], mentionedOnlySkills: [], sectionBuckets: {} };

    // Split text into Skills section vs Experience/Project sections heuristically
    const lines = text.split(/\r?\n/);
    let currentSection = "header";
    const experienceLines = [];
    const skillsSectionLines = [];
    const projectLines = [];

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      if (/^(skills|technical skills|technologies|tech stack|competencies)\s*[:\-]?$/i.test(line)) {
        currentSection = "skills";
        continue;
      }
      if (/^(experience|work experience|work history|employment)\s*[:\-]?$/i.test(line)) {
        currentSection = "experience";
        continue;
      }
      if (/^(projects|featured projects|open source|portfolio)\s*[:\-]?$/i.test(line)) {
        currentSection = "projects";
        continue;
      }
      if (/^(education|certifications|summary|profile|objective|awards)\s*[:\-]?$/i.test(line)) {
        currentSection = "other";
        continue;
      }

      if (currentSection === "experience") experienceLines.push(line);
      else if (currentSection === "projects") projectLines.push(line);
      else if (currentSection === "skills") skillsSectionLines.push(line);
      else {
        // Long action lines with bullets before explicit headings still count as implementation lines
        if (/^[•\-\*▸►●]/.test(line) && line.split(/\s+/).length >= 6) {
          experienceLines.push(line);
        }
      }
    }

    const appliedCorpus = [...experienceLines, ...projectLines].join("\n");
    const skillsOnlyCorpus = skillsSectionLines.join("\n");

    const demonstratedSkills = [];
    const mentionedOnlySkills = [];

    for (const sk of candidateSkills) {
      const meta = retrievalEngine.resolveCanonicalSkill(sk);
      const forms = [sk, meta.canonical, ...(meta.aliases || [])].filter(Boolean);
      const inApplied = forms.some((f) => retrievalEngine.hasTerm(appliedCorpus, f));
      const inSkillsOnly = forms.some((f) => retrievalEngine.hasTerm(skillsOnlyCorpus, f));

      if (inApplied) {
        // Find matching evidence snippet
        const snippet = [...experienceLines, ...projectLines].find((l) =>
          forms.some((f) => retrievalEngine.hasTerm(l, f))
        );
        demonstratedSkills.push({
          skill: meta.canonical,
          evidenceSnippet: snippet ? snippet.slice(0, 140) : "Found in experience/project section",
        });
      } else if (inSkillsOnly || retrievalEngine.hasTerm(text, sk)) {
        mentionedOnlySkills.push({
          skill: meta.canonical,
          note: `Listed as keyword without implementation evidence in Experience or Projects.`,
        });
      }
    }

    return {
      demonstratedSkills,
      mentionedOnlySkills,
      experienceLinesCount: experienceLines.length,
      projectLinesCount: projectLines.length,
    };
  }

  /**
   * 5. CONTRADICTION & CONSISTENCY CHECKER
   */
  detectResumeContradictions(resumeText = "", profile = {}) {
    const contradictions = [];
    const text = resumeText || "";
    const lower = text.toLowerCase();

    // Check claimed seniority vs date span
    const yearMatches = (text.match(/\b(199\d|20[0-2]\d)\b/g) || []).map(Number);
    const hasPresent = /\bpresent\b|\bcurrent\b/i.test(lower);
    let inferredSpanYears = null;
    if (yearMatches.length >= 2 || (yearMatches.length >= 1 && hasPresent)) {
      const minYear = Math.min(...yearMatches);
      const maxYear = hasPresent ? 2026 : Math.max(...yearMatches);
      inferredSpanYears = Math.max(0, maxYear - minYear);
    }

    const claimedExpYearsMatch = text.match(/(\d{1,2})\+?\s*years?\s+(?:of\s+)?experience/i);
    if (claimedExpYearsMatch && inferredSpanYears !== null) {
      const claimed = Number(claimedExpYearsMatch[1]);
      if (claimed > inferredSpanYears + 5 && inferredSpanYears >= 0) {
        contradictions.push(
          `Resume states "${claimed}+ years experience", while earliest-to-latest detected timeline dates span ~${inferredSpanYears} years.`
        );
      }
    }

    // Profile vs resume skills discrepancy
    if (Array.isArray(profile?.skills) && profile.skills.length > 0 && text.length > 120) {
      const missingFromResume = profile.skills.filter((s) => !retrievalEngine.hasTerm(text, s));
      if (missingFromResume.length >= Math.ceil(profile.skills.length * 0.6) && profile.skills.length >= 3) {
        contradictions.push(
          `Profile lists skills (${missingFromResume.slice(0, 4).join(", ")}) that do not appear in the analyzed resume text.`
        );
      }
    }

    return contradictions;
  }

  /**
   * Helper: Detect whether a sentence starts with a strong active engineering verb.
   */
  extractLeadVerb(line = "") {
    const clean = line.replace(/^[•\-\*–—▸►○●\d+\.]\s*/, "").trim();
    const firstWord = (clean.split(/\s+/)[0] || "").toLowerCase().replace(/[^a-z]/g, "");
    return {
      firstWord,
      isStrongVerb: ACTION_VERBS.has(firstWord),
    };
  }
}

export const reasoningEngine = new ReasoningEngine();
