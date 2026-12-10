# Haven — Judgment-Free Emotional Check-In Companion
## Business Requirements Document (BRD)

| Field | Value |
|---|---|
| Document Owner | Phuc Pham (Business Analyst / QA) |
| Version | 0.1 (Draft) |
| Status | Draft — for review |
| Project Type | Personal portfolio project (fictional product, real methodology) |

---

## 1. Executive Summary

Haven is a lightweight web-based conversational companion designed to give people a private, non-judgmental space to talk through their emotions. It is **not** a therapy or diagnostic tool. Its purpose is to lower the barrier to emotional expression for people who currently have no safe outlet, while responsibly directing anyone showing signs of crisis toward real professional help.

This document defines the business problem, scope, users, and requirements for Haven, following the same BA methodology used in the UPH Transit Payment case study (problem framing → scope boundary → REQ/NFR breakdown → business rules → RTM/test coverage).

---

## 2. Background & Problem Statement

### 2.1 The problem

Three converging pain points define the need for Haven:

1. **Need for connection without judgment.** Many people want to talk through what they're feeling but hesitate to do so with people close to them, fearing they'll be judged, pitied, or seen differently afterward.
2. **Social stigma around mental health.** In many cultures and social circles, admitting to struggling emotionally is still stigmatized. This stigma stops people from reaching out at all — not just to professionals, but even informally to friends or family.
3. **Lack of a dedicated space.** General messaging apps, social media, and forums are not built for this. There is no low-friction, always-available, dedicated space where someone can simply put their feelings into words without an audience, a social cost, or a commitment (like booking a therapist).

### 2.2 Why this matters (business case, framed as a real product would be)

Unaddressed emotional distress compounds over time and is strongly correlated with worse outcomes when people delay seeking any kind of support. A tool that lowers the *first* barrier — simply saying the thing out loud, to something that won't judge — can act as a bridge toward healthier coping and, where needed, toward real professional care.

### 2.3 What Haven is *not*

This is the most important section of this document and drives most of the scope and NFR decisions below.

> Haven is **not** a licensed therapist, does **not** diagnose any condition, does **not** provide medical or clinical advice, and is **not** a substitute for professional mental health care. Haven's role is to listen, reflect, and — when appropriate — point toward real help.

---

## 3. Business Objectives

| ID | Objective |
|---|---|
| OBJ-01 | Give users a private, always-available space to express emotions without fear of social judgment |
| OBJ-02 | Reduce the "first step" friction that stops people from articulating what they're feeling |
| OBJ-03 | Detect signs of crisis and reliably redirect the user to real, verified support resources |
| OBJ-04 | Never present itself as, or be mistaken for, a clinical or diagnostic service |
| OBJ-05 | Protect user privacy given the sensitivity of the data being shared |

---

## 4. Target Users / Personas

### Persona 1 — "The Quiet Processor" (primary)
- Early-to-mid 20s, has a normal support network but doesn't want to "burden" friends or family with feelings.
- Wants to think out loud, not receive advice.
- Would never book a therapist for what feels like "not a big deal," even though it adds up.

### Persona 2 — "The Stigma-Avoidant"
- Comes from a family/cultural background where discussing emotions or mental health is seen as weakness or shameful.
- Actively hides emotional struggles from people who know them.
- Needs anonymity to be willing to engage at all.

### Persona 3 — "The Late-Night Overthinker"
- Emotional spikes happen outside business hours (11pm–3am), when no one else is available and professional services are closed.
- Needs immediate, low-commitment access — not a booking system.

---

## 5. Scope

### 5.1 In Scope

- Conversational check-in interface (text-based chat)
- Reflective, non-directive listening style (not advice-giving)
- Mood/emotion logging over time (local to the user)
- Crisis-language detection with escalation to real hotline resources
- Clear, persistent disclaimers about what the product is and isn't
- Session history stored locally on the user's device only

### 5.2 Out of Scope

