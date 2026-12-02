/**
 * FeedbackEngine.js
 * Captures structured user feedback on AI responses for continuous quality evaluation
 * without ever training on private user documents.
 */

export const ALLOWED_FEEDBACK_RATINGS = [
  "helpful",
  "not_helpful",
  "incorrect",
  "irrelevant",
  "missing_information",
  "too_generic",
];

export class FeedbackEngine {
  constructor() {
    this.dbService = null;
    this.inMemoryFeedback = [];
  }

  setDbService(db) {
    this.dbService = db;
  }

  recordFeedback({
    userId,
    role = "candidate",
    task = "unknown",
    rating = "helpful",
    promptVersion = "3.0.0",
    scoringVersion = "ats-v2.1.0",
    targetId = null,
    comment = "",
    consentForAggregateReview = false,
  }) {
    if (!ALLOWED_FEEDBACK_RATINGS.includes(rating)) {
      throw new Error(`Invalid feedback rating "${rating}". Allowed: ${ALLOWED_FEEDBACK_RATINGS.join(", ")}`);
    }

    const entry = {
      id: `aifb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      userId,
      role,
      task,
      rating,
      promptVersion,
      scoringVersion,
      targetId,
      comment: String(comment || "").slice(0, 500),
      // Never store raw private documents; metadata-only aggregate review signal
      consentForAggregateReview: Boolean(consentForAggregateReview),
    };

    this.inMemoryFeedback.unshift(entry);
    if (this.inMemoryFeedback.length > 500) this.inMemoryFeedback.pop();

    try {
      if (this.dbService && typeof this.dbService.saveAIFeedback === "function") {
        this.dbService.saveAIFeedback(entry);
      }
    } catch (err) {
      console.warn("[FeedbackEngine] Non-blocking persistence warning:", err.message);
    }

    return entry;
  }

  getAllFeedback() {
    if (this.dbService && typeof this.dbService.getAIFeedback === "function") {
      const persisted = this.dbService.getAIFeedback();
      if (persisted && persisted.length > 0) return persisted;
    }
    return this.inMemoryFeedback;
  }

  getFeedbackAnalytics() {
    const items = this.getAllFeedback();
    const total = items.length;
    if (total === 0) {
      return {
        totalFeedback: 0,
        satisfactionRate: "N/A",
        hallucinationReports: 0,
        byRating: {},
        weakTasks: [],
      };
    }

    const byRating = {};
    const byTask = {};
    let helpfulCount = 0;
    let hallucinationReports = 0;

    for (const item of items) {
      byRating[item.rating] = (byRating[item.rating] || 0) + 1;
      if (item.rating === "helpful") helpfulCount++;
      if (item.rating === "incorrect") hallucinationReports++;

      if (!byTask[item.task]) {
        byTask[item.task] = { task: item.task, total: 0, helpful: 0, negative: 0 };
      }
      byTask[item.task].total++;
      if (item.rating === "helpful") byTask[item.task].helpful++;
      else byTask[item.task].negative++;
    }

    const weakTasks = Object.values(byTask)
      .filter((t) => t.negative > 0)
      .map((t) => ({
        ...t,
        satisfactionPct: Math.round((t.helpful / t.total) * 100),
      }))
      .sort((a, b) => a.satisfactionPct - b.satisfactionPct);

    return {
      totalFeedback: total,
      satisfactionRate: `${Math.round((helpfulCount / total) * 100)}%`,
      hallucinationReports,
      byRating,
      weakTasks,
    };
  }
}

export const feedbackEngine = new FeedbackEngine();
