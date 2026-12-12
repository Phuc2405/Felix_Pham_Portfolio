---
title: Business analysis · Processville
---

<p class="crumb"><a href="../">Processville</a></p>

# Business analysis

<p class="lede">How do you make a simulation behave like a real bank?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-went-about-it"><b>Level 2</b><strong>How I went about it</strong>As-built method, areas, who cares</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>29 requirements, stories, rules, data</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Each chapter follows one real process, such as 3-D Secure, an instant transfer or end-of-day reconciliation, and the route a payment takes is decided by that process diagram.

The role-play desks give the same data a real clerk sees, for example four possible decisions on every anti-money-laundering alert. The rules the bank obeys are written down as business rules with an example each, so a tester can check them.

<div class="facts">
  <div class="fact"><div class="fact__num">29</div><div class="fact__label">requirements in 12 groups, each pointing at a commit or a test</div></div>
  <div class="fact"><div class="fact__num">8</div><div class="fact__label">business rules, each with a worked example</div></div>
  <div class="fact"><div class="fact__num">6 · 4</div><div class="fact__label">user stories with acceptance criteria, and use cases</div></div>
  <div class="fact"><div class="fact__num">10</div><div class="fact__label">diagrams, including payment lifecycle, entity model and traceability</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I went about it

The app was built before it was specified. So the document is written backwards from the working product, and its rule is strict: a requirement only counts if I can point at the commit or the test that proves it.

<div class="chain">
  <div><span class="chain__n">1</span><strong>Read the product</strong>The app itself and the history of the working branch.</div>
  <div><span class="chain__n">2</span><strong>Read the decisions</strong>The owner's decision log and the product inventory.</div>
  <div><span class="chain__n">3</span><strong>Read the database</strong>Tables, constraints, access rules and rate limits.</div>
  <div><span class="chain__n">4</span><strong>Write it as requirements</strong>Typed, prioritised, with evidence.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Stories for what changed</strong>The three features of the last week got stories with acceptance criteria.</div>
</div>

### What the requirements cover

| Area | What it is for | Groups | Count |
|---|---|---|---|
| Learn | A newcomer understands how a bank runs | Academy, Flow Explorer, Knowledge library | 8 |
| Experience | A running bank, and playing a member of staff | Bank simulation, Role-play and records | 8 |
| Data and privacy | Progress kept on the device, feedback by email, legal pages (no account since 10 Dec 2026) | Data on the device, Feedback, Legal pages | 5 |
| Platform | Every screen size, fast, safe, two languages | Phone and offline, Language and access, Performance, Security | 8 |

Out of scope: whether each lesson is correct banking, which is checked separately, and making money from it.

### Who has a stake

| Who | What they want | Influence | What they need from this work |
|---|---|---|---|
| The owner, who is also the developer | A banking learning product that really runs | High | Documents that match the app; no legal risk |
| A newcomer: a student or interview candidate | To understand a bank without drowning | Medium | Plain words, step by step, works on a phone |
| Someone who has worked in a bank | A quick refresher on flows and postings | Low | An expert mode with enough detail |
| Service providers | Their terms and free-plan limits | Medium | Non-commercial use on the hosting plan |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Requirements: Learn <span class="fold__n">8 rows</span></summary>

| ID | Type | Priority | Requirement | Rules |
|---|---|---|---|---|
| REQ-AC1 | Business | Must | A newcomer learns how a retail bank operates through 18 chapters in order, each tied to a process and to desks on the map | |
| REQ-AC2 | Functional | Should | A chapter's step card says what happens and the line for this payment, with one fold, "learn more", for what to remember and what can go wrong | |
| REQ-LP1 | Functional | Must | The left panel leads a newcomer through one process in five stages: overview, who takes part, step by step, value and risk, watch it run. Each stage has a way back | BR-01 |
| REQ-LP2 | Functional | Must | Arriving at a process from another one always starts at the first stage | BR-01 |
| REQ-LP3 | Functional | Must | "How it runs" walks every process along the route drawn on the map: 205 short steps on 40 process pages | |
| REQ-LP4 | Functional | Should | The 2D map and the 3D office zoom to the desks the current step lights up | |
| REQ-LP5 | Functional | Should | Panel text size steps down and up and is remembered; cards already read fade | |
| REQ-KB1 | Functional | Should | The knowledge library has three groups: paths and processes; ledger, payment channels and law; revision. Payment channels can be read from the merchant's, the customer's or the bank's side | |

</details>

<details class="fold" markdown>
<summary>Requirements: Experience <span class="fold__n">8 rows</span></summary>

