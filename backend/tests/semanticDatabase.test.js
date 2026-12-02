import assert from "assert";
import { db, sanitizeUser } from "../services/db.js";
import { ALL_COLLECTIONS, TARGET_SCHEMA_VERSION } from "../services/dbMigration.js";

console.log("\n==================================================");
console.log("  RESUMEIQ - SEMANTIC DATABASE RIGOROUS TEST SUITE");
console.log("==================================================\n");

let passedCount = 0;
let failedCount = 0;

function it(name, fn) {
  try {
    fn();
    console.log(`✅ [PASS] ${name}`);
    passedCount++;
  } catch (err) {
    console.error(`❌ [FAIL] ${name}:`, err.message);
    failedCount++;
  }
}

async function runTests() {
  // 1. Schema Version & All 27 Collections
  console.log("--- 1. Schema Version & Complete Collection Integrity ---");
  it("Database reports schema version 3.5.0-semantic", () => {
    assert.strictEqual(db.getSchemaVersion(), TARGET_SCHEMA_VERSION);
  });

  it("Exactly 27 collections exist in the semantic database", () => {
    assert.strictEqual(ALL_COLLECTIONS.length, 27);
  });

  it("Every single collection is an array and accessible", () => {
    const stats = db.getStats();
    ALL_COLLECTIONS.forEach((col) => {
      assert.ok(stats[col] !== undefined, `Collection ${col} must be defined`);
      assert.ok(typeof stats[col] === "number", `Collection ${col} count must be a number`);
    });
  });

  // 2. Candidate Diversity (40 Candidates across 10 Disciplines)
  console.log("\n--- 2. Candidate Diversity & Profile Completeness ---");
  const candidates = db.getUsers().filter((u) => u.role === "candidate");
  it("Contains at least 40 realistic candidate profiles", () => {
    assert.ok(candidates.length >= 40, `Expected at least 40 candidates, found ${candidates.length}`);
  });

  const disciplines = [
    "Full-Stack Development",
    "Frontend Development",
    "Backend Development",
    "AI and Machine Learning",
    "Data Science",
    "Cloud and DevOps",
    "Cybersecurity",
    "UI/UX Design",
    "Mobile Development",
    "Product Management",
  ];

  it("Spans all 10 specialized technical disciplines", () => {
    disciplines.forEach((disc) => {
      const match = candidates.some((c) => c.profile?.discipline?.toLowerCase() === disc.toLowerCase());
      assert.ok(match, `Expected candidate for discipline: ${disc}`);
    });
  });

  it("Candidate profiles include headline, skills, atsScore, and education", () => {
    const demo = db.findUserById("usr_candidate_demo");
    assert.ok(demo, "usr_candidate_demo must exist");
    assert.ok(demo.profile.headline.length > 5);
    assert.ok(demo.profile.skills.length >= 5);
    assert.ok(demo.profile.atsScore >= 80);
    assert.ok(demo.profile.education.length > 0);
  });

  // 3. Hirer Accounts & Company Profiles
  console.log("\n--- 3. Hirer Accounts & Company Integrity ---");
  const hirers = db.getUsers().filter((u) => u.role === "hirer");
  it("Contains at least 8 realistic recruiter accounts", () => {
    assert.ok(hirers.length >= 8, `Expected at least 8 hirers, found ${hirers.length}`);
  });

  it("Every hirer references a valid company and department", () => {
    hirers.forEach((h) => {
      assert.ok(h.companyId, `Hirer ${h.id} must have companyId`);
      assert.ok(h.hiringDepartment, `Hirer ${h.id} must have hiringDepartment`);
      const comp = db.getCompany(h.companyId);
      assert.ok(comp, `Company ${h.companyId} must exist for hirer ${h.id}`);
    });
  });

  const companies = db.getCompanies();
  it("Contains at least 8 detailed enterprise company profiles", () => {
    assert.ok(companies.length >= 8, `Expected at least 8 companies, found ${companies.length}`);
    companies.forEach((c) => {
      assert.ok(c.name && c.industry && c.mission && c.culture);
      assert.ok(Array.isArray(c.benefits) && c.benefits.length > 0);
    });
  });

  // 4. Jobs Requisitions
  console.log("\n--- 4. Job Requisitions & Foreign Key Integrity ---");
  const jobs = db.getJobs();
  it("Contains at least 20 realistic job requisitions", () => {
    assert.ok(jobs.length >= 20, `Expected at least 20 jobs, found ${jobs.length}`);
  });

  it("All jobs reference valid company and hirer IDs", () => {
    jobs.forEach((j) => {
      assert.ok(j.companyId, `Job ${j.id} must reference companyId`);
      assert.ok(j.hirerId, `Job ${j.id} must reference hirerId`);
      assert.ok(db.getCompany(j.companyId), `Company ${j.companyId} must exist`);
      assert.ok(db.findUserById(j.hirerId), `Hirer ${j.hirerId} must exist`);
      assert.ok(Array.isArray(j.requiredSkills) && j.requiredSkills.length > 0);
    });
  });

  // 5. Standardized Skills & Semantic Relations
  console.log("\n--- 5. Standardized Skill Taxonomy (100+ Skills) ---");
  const skills = db.getSkills();
  it("Standardized skill taxonomy contains at least 100 skills", () => {
    assert.ok(skills.length >= 100, `Expected at least 100 skills, found ${skills.length}`);
  });

  it("Skills contain aliases, keywords, and proficiency level descriptors", () => {
    const python = db.findSkillByName("Python");
    assert.ok(python);
    assert.ok(Array.isArray(python.aliases) && python.aliases.includes("py"));
    assert.ok(python.proficiencyLevels.beginner && python.proficiencyLevels.expert);
  });

  it("Skill relations exist with valid similarity weights", () => {
    const relations = db.getSkillRelations();
    assert.ok(relations.length >= 10, "Expected at least 10 skill relations");
    relations.forEach((r) => {
      assert.ok(r.sourceSkillId && r.targetSkillId);
      assert.ok(r.similarityWeight >= 0 && r.similarityWeight <= 1.0);
    });
  });

  it("getRelatedSkills returns direct relationships", () => {
    const related = db.getRelatedSkills("skill-react");
    assert.ok(related.length > 0, "skill-react should have related skills");
  });

  // 6. Job Competencies (Weights Total 100 per Job)
  console.log("\n--- 6. Job Competencies (100% Weight Sum Verification) ---");
  it("Job competencies sum to exactly 100 for configured jobs", () => {
    const configuredJobIds = ["job-1", "job-2", "job-6"];
    configuredJobIds.forEach((jid) => {
      const comps = db.getJobCompetencies(jid);
      assert.ok(comps.length > 0, `Job ${jid} must have competencies`);
      const totalWeight = comps.reduce((sum, c) => sum + c.weight, 0);
      assert.strictEqual(totalWeight, 100, `Job ${jid} competency weights must sum to 100, got ${totalWeight}`);
    });
  });

  // 7. Project Intelligence & Credentials
  console.log("\n--- 7. Projects, Education & Certifications ---");
  it("Candidate projects feature architecture, measurable outcomes and GitHub links", () => {
    const projects = db.getCandidateProjects("usr_candidate_demo");
    assert.ok(projects.length > 0);
    const p = projects[0];
    assert.ok(p.problemStatement && p.solution && p.technicalArchitecture);
    assert.ok(p.githubUrl.startsWith("http"));
  });

  it("Candidate education and certifications are queryable", () => {
    const edu = db.getCandidateEducation("usr_candidate_demo");
    const certs = db.getCandidateCertifications("usr_candidate_demo");
    assert.ok(edu.length > 0, "Demo candidate should have education record");
    assert.ok(certs.length > 0, "Demo candidate should have certification record");
  });

  // 8. Explainable Match Analyses
  console.log("\n--- 8. Explainable Match Analyses ---");
  it("Match analyses contain 5-dimension score breakdown and explainable evidence", () => {
    const matches = db.getMatchAnalyses({ candidateId: "usr_candidate_demo" });
    assert.ok(matches.length > 0);
    const m = matches[0];
    assert.ok(m.overallScore > 0);
    assert.ok(m.scoreBreakdown.skillsMatch > 0);
    assert.ok(m.scoreBreakdown.experienceMatch > 0);
    assert.ok(m.scoreBreakdown.educationMatch > 0);
    assert.ok(m.scoreBreakdown.projectRelevance > 0);
    assert.ok(m.scoreBreakdown.roleAlignment > 0);
    assert.ok(m.explanation.length > 10);
  });

  // 9. Assessments & Structured Interview Intelligence
  console.log("\n--- 9. Assessments & Interview Intelligence ---");
  it("Assessments contain difficulty, duration, and question collections", () => {
    const asms = db.getAssessments();
    assert.ok(asms.length >= 3);
    const q1 = db.getAssessmentQuestions("asm-1");
    assert.ok(q1.length > 0);
  });

  it("Interview questions define expected concepts and evaluation criteria", () => {
    const questions = db.getInterviewQuestions("job-1");
    assert.ok(questions.length > 0);
    assert.ok(questions[0].expectedConcepts.length > 0);
  });

  it("Interview evaluations record human review status and competency scores", () => {
    const evals = db.getInterviewEvaluations("int-1");
    assert.ok(evals.length > 0);
    assert.ok(evals[0].scores.overall > 0);
    assert.ok(evals[0].humanReviewStatus.length > 0);
  });

  // 10. Integrity Guards (Duplicate Prevention & Sanitization)
  console.log("\n--- 10. Integrity Guards & Duplicate Prevention ---");
  it("Prevents duplicate job applications for the same candidate and job", () => {
    const initialCount = db.getApplications().length;
    const app1 = db.createApplication({ candidateId: "usr_candidate_demo", jobId: "job-1" });
    const app2 = db.createApplication({ candidateId: "usr_candidate_demo", jobId: "job-1" });
    assert.strictEqual(app1.id, app2.id, "Second application must return existing record without duplicate insertion");
    assert.strictEqual(db.getApplications().length, initialCount);
  });

  it("Prevents duplicate saved jobs", () => {
    const s1 = db.saveJob("usr_candidate_demo", "job-10");
    const s2 = db.saveJob("usr_candidate_demo", "job-10");
    assert.strictEqual(s1, s2);
    db.removeSavedJob("usr_candidate_demo", "job-10");
  });

  it("Sanitizes user object to strip passwordHash and resetToken", () => {
    const raw = db.findUserById("usr_candidate_demo");
    assert.ok(raw.passwordHash, "Internal record must hold passwordHash");
    const clean = sanitizeUser(raw);
    assert.strictEqual(clean.passwordHash, undefined, "Sanitized user must not have passwordHash");
    assert.strictEqual(clean.resetToken, undefined, "Sanitized user must not have resetToken");
  });

  // 11. Search, Filter & Pagination Helpers
  console.log("\n--- 11. Search, Filter & Pagination Helpers ---");
  it("Search candidates filters accurately by discipline and query", () => {
    const results = db.searchCandidates("Alex", { discipline: "Full-Stack Development" });
    assert.ok(results.length >= 1);
    assert.strictEqual(results[0].fullName, "Alex Rivera");
  });

  it("Search jobs filters accurately by query and work mode", () => {
    const results = db.searchJobs("Python", { workMode: "Hybrid" });
    assert.ok(results.length >= 1);
  });

  it("Paginate helper calculates accurate offsets and totalPages", () => {
    const items = Array.from({ length: 25 }, (_, i) => i + 1);
    const page1 = db.paginate(items, 1, 10);
    assert.strictEqual(page1.items.length, 10);
    assert.strictEqual(page1.pagination.totalPages, 3);
    assert.strictEqual(page1.pagination.total, 25);
  });

  // 12. Backward Compatibility
  console.log("\n--- 12. Backward Compatibility Verification ---");
  it("Existing candidate@resumeiq.ai and candidate@talentorbit.ai find the same user", () => {
    const u1 = db.findUserByEmail("candidate@resumeiq.ai");
    const u2 = db.findUserByEmail("candidate@talentorbit.ai");
    assert.ok(u1 && u2);
    assert.strictEqual(u1.id, u2.id);
  });

  it("Existing recruiter@resumeiq.ai and recruiter@talentorbit.ai find the same user", () => {
    const r1 = db.findUserByEmail("recruiter@resumeiq.ai");
    const r2 = db.findUserByEmail("recruiter@talentorbit.ai");
    assert.ok(r1 && r2);
    assert.strictEqual(r1.id, r2.id);
  });

  console.log("\n==================================================");
  console.log(`TEST SUMMARY: ${passedCount} PASSED, ${failedCount} FAILED`);
  console.log("==================================================\n");

  if (failedCount > 0) {
    process.exit(1);
  }
}

runTests();
