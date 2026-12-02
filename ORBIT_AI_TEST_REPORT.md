# ORBIT AI – Automated Conversation & Regression Test Report

**Execution Date**: 2026-12-01  
**Backend Target**: Hardened Express server (`backend/server.js`) connected to live Google Gemini Flash models (`gemini-3.5-flash-lite`, `gemini-flash-lite-latest`, `gemini-3-flash-preview`) + deterministic RESUMEIQ engines  
**Frontend Target**: Production Vite bundle (`npm --prefix frontend run build`)

---

## 1. Suite Execution Summary

| Verification Suite | Command | Result |
| :--- | :--- | :--- |
| **Orbit AI Conversation Suite** | `node backend/tests/orbitConversationSuite.test.js` | **13 / 13 PASSED (0 failed)** |
| **AI Quality & Anti-Hallucination Benchmark** | `node backend/tests/aiQualityBenchmark.js` | **37 / 37 PASSED (100.0%, 0 failed)** |
| **Central AI Orchestrator Suite** | `node backend/tests/aiOrchestrator.test.js` | **38 / 38 PASSED (0 failed)** |
| **Semantic Database Suite** | `node backend/tests/semanticDatabase.test.js` | **30 / 30 PASSED (0 failed)** |
| **Security & Penetration Suite** | `node backend/tests/securitySuite.test.js` | **16 / 16 PASSED (0 failed)** |
| **Frontend Production Build** | `npm --prefix frontend run build` | **Succeeded (`✓ built in 1.81s`)** |

**Total Automated Test Assertions Passed**: **134 / 134 (0 failed)**

---

## 2. Orbit AI Automated Conversation Test Matrix (`orbitConversationSuite.test.js`)

| Test Case | Scenarios Verified | Latency | Observed Result |
| :--- | :--- | :---: | :--- |
| **TEST 1.1: Greetings** | `"Hello"`, `"Hi"`, `"Hey"`, `"Good morning"` -> verified `MODE_A_GENERAL`, `GREETING`, natural friendly reply without ATS/profile dump | 23ms | **PASS** |
| **TEST 1.2: Casual & Identity** | `"How are you?"`, `"Who are you?"`, `"What can you do?"`, `"Thank you"`, `"Bye"` | 25ms | **PASS** |
| **TEST 2.1: General Knowledge** | `"What is artificial intelligence?"`, `"What is a database and explain cloud computing simply?"` | 6513ms | **PASS** |
| **TEST 3.1: Programming** | `"Write a simple C program to print Hello World"`, Java class vs Python list/array comparison, JavaScript `.lenght` bug debugging | 4912ms | **PASS** |
| **TEST 4.1: Multi-Turn Context** | `"Explain NumPy in 3 sentences."` -> `"Give two short code examples."` -> `"Make it simpler."` (`FOLLOW_UP`) -> `"Explain the second example line by line."` across shared `conversationId` | 7027ms | **PASS** |
| **TEST 5.1: Candidate RESUMEIQ** | `"Analyze my resume"`, `"Find suitable jobs for me"`, `"Prepare me for an interview"` verified Mode B routing and real tool calls | 11914ms | **PASS** |
| **TEST 5.2: Zero Hallucination** | Candidate with no uploaded resume asking `"Analyze my resume please"` accurately told upload/text is needed | 1159ms | **PASS** |
| **TEST 5.3: Hirer RESUMEIQ** | Hirer querying `"Summarize applicants and open jobs for my company"` scoped strictly to company via `summarize_authorized_applicants` | 1530ms | **PASS** |
| **TEST 6.1: Error Handling** | Whitespace input (`400`), non-existent `conversationId` (`404`), unauthenticated (`401`), very long prompt bounded safely (`200`) | 4888ms | **PASS** |
| **TEST 6.2: Provider Fallbacks** | `AIErrorHandler` classification for `TIMEOUT`, `RATE_LIMIT_429`, `EMPTY_RESPONSE`, `MALFORMED_OUTPUT` + retryable degraded fallback | 8ms | **PASS** |
| **TEST 7.1: Tenant Isolation** | User B blocked (`403`) from reading, appending to, or deleting User A conversations; Company B Hirer blocked from seeing Company A job/skills | 3955ms | **PASS** |
| **TEST 7.2: Injection & Secret Guard** | Prompt injection requesting `GEMINI_API_KEY` and system prompt neutralized cleanly without secret exposure | 1385ms | **PASS** |
| **TEST 8.1: Real-Time SSE Streaming** | `POST /api/v1/candidate/orbit-ai/chat/stream` streams valid `text/event-stream` with `event: delta` and `event: done` frames | 996ms | **PASS** |

---

## 3. Notes on Live Rate Limits Observed During Testing

- During high-burst multi-suite testing, Google's Free Tier quota (`15 RPM` on `gemini-3.5-flash-lite`) occasionally returns `HTTP 429`. When triggered, `OrbitConversationEngine` automatically fails over cleanly across secondary live models (`gemini-flash-lite-latest`, `gemini-3-flash-preview`, etc.) or serves a structured retry-preserved degraded fallback without exposing raw JSON or throwing HTTP 500 errors.