| ID | Type | Priority | Requirement | Rules |
|---|---|---|---|---|
| REQ-SIM1 | Functional | Must | The whole bank runs minute by minute on a 2D map or in a 3D office that read the same data; pressing a desk or a person opens the same panel | BR-05 |
| REQ-SIM2 | Functional | Must | Every finished transaction posts balanced double entries; the ledger panel shows the lines and the day's trial balance | BR-02 |
| REQ-SIM3 | Functional | Must | The clock runs a full day at several speeds; the timeline can be dragged to any minute; a day replays exactly from its seed | BR-05 |
| REQ-SIM4 | Functional | Must | End-of-day report: profit and loss, capital, approval rate, reasons for rejection, night shift, lessons; export the day and the raw transactions | BR-02 |
| REQ-SIM5 | Functional | Could | Settings change the rules and preview tomorrow; incidents set how often systems fail, queues surge or fraud spikes | |
| REQ-GM1 | Functional | Must | Play one of 10 desks: receive a case, decide, see the consequence, the posting and your accuracy | |
| REQ-GM2 | Functional | Should | The manager's sudden question covers the case desk at every screen size; the clock keeps running with a countdown; the figures and four answers sit side by side | BR-06 |
| REQ-GM3 | Functional | Could | Records are ranked by difficulty and table; a visitor who is not signed in sees a sample table | BR-03, BR-04 |

</details>

<details class="fold" markdown>
<summary>Requirements: Data, privacy and platform <span class="fold__n">13 rows</span></summary>

| ID | Type | Priority | Requirement | Rules |
|---|---|---|---|---|
| REQ-ACC1 | Functional | Must | No account: course and role-play progress and records stay in the browser on this device; nothing is sent to a server (changed 10 Dec 2026) | BR-07 |
| REQ-ACC2 | Functional | Must | A user clears their own data from the browser or with "Làm lại từ đầu" (start over); nothing is kept anywhere else | BR-07 |
| REQ-ACC3 | Functional | Must | Retired 10 Dec 2026: no nicknames, as there is no public scoreboard | BR-03 |
| REQ-FB1 | Functional | Should | Feedback opens the user's own email app with the message written; the user attaches any screenshot; Processville receives and stores nothing | BR-08 |
| REQ-LG1 | Functional | Must | Privacy and terms pages are public, linked from the app, and say that no personal data is collected | BR-07 |
| REQ-MOB1 | Functional | Must | Phone held upright: the process is read in a sheet under the map with three stops; the map frames the desks of the current step; the top bar stays on one row | |
| REQ-MOB2 | Non-functional | Should | The app installs like a phone app and works offline; a new version replaces the old one at once | |
| REQ-I18N1 | Non-functional | Must | The whole interface exists in Vietnamese and English, switched with one button, keeping your place | |
| REQ-I18N2 | Non-functional | Should | The three main screens meet WCAG 2.2 AA, checked by an automated scan in the browser tests | |
| REQ-PERF1 | Non-functional | Must | First load is 1.2 MB compressed or less; the 3D view stays inside its triangle budget | |
| REQ-PERF2 | Non-functional | Should | Under load, 10,000 customers arriving or 1,000 people at the counters do not hang the app, and the rules still hold | BR-02 |
| REQ-SEC1 | Non-functional | Must | No personal data leaves the device; the content policy allows connections only to the site itself; no secret key in the browser; correct security headers | BR-07 |
| REQ-SEC2 | Non-functional | Must | Retired 10 Dec 2026: no scoreboard server left to rate-limit | BR-04 |

Status: 27 agreed, one in clarification (sign-in with Google depends on a provider setting), one draft (the accessibility target).

</details>

<details class="fold" markdown>
<summary>User stories and acceptance criteria <span class="fold__n">6 rows</span></summary>

| ID | Story | Acceptance criteria |
|---|---|---|
| US-PV-01 | As a newcomer who knows nothing about banks, I want to be led through a process stage by stage, so the whole map does not overwhelm me at the start | Given I open a process for the first time, when the panel shows, then only the overview is there and the map is dimmed. Given I am at "who takes part", when I choose a role, then that role's desk lights up. Given any stage after the first, when I press back, then I return to the stage before. Given step by step, when I press the next step, then the right stretch of the route lights up |
| US-PV-02 | As a role-play player, I want the manager's sudden question to be clear and to count down, so I know how long I have and can still see the data | Given any screen from 320 to 1920 px, when the question arrives, then it covers the case desk, is not cut and needs no sideways scroll. Given it is open, then the day's clock keeps running and the seconds left are shown. Given a landscape screen 768 px or wider, then the figures and four answers sit side by side. Given time runs out, then it counts as not answered correctly |
| US-PV-03 | As a learner on a phone held upright, I want to read the process in a sheet under the map, so I can read and see the desk at once | Given a screen 600 px or narrower, when I open a process, then the panel becomes a sheet under the map. Given the sheet, when I drag it, then it stops at three heights. Given the middle height, then the desk of the current step is in the visible part of the map. Given 320, 360 and 412 px, then the top bar is one row with no spilled text |
| US-PV-04 | As a learner, I want the map to zoom to the desks of the step I am reading, so I do not hunt for them | Given "who takes part", when I choose a role, then the map zooms to its desk. Given step k, then the view holds every desk of step k. Given I change step, then the map moves after the card has opened, without a jump. Given 3D, then it behaves as in 2D |
| US-PV-05 | As a newcomer, I want to study 18 chapters in order and see how far I am, so I know what is left | Given I open the course, then I see 18 chapters in order and the number done. Given I finish a chapter, then the count rises by one. Given a chapter names a desk, when I press it, then the map goes there |
| US-PV-06 | As a learner, I want to use everything without handing over personal data, and to clear what is kept when I stop | Given I open the app, then every feature works with no sign-in. Given I reach chapter 3, when I come back on the same device, then I see chapter 3. Given I clear the site's data or press start again, then nothing of mine is kept anywhere (rewritten 10 Dec 2026; it used to sync progress through an account) |

