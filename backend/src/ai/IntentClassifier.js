/**
 * IntentClassifier.js
 * Lightweight, zero-API-cost deterministic intent & mode router for Orbit AI.
 * Separates natural Mode A conversation from specialized Mode B RESUMEIQ workflows
 * without ever blocking or rejecting non-resume messages.
 */

export const INTENTS = {
  GREETING: "GREETING",
  CASUAL_CONVERSATION: "CASUAL_CONVERSATION",
  CAPABILITY_QUERY: "CAPABILITY_QUERY",
  GENERAL_QUESTION: "GENERAL_QUESTION",
  TECHNICAL_QUESTION: "TECHNICAL_QUESTION",
  PROGRAMMING: "PROGRAMMING",
  WRITING: "WRITING",
  EDUCATION: "EDUCATION",
  RESUME_ANALYSIS: "RESUME_ANALYSIS",
  ATS_OPTIMIZATION: "ATS_OPTIMIZATION",
  JOB_MATCHING: "JOB_MATCHING",
  CAREER_GUIDANCE: "CAREER_GUIDANCE",
  INTERVIEW_PREPARATION: "INTERVIEW_PREPARATION",
  HIRING_ASSISTANCE: "HIRING_ASSISTANCE",
  FOLLOW_UP: "FOLLOW_UP",
  CLARIFICATION: "CLARIFICATION",
  THANKS: "THANKS",
  GOODBYE: "GOODBYE",
};

const PURE_GREETING_RX =
  /^(hi+|hey+|hello+|helo+|hii+|hola|yo|sup|good\s*(morning|afternoon|evening|night)|vanakkam|namaste|greetings)[\s!.,?]*$/i;

const LEADING_GREETING_RX =
  /^(hi+|hey+|hello+|good\s*(morning|afternoon|evening)|vanakkam|namaste)[,!.\s]+(.+)$/i;

const THANKS_RX =
  /^(thanks?|thank\s*you(\s+so\s+much)?|thx|ty|tnx|nandri|appreciate\s+it|cheers)[\s!.,?]*$/i;

const GOODBYE_RX =
  /^(bye+|good\s*bye|see\s*(ya|you(\s+later)?)|take\s*care|cya|ttyl|tata)[\s!.,?]*$/i;

const CASUAL_IDENTITY_RX =
  /^(how\s+(are\s+you|r\s+u|is\s+it\s+going|are\s+things)|what('?s|\s+is)\s+up|who\s+(are\s+you|r\s+u)|what('?s|\s+is)\s+your\s+name|epdi\s+irukinga|eppadi\s+irukke)[\s!.,?]*$/i;

const CAPABILITY_RX =
  /^(what\s+can\s+you\s+do|how\s+can\s+you\s+help(\s+me)?|help|what\s+do\s+you\s+do|your\s+features)[\s!.,?]*$/i;

const FOLLOW_UP_RX =
  /^((make|keep)\s+it\s+(simpler|shorter|easier|brief|detailed)|simpler|easier|more\s+details?|elaborate|continue|go\s+on|why\??|how\s+so\??|explain\s+(more|further|that|this|line\s+by\s+line|the\s+(first|second|third|last|above)(\s+one|\s+example)?)|give(\s+me)?\s+(an?\s+)?examples?|show\s+examples?|what\s+about\s+the\s+(first|second|third|next|last)(\s+one)?|can\s+you\s+(simplify|expand|clarify))[\s!.,?]*$/i;

const FOLLOW_UP_CONTAINS_RX =
  /\b(explain\s+line\s+by\s+line|make\s+it\s+simpler|what\s+about\s+the\s+(first|second|third)\s+(one|example)|give\s+(me\s+)?(an?\s+)?example\s+of\s+(that|this)|simplify\s+that)\b/i;

