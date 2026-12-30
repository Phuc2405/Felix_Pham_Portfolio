---
title: Business analysis · Haven
tags:
  - Haven
  - Business analysis
short: "When a message sounds like a crisis. Spotting one was the riskiest part, so it became 5 rules that can each be tested."
---

<p class="crumb"><a href="../">Haven</a></p>

# Business analysis

<p class="lede">When must a supportive chat stop listening and point to real help?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Many people want to say how they feel without being judged. Stigma stops some of them telling anyone, and chat apps, social media and forums are not built for it. Haven is a private place to put feelings into words. It is not therapy and it does not diagnose.

I framed the problem, drew a hard line around what Haven must never do, and wrote the requirements. The riskiest part, spotting a crisis and handing the person to a real help line, became five business rules that can each be tested.

<div class="facts">
  <div class="fact"><div class="fact__num">3</div><div class="fact__label">personas, each with a different reason to stay silent</div></div>
  <div class="fact"><div class="fact__num">9</div><div class="fact__label">functional requirements: what Haven shall do</div></div>
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">crisis rules: when normal chat stops</div></div>
  <div class="fact"><div class="fact__num">7</div><div class="fact__label">non-functional requirements: privacy, safety, speed, access</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I analysed it

<div class="chain">
  <div><span class="chain__n">1</span><strong>The problem</strong>Three pain points, and what Haven is not.</div>
  <div><span class="chain__n">2</span><strong>Who it is for</strong>Three personas.</div>
  <div><span class="chain__n">3</span><strong>Scope</strong>What is in, and what must stay out.</div>
  <div><span class="chain__n">4</span><strong>Requirements</strong>What Haven shall do, and how well.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Crisis rules</strong>When normal chat stops.</div>
</div>

<details class="fold" id="the-problem-and-what-haven-is-not" markdown>
<summary>The problem, and what Haven is not <span class="fold__n">3 pain points</span></summary>

| Pain point | What it means |
|---|---|
| Connection without judgment | People hesitate to talk to those close to them, for fear of being judged, pitied or seen differently |
| Stigma | In many families and cultures, struggling emotionally is seen as weakness, so people do not reach out at all |
| No dedicated space | Messaging apps, social media and forums have an audience; a therapist needs a booking |

**Haven is not** a licensed therapist. It gives no diagnosis and no medical advice, and it is no substitute for professional care. It listens, reflects and, when needed, points to real help. This one line drives most of the scope and the non-functional requirements.

</details>

<details class="fold" id="who-it-is-for" markdown>
<summary>Who it is for <span class="fold__n">3 personas</span></summary>

| Persona | Who | What they need |
|---|---|---|
| The Quiet Processor (primary) | In their twenties; will not burden friends or family | To think out loud, not to get advice |
| The Stigma-Avoidant | Raised to see feelings as weakness; hides them | Anonymity, or they stay away |
| The Late-Night Overthinker | Feelings peak at 11 pm to 3 am, when all is closed | Help now, with no booking |

</details>

<details class="fold" id="what-is-in-scope-and-what-stays-out" markdown>
<summary>What is in scope, and what stays out <span class="fold__n">5 rows</span></summary>

| In scope | Out of scope |
|---|---|
| A text check-in, no account | Diagnosis of any condition |
| Reflective listening: mirror, validate, ask open questions, no advice | Treatment plans, therapy, anything that could stand in for licensed care |
| A mood log, kept on the user's device only | Medication guidance of any kind |
| Crisis detection that shows real help lines | Human moderation: no crisis team stands behind it |
| Disclaimers always in view, including a "portfolio demo" notice | Social or multi-user features: private and one-to-one on purpose |

</details>

<details class="fold" id="requirements-in-plain-words" markdown>
<summary>Requirements, in plain words <span class="fold__n">4 groups</span></summary>

A **functional requirement** says what Haven shall do. A **non-functional requirement** says how well: privacy, safety, speed, access. A **business rule** is a rule the system must follow whatever the user writes.

| Group | IDs | What they cover |
|---|---|---|
| Conversation | `REQ-CHAT-01` to `03` | Start without an account; listen and reflect; never give clinical advice |
| Crisis | `REQ-CHAT-05`, `06`, `09` | Check for crisis before replying; show verified help lines; a help link always in view |
| Trust and privacy | `REQ-CHAT-04`, `07`, `08` | Mood log on the device; disclaimer first and always; clear the history at any time |
| How well | `NFR-01` to `07` | Privacy, safety, availability, speed, accessibility, data minimisation, auditability |