</details>

<details class="fold" markdown>
<summary>Use cases <span class="fold__n">4 rows</span></summary>

| ID | Use case | Actor and trigger | Main flow | Alternatives |
|---|---|---|---|---|
| UC-01 | Study a process step by step | Learner presses a process or a desk | Overview with the map dimmed; who takes part, choosing a role lights its desk; step by step, each step lights its route; value and risk; watch it run with the postings | Back returns one stage. Switching process restarts at the overview. Expert mode shows everything. On a phone the panel is a three-stop sheet |
| UC-02 | Work a shift at a desk | Player chooses a role and difficulty and starts | A case appears; the player decides; consequence, posting and accuracy show; next case; end-of-shift summary, with the record saved if better | A sudden question covers the desk with a countdown. Not signed in: the record stays on the device. More than 60 scoreboard calls a minute: refused, try again |
| UC-03 | Keep progress on the device | Learner finishes a step or sets a record | Progress and the record are saved in the browser; on the next visit they are read back | Storage blocked: the app works for this visit only. Retired: sign in and sync, removed 10 Dec 2026 |
| UC-04 | Send feedback by email | User presses feedback | Choose the kind and write the message; the user's email app opens with it addressed to the author; screenshots are attached there | With screenshots: a step to download or copy each into the email |

</details>

<details class="fold" markdown>
<summary>Business rules, with examples <span class="fold__n">8 rows</span></summary>

| ID | Rule | Example |
|---|---|---|
| BR-01 | The process panel starts at the overview every time you arrive from somewhere else. Its position is not saved | Read A to step 3, go to B, return to A: A is at the overview |
| BR-02 | Every finished transaction posts balanced double entries. A rejected transaction, or a customer who gave up waiting, posts no line | A 100 dollar withdrawal: debit customer deposits 100, credit teller cash 100 |
| BR-03 | A nickname is 3 to 16 characters once trimmed, has no "@" and is not offensive | "An" fails, "an@x" fails, "BankerAn" passes |
| BR-04 | The scoreboard takes at most 60 calls a minute per address; a record is between 1 and 100,000 and is only written when it is better | The 61st call in a minute returns a limit error |
| BR-05 | The bank lets customers in until 16:45 and closes at 17:00, when anyone still waiting leaves. A day replays exactly from its seed | A customer arriving at 16:50 is turned away |
| BR-06 | A sudden question has a time limit; the day's clock does not stop; running out of time counts as a wrong answer | |
| BR-07 | No personal data is collected; anyone may use the app with no account; children under 13 use it with a parent or guardian (changed 10 Dec 2026, Luật 91/2025/QH15) | |
| BR-08 | Feedback travels from the user's own mailbox; Processville keeps no copy (changed 10 Dec 2026) | |

</details>

<details class="fold" markdown>
<summary>Change log <span class="fold__n">5 rows</span></summary>

| ID | Date | Change | Reason |
|---|---|---|---|
| CH-01 | 27 Nov 2026 | The panel no longer remembers its place per process: it restarts each time | The owner wants learners always to begin at the top |
| CH-02 | 27 Nov 2026 | A fifth stage, "value and risk", before "watch it run"; a way back at every stage | A newcomer needs to know why the process matters |
| CH-03 | 27 Nov 2026 | The top bar keeps the full search box, library, feedback and sound | The owner uses them often |
| CH-04 | 29 Nov 2026 | Sudden question covers the case desk with a countdown; phone sheet; map zooms with the step | The phone and game improvement round |
| CH-05 | 10 Dec 2026 | No account, database, online scoreboard, admin or feedback form; records on the device, feedback by email | Vietnam's personal-data law (Luật 91/2025/QH15) counts a foreign server as a cross-border transfer; a free learning app does not need the data. Released 12 Dec 2026 |

All five approved.

</details>

<details class="fold" markdown>
<summary>Glossary <span class="fold__n">7 terms</span></summary>

| Term | Meaning |
|---|---|
| Double entry | Each transaction posts at least one debit and one credit of equal total |
| STP | Straight-through processing: a transaction runs from start to end with no person involved |
| AML | Anti-money-laundering: the desk that reviews alerts on suspicious transactions |
| eKYC | Electronic identity checks: document photo, face match, anti-spoofing |
| RLS | Row-level security: database rules that let each person read and change only their own rows |
| PWA | A web app that installs like an app and runs offline |
| Seed | The starting number that makes a simulated day replay exactly |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../engineering/">Engineering</a><a href="../testing/">Testing</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