const CLARIFICATION_RX =
  /^(what\s+do\s+you\s+mean|didn'?t\s+(get|understand)|confused|huh\??|clarify(\s+please)?)[\s!.,?]*$/i;

export class IntentClassifier {
  /**
   * Classifies user query into granular intent, Mode A vs Mode B, required tools,
   * and whether an instant conversational fast-path applies.
   */
  classify(rawQuery = "", { role = "candidate", history = [] } = {}) {
    const query = String(rawQuery || "").trim();
    const lower = query.toLowerCase();
    const hasHistory = Array.isArray(history) && history.length > 0;

    // 1. Pure greeting fast checks
    if (PURE_GREETING_RX.test(lower)) {
      return {
        intent: INTENTS.GREETING,
        mode: "MODE_A_GENERAL",
        confidence: 0.99,
        fastPath: "greeting",
        needsTools: [],
        complexity: "fast",
      };
    }

    if (THANKS_RX.test(lower)) {
      return {
        intent: INTENTS.THANKS,
        mode: "MODE_A_GENERAL",
        confidence: 0.99,
        fastPath: "thanks",
        needsTools: [],
        complexity: "fast",
      };
    }

    if (GOODBYE_RX.test(lower)) {
      return {
        intent: INTENTS.GOODBYE,
        mode: "MODE_A_GENERAL",
        confidence: 0.99,
        fastPath: "goodbye",
        needsTools: [],
        complexity: "fast",
      };
    }

    if (CASUAL_IDENTITY_RX.test(lower)) {
      const isIdentity = /who\s+(are|r)\s+(you|u)|your\s+name/i.test(lower);
      return {
        intent: INTENTS.CASUAL_CONVERSATION,
        mode: "MODE_A_GENERAL",
        confidence: 0.96,
        fastPath: isIdentity ? "identity" : "how_are_you",
        needsTools: [],
        complexity: "fast",
      };
    }

    if (CAPABILITY_RX.test(lower)) {
      return {
        intent: INTENTS.CAPABILITY_QUERY,
        mode: "MODE_A_GENERAL",
        confidence: 0.96,
        fastPath: "capabilities",
        needsTools: [],
        complexity: "fast",
      };
    }

    // 2. Follow-up & Clarification resolution when multi-turn context exists
    if (CLARIFICATION_RX.test(lower)) {
      return {
        intent: INTENTS.CLARIFICATION,
        mode: "MODE_A_GENERAL",
        confidence: 0.9,
        fastPath: null,
        needsTools: [],
        complexity: "fast",
      };
    }

    if (hasHistory && (FOLLOW_UP_RX.test(lower) || FOLLOW_UP_CONTAINS_RX.test(lower))) {
      // Preserve Mode B tools only if prior conversation clearly focused on RESUMEIQ
      const recentText = history.slice(-4).map((h) => h.text || "").join(" ").toLowerCase();
      const priorResumeContext = /\b(ats|resume|job match|applicant|pipeline|interview prep|skill gap)\b/.test(recentText);
      return {
        intent: INTENTS.FOLLOW_UP,
        mode: priorResumeContext ? "MODE_B_RESUMEIQ" : "MODE_A_GENERAL",
        confidence: 0.92,
        fastPath: null,
        needsTools: priorResumeContext ? this.resolveContextualTools(recentText, role) : [],
        complexity: "balanced",
      };
    }

    // Check if query starts with "Hi, <actual request>" -> classify inner content!
    const leadMatch = query.match(LEADING_GREETING_RX);
    const evalText = (leadMatch ? leadMatch[4] : query).toLowerCase();

    // 3. Mode B — Explicit RESUMEIQ Domain Intents
    // Guard: ensure programming/general questions (e.g. "explain resumeable upload in JS" or "what is ATS in physics") don't falsely hijack
    if (
      /\b(analyze\s+my\s+resume|review\s+my\s+resume|my\s+resume|upload(ed)?\s+resume|resume\s+(score|audit|feedback|review|strengths|weakness))\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.RESUME_ANALYSIS,
        mode: "MODE_B_RESUMEIQ",
        confidence: 0.94,
        fastPath: null,
        needsTools: role === "hirer" ? ["get_authorized_jobs", "summarize_authorized_applicants"] : ["get_candidate_profile", "get_resume_analysis"],
        complexity: "balanced",
      };
    }

    if (
      /\b(ats\s+score|improve\s+(my\s+)?ats|ats\s+compatib|rewrite\s+(my\s+)?(resume|bullet|summary)|google\s+xyz|xyz\s+bullet|resume\s+rewrite|tailor\s+my\s+resume)\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.ATS_OPTIMIZATION,
        mode: "MODE_B_RESUMEIQ",
        confidence: 0.95,
        fastPath: null,
        needsTools: ["get_candidate_profile", "get_resume_analysis"],
        complexity: "balanced",
      };
    }

    if (
      /\b((find|show|get|recommend)\s+(me\s+)?(suitable|matching|relevant|open)?\s*jobs|jobs\s+(for\s+me|matching)|my\s+applications?|application\s+status|fit\s+for\s+(the\s+)?role)\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.JOB_MATCHING,
        mode: "MODE_B_RESUMEIQ",
        confidence: 0.94,
        fastPath: null,
        needsTools:
          role === "hirer"
            ? ["get_authorized_jobs", "summarize_authorized_applicants"]
            : ["get_candidate_profile", "find_matching_jobs", "get_application_status"],
        complexity: "balanced",
      };
    }

    if (
      /\b(my\s+skill\s+gap|skill\s+gap|career\s+roadmap|career\s+plan|my\s+career\s+goal|what\s+should\s+i\s+learn\s+(for|to\s+become))\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.CAREER_GUIDANCE,
        mode: "MODE_B_RESUMEIQ",
        confidence: 0.9,
        fastPath: null,
        needsTools: ["get_candidate_profile", "generate_skill_gap_and_roadmap"],
        complexity: "balanced",
      };
    }

    if (
      /\b(prepare\s+me\s+for\s+(an?\s+)?interview|interview\s+prep|mock\s+interview|interview\s+questions\s+for|evaluate\s+my\s+(interview\s+)?answer)\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.INTERVIEW_PREPARATION,
        mode: "MODE_B_RESUMEIQ",
        confidence: 0.92,
        fastPath: null,
        needsTools:
          role === "hirer"
            ? ["get_authorized_jobs", "generate_interview_questions"]
            : ["get_candidate_profile", "generate_interview_prep"],
        complexity: "balanced",
      };
    }

    if (
      role !== "candidate" &&
      /\b(applicants?|candidates?|pipeline|shortlist|compare\s+candidates|hiring\s+analytics|bottleneck|job\s+posting|job\s+description|requisition)\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.HIRING_ASSISTANCE,
        mode: "MODE_B_RESUMEIQ",
        confidence: 0.94,
        fastPath: null,
        needsTools: ["get_authorized_jobs", "summarize_authorized_applicants", "get_pipeline_diagnostics"],
        complexity: "balanced",
      };
    }

    // 4. Mode A — Programming, Technical, Writing, Education, General
    if (
      /\b(write\s+a\s+.*(program|script|code|function|class|query)|debug(\s+this)?|syntax|compile|algorithm|data\s+structure|arrays?|pointers?|recursion|python|javascript|typescript|java\b|c\+\+|\bc\s+program|rust|golang|sql|react|node\.js|numpy|pandas|regex|api\s+call|fix\s+(this|the)\s+(code|bug|error))\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.PROGRAMMING,
        mode: "MODE_A_GENERAL",
        confidence: 0.92,
        fastPath: null,
        needsTools: [],
        complexity: "balanced",
      };
    }

    if (
      /\b(artificial\s+intelligence|machine\s+learning|deep\s+learning|database|cloud\s+computing|docker|kubernetes|microservices?|distributed\s+system|http|tcp|oauth|jwt|encryption|system\s+design|llm|transformer|neural\s+network)\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.TECHNICAL_QUESTION,
        mode: "MODE_A_GENERAL",
        confidence: 0.88,
        fastPath: null,
        needsTools: [],
        complexity: "balanced",
      };
    }

    if (
      /\b(write\s+(me\s+)?(an?\s+)?(email|essay|letter|paragraph|summary|cover\s+letter|blog|post|message|bio)|summarize|paraphrase|proofread|brainstorm|draft\s+(an?\s+)?)\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.WRITING,
        mode: "MODE_A_GENERAL",
        confidence: 0.88,
        fastPath: null,
        needsTools: [],
        complexity: "balanced",
      };
    }

    if (
      /\b(explain|what\s+is|what\s+are|how\s+does|how\s+do|why\s+does|difference\s+between|teach\s+me|learn\s+|examples?\s+of)\b/i.test(
        evalText
      )
    ) {
      return {
        intent: INTENTS.EDUCATION,
        mode: "MODE_A_GENERAL",
        confidence: 0.84,
        fastPath: null,
        needsTools: [],
        complexity: "fast",
      };
    }

    // Default safe fallback -> Mode A General Conversational AI (never blocks or forces resume context)
    return {
      intent: INTENTS.GENERAL_QUESTION,
      mode: "MODE_A_GENERAL",
      confidence: 0.75,
      fastPath: null,
      needsTools: [],
      complexity: "balanced",
    };
  }

  resolveContextualTools(priorText = "", role = "candidate") {
    if (role !== "candidate") {
      return ["get_authorized_jobs", "summarize_authorized_applicants", "get_pipeline_diagnostics"];
    }
    const tools = ["get_candidate_profile"];
    if (/\b(ats|resume|audit|rewrite)\b/.test(priorText)) tools.push("get_resume_analysis");
    if (/\b(job|match|application)\b/.test(priorText)) tools.push("find_matching_jobs");
    if (/\b(skill gap|roadmap|learn)\b/.test(priorText)) tools.push("generate_skill_gap_and_roadmap");
    return tools;
  }
}

export const intentClassifier = new IntentClassifier();