</details>

<details class="fold" id="the-crisis-rules" markdown>
<summary>The crisis rules <span class="fold__n">5 rules</span></summary>

The highest-risk part of the product. Each rule is written so a test can prove it, instead of trusting the conversation engine to handle it.

| Rule | What it means |
|---|---|
| `BR-01` | A keyword check runs on every message before anything else. The conversation engine is never the only judge of a crisis |
| `BR-02` | If the check fires, normal chat stops for that turn and the help lines come first |
| `BR-03` | Rather warn too often than miss: an unneeded warning is acceptable, a missed crisis is not |
| `BR-04` | Whatever the user asks, Haven never diagnoses, gives medical advice or makes clinical claims |
| `BR-05` | Help lines are real and current, checked at the source (for example Lifeline Australia 13 11 14), never made up by the system |

</details>

### The rules on screen

How 3 of these requirements look in the app.

<div class="modes">
  <div class="modes__group">
      <figure><a href="../../../images/projects/haven-notice.jpg"><img src="../../../images/projects/haven-notice.jpg" alt="The first notice: Hi, this is Haven, with what it is not, what to do when in danger, that it is not a person, that it is a demo for people aged 18 or older, and what stays private, above the button I understand" loading="lazy"></a><figcaption><strong>First notice.</strong> What Haven is not, before the first message. <span style="white-space:nowrap"><code>REQ-CHAT-07</code></span> <span style="white-space:nowrap"><code>NFR-02</code></span></figcaption></figure>
      <figure><a href="../../../images/projects/haven-crisis.jpg"><img src="../../../images/projects/haven-crisis.jpg" alt="The crisis card: Let us pause here for a moment, call 000 if life is in danger, and Lifeline Australia 13 11 14 to call or text" loading="lazy"></a><figcaption><strong>Crisis card.</strong> Normal chat stops and help lines come first. <span style="white-space:nowrap"><code>BR-02</code></span> <span style="white-space:nowrap"><code>REQ-CHAT-06</code></span></figcaption></figure>
      <figure><a href="../../../images/projects/haven-help.jpg"><img src="../../../images/projects/haven-help.jpg" alt="The Get help now window with Australia picked: Triple Zero, Lifeline Australia, and the date and page where each number was checked" loading="lazy"></a><figcaption><strong>Help at any time.</strong> One click from every screen, each number with the date and page of its check. <span style="white-space:nowrap"><code>REQ-CHAT-09</code></span> <span style="white-space:nowrap"><code>BR-05</code></span></figcaption></figure>
  </div>
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### How one message flows

Every message meets the crisis check before anything else (BR-01, BR-02). Click a diagram to open it over the page, then zoom and drag.

**When** the user sends a message.
{ .when }

**Ends** help lines shown, or a pre-written reply shown and the emotion saved.
{ .when }

<div class="wide" markdown>

[![One message: the crisis check runs first; if it fires, the chat stops and help lines show; otherwise the user picks an emotion and gets a pre-written reply](../../images/haven-flow-one-message.svg){ .flow loading=lazy }](../../images/haven-flow-one-message.svg "Open full size")

</div>

### Who uses Haven, and for what

**Shows:** the user and the six things they come for. Every check-in includes the crisis check; when it fires, getting help takes over. Help lines sit outside Haven. The emotion and the time are kept on the device, with a short reason if the user saves one. Click the diagram to open it over the page, then zoom and drag.

<div class="wide" markdown>

[![Use cases: the user reads the disclaimer, checks in, gets help in a crisis, opens help any time, looks back at moods and clears history; every check-in includes the crisis check](../../images/haven-use-case.svg){ .flow loading=lazy }](../../images/haven-use-case.svg "Open full size")

</div>

<details class="fold" markdown>
<summary>Functional requirements in full <span class="fold__n">9 rows</span></summary>