- Clinical diagnosis of any mental health condition
- Treatment planning or therapeutic intervention
- Medication guidance of any kind
- Any feature that could substitute for licensed care (e.g. "treatment plans," "diagnosis reports")
- Human-in-the-loop moderation (this is a solo portfolio project; no real crisis response team exists behind it)
- Multi-user / social features (this is intentionally 1:1, private, non-social — that's the point)

### 5.3 Explicit disclaimer requirement

Because this is a portfolio project and not a real deployed service with a safety team behind it, the live demo (if deployed) must carry a visible disclaimer that it is a **student/portfolio demonstration**, not a real support service, in addition to the in-product mental-health disclaimers described in NFR-02 below.

---

## 6. Stakeholders (fictional, for case-study realism)

| Role | Interest |
|---|---|
| Product Owner | Wants a product that genuinely helps without overstepping into clinical territory |
| Users (personas above) | Want privacy, no judgment, and to feel heard |
| Legal/Compliance (fictional) | Wants clear boundaries so the product cannot be mistaken for a medical device or service |
| Crisis/Safety advisor (fictional) | Wants reliable, conservative crisis detection — false negatives are unacceptable |

---

## 7. Assumptions & Constraints

- A1: Users are 18+ (product is not designed or tested for minors; see Section 9 business rules)
- A2: No real clinical backend exists — crisis escalation means *surfacing real hotline information*, not connecting to a real human responder
- A3: Underlying conversational engine is an LLM (e.g. Claude API) with a tightly scoped system prompt
- A4: Deployment target is a static frontend (GitHub Pages) with a serverless backend function for the LLM call
- C1: No conversation content should be persisted server-side, to minimize sensitive data exposure
- C2: The product must degrade safely — if crisis detection is uncertain, it must err toward showing support resources rather than staying silent

---

## 8. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| REQ-CHAT-01 | The system shall allow a user to start a free-text conversation without any account creation or login | Must |
| REQ-CHAT-02 | The system shall respond in a reflective, non-directive, non-judgmental tone (validate, reflect, ask open questions) | Must |
| REQ-CHAT-03 | The system shall never provide medical/clinical advice, diagnosis, or treatment recommendations | Must |
| REQ-CHAT-04 | The system shall log a simple mood/emotion tag per session, stored locally on the user's device | Should |
| REQ-CHAT-05 | The system shall detect language patterns associated with crisis or self-harm risk before generating a conversational response | Must |
| REQ-CHAT-06 | When crisis-risk language is detected, the system shall interrupt normal conversation flow and present verified crisis hotline resources | Must |
| REQ-CHAT-07 | The system shall display a persistent, dismissible disclaimer on first use, and a non-dismissible footer reminder, stating it is not a substitute for professional care | Must |
| REQ-CHAT-08 | The system shall allow the user to clear their local session history at any time | Should |
| REQ-CHAT-09 | The system shall provide a visible, one-click link to professional resources at all times (not only during crisis detection) | Should |

---

## 9. Business Rules (Crisis Escalation Logic)

This is the highest-risk area of the product and needs explicit, auditable rules rather than "the LLM will handle it."

| ID | Rule |
|---|---|
| BR-01 | Crisis-language detection shall run as a **rule/keyword-based pre-check** before any message is sent to the LLM, not rely solely on the LLM's own judgment |
| BR-02 | If the pre-check flags crisis risk, the system bypasses normal LLM conversation for that turn and shows hotline resources first |
| BR-03 | The system shall favor **false positives over false negatives** — i.e., it is acceptable to occasionally surface resources when not strictly needed, but unacceptable to miss a genuine risk signal |
| BR-04 | The LLM system prompt shall explicitly forbid diagnostic language, medical advice, and clinical claims, regardless of how the user phrases their request |
| BR-05 | Crisis resource information shown to the user must reference real, currently accurate hotline services (e.g., Lifeline Australia 13 11 14) and must not be hallucinated by the LLM |

---

## 10. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Privacy | No conversation content is persisted on any server; all history stays client-side (localStorage/IndexedDB) |
| NFR-02 | Safety/Trust | Disclaimer content must be shown before first message is sent, and remain accessible at all times |
| NFR-03 | Availability | As a static-hosted app with serverless backend, target 99%+ uptime dependent on hosting provider SLA |
| NFR-04 | Performance | Chat response latency under 5 seconds for non-crisis messages |
| NFR-05 | Accessibility | Interface meets WCAG 2.1 AA basics (contrast, keyboard navigation, readable font sizing) |
| NFR-06 | Data minimization | No collection of personally identifiable information (no account, no email, no name required) |
| NFR-07 | Auditability | Crisis-detection keyword list and escalation logic must be documented and version-controlled (for case-study transparency) |

---

## 11. Success Metrics (fictional KPIs, for case-study realism)

| Metric | Target |
|---|---|
| Session completion rate (user sends ≥1 message) | Baseline for engagement |
| Crisis-detection recall (in test suite, not real users) | 100% on documented test phrase bank |
| Crisis-detection false-positive rate (in test suite) | Monitored but deprioritized vs. recall |
| Disclaimer acknowledgment rate | 100% (must be shown before first send) |

---

## 12. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| LLM produces advice that sounds clinical/diagnostic | System prompt constraints + NFR-04-style response review in QA test pack |
| Crisis keyword list misses a real risk phrase (false negative) | Conservative, continuously expanded keyword bank; err toward over-triggering |
| Users mistake this portfolio demo for a real support service | Mandatory non-dismissible disclaimer + demo-only banner |
| Sensitive data exposure | No server-side persistence; local-only storage |

---

## 13. Glossary

| Term | Definition |
|---|---|
| Crisis-risk language | User input containing patterns associated with self-harm, suicidal ideation, or acute distress |
| Escalation flow | The conversational branch triggered when crisis-risk language is detected, surfacing hotline resources instead of normal chat |
| Reflective listening | A conversational style that mirrors and validates what the user says rather than giving directive advice |

---

*Next document in this case study: Sequence diagrams for (1) Normal Conversation Flow, (2) Crisis Escalation Flow, followed by the RTM and QA test case pack.*