| ID | The system shall… | Priority |
|---|---|---|
| `REQ-CHAT-01` | Let a user start a free-text conversation with no account and no login | Must |
| `REQ-CHAT-02` | Reply in a reflective, non-directive, non-judgmental tone: validate, reflect, ask open questions | Must |
| `REQ-CHAT-03` | Never give medical or clinical advice, a diagnosis or a treatment recommendation | Must |
| `REQ-CHAT-04` | Log a simple mood tag per session, stored on the user's device | Should |
| `REQ-CHAT-05` | Detect language linked to crisis or self-harm risk before it replies | Must |
| `REQ-CHAT-06` | When crisis language is detected, interrupt the chat and show verified help lines | Must |
| `REQ-CHAT-07` | Show a dismissible disclaimer on first use and a footer reminder that cannot be dismissed: not a substitute for professional care | Must |
| `REQ-CHAT-08` | Let the user clear their local history at any time | Should |
| `REQ-CHAT-09` | Keep a one-click link to professional help in view at all times, not only in a crisis | Should |

</details>

<details class="fold" markdown>
<summary>Non-functional requirements <span class="fold__n">7 rows</span></summary>

| ID | Area | Requirement |
|---|---|---|
| `NFR-01` | Privacy | No conversation is kept on any server; history stays on the device |
| `NFR-02` | Safety | The disclaimer is shown before the first message and stays reachable |
| `NFR-03` | Availability | 99% or better, as the hosting provider allows |
| `NFR-04` | Speed | A reply to a normal message in under 5 seconds |
| `NFR-05` | Accessibility | WCAG 2.1 AA basics: contrast, keyboard use, readable text |
| `NFR-06` | Data minimisation | No personal details: no account, no email, no name |
| `NFR-07` | Auditability | The crisis keyword list and escalation logic are documented and versioned |

</details>

<details class="fold" markdown>
<summary>Stakeholders, success measures and risks <span class="fold__n">12 rows</span></summary>

| Stakeholder | What they want |
|---|---|
| Product owner | A product that helps without stepping into clinical territory |
| Users | Privacy, no judgment, to feel heard |
| Legal and compliance | Clear limits, so Haven cannot be mistaken for a medical service |
| Crisis and safety adviser | Careful crisis detection: a missed crisis is unacceptable |

| Success measure | Target |
|---|---|
| Sessions where the user sends at least one message | A baseline for engagement |
| Crisis-detection recall on the documented phrase bank | 100%: every phrase in the bank is caught |
| Unneeded crisis warnings on the phrase bank | Watched, but recall comes first |
| Disclaimer shown before the first message | 100% |

| Risk | Mitigation |
|---|---|
| Replies that sound clinical or diagnostic | Limits on what the engine may say, and a review of replies in testing |
| A real crisis phrase missing from the keyword list | A careful list that keeps growing; lean towards warning |
| The demo mistaken for a real support service | A disclaimer that cannot be dismissed, and a demo banner |
| Sensitive data exposed | Nothing kept on a server; storage on the device only |

</details>

<details class="fold" markdown>
<summary>Assumptions, constraints, and what changed when the app was built <span class="fold__n">10 rows</span></summary>

| ID | Assumption or constraint |
|---|---|
| `A1` | Users are 18 or over; Haven is not designed or tested for minors |
| `A2` | No clinical service sits behind it: escalation means showing real help lines, not connecting to a person |
| `A3` | The conversation engine is a language model with a tightly limited prompt |
| `A4` | A static page, with one serverless function for the engine |
| `C1` | No conversation content kept on a server |
| `C2` | Fail safe: when the crisis check is unsure, show the help lines rather than stay silent |

When the app was built, the project had to cost nothing, so these changed:

<ol class="outcomes">
  <li><b>A3 and A4</b>: no language model and no server. Replies are pre-written, chosen by the emotion, so nothing is generated and BR-04 holds by design. A small model in the browser only suggests the emotion; the user picks.</li>
  <li><b>REQ-CHAT-04 and 08</b>: the log keeps the emotion and the time, plus a short reason when the user saves one. Messages are never kept, and 1 entry can be deleted by itself (NFR-06).</li>
  <li><b>BR-05</b>: help lines for Viet Nam were added beside Australia, each checked on its official page, with the date.</li>
  <li><b>Languages</b>: Vietnamese and English, so the crisis keywords cover Vietnamese with and without accents, and both languages mixed in 1 message.</li>
</ol>

</details>

## Download

The pack also has each use case written out, the business rules with examples, a data dictionary and the change log.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Haven-BA-Pack.xlsx" download>Download the business analysis pack (.xlsx)</a><a class="btn btn--solid" href="../../../downloads/Haven-BA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../engineering/">System development</a></div>
