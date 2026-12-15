---
title: Business analysis · Processville
tags:
  - Processville
  - Business analysis
---

<p class="crumb"><a href="../">Processville</a></p>

# Business analysis

<p class="lede">How do you make a simulation behave like a real bank?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Each chapter follows one real banking process, and the rules the bank obeys are written as business rules with a worked example each. The app came first, so I wrote the requirements from it: each one points at the commit or test that proves it.

<div class="facts">
  <div class="fact"><div class="fact__num">27</div><div class="fact__label">requirements in four areas</div></div>
  <div class="fact"><div class="fact__num">7</div><div class="fact__label">business rules the bank obeys</div></div>
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">user stories with acceptance criteria</div></div>
  <div class="fact"><div class="fact__num">4</div><div class="fact__label">use cases with their alternatives</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I analysed it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Read the product</strong>The app itself and the history of the working branch.</div>
  <div><span class="chain__n">2</span><strong>Read the decisions</strong>The owner's decision log and the product inventory.</div>
  <div><span class="chain__n">3</span><strong>Write requirements</strong>Typed, prioritised, each with its evidence.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Rules, stories, use cases</strong>Rules with examples; stories with Given, When, Then; use cases with their alternatives.</div>
</div>

<details class="fold" id="what-the-requirements-cover" markdown>
<summary>What the requirements cover <span class="fold__n">4 areas</span></summary>

| Area | What it is for | Count |
|---|---|---|
| Learn | A newcomer understands how a bank runs: Academy, Flow Explorer, knowledge library | 8 |
| Experience | A running bank, and playing a member of staff | 8 |
| Data and privacy | Progress on the device, feedback by email, legal pages | 5 |
| Platform | Every screen size, fast, safe, two languages | 6 |

Out of scope: whether each lesson is correct banking, which is checked separately, and making money from it.

</details>

<details class="fold" id="the-words-i-use" markdown>
<summary>The words I use <span class="fold__n">3 terms</span></summary>

| Term | Meaning |
|---|---|
| Business rule | A rule the bank obeys whatever the screen, such as "a rejected payment posts nothing" |
| Double entry | Each transaction posts at least one debit and one credit of equal total |
| Seed | The starting number that makes a simulated day replay exactly |

</details>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Diagrams

Pick one. Click a diagram to open it over the page, then zoom and drag.

=== "Use cases"

    **Shows:** what a learner can do with Processville, and the one outside system it uses: the learner's own email app.

    [![Use cases for one learner: learn a process, take the Academy, watch the bank, work a shift, see your records, send feedback by email, keep progress on the device, which Start over extends](../../images/processville-use-case.svg){ .flow loading=lazy }](../../images/processville-use-case.svg "Open full size")

=== "Learning a process"

    **When:** a learner clicks a process on the map. **Ends:** the process runs and its postings show; switching process starts again at the overview.

    [![Learning a process, in BPMN: the app shows the overview, the learner picks a role, the app walks the steps one by one, shows value and risk, adds expert detail in expert mode, then the learner picks a case and the app runs it and shows the postings](../../images/processville-flowchart.svg){ .flow loading=lazy }](../../images/processville-flowchart.svg "Open full size")

=== "Story map"

    **Shows:** the six user stories under the activity they serve, in the order a learner meets them.

    [![Story map: four activities and the six user stories under them](../../images/processville-story-map.svg){ .flow loading=lazy }](../../images/processville-story-map.svg "Open full size")

<details class="fold" markdown>
<summary>Requirements: Learn and Experience <span class="fold__n">16 rows</span></summary>

| ID | Requirement | Priority |
|---|---|---|
| REQ-AC1 | A newcomer learns how a retail bank operates through 18 chapters in order, each tied to a process and to desks on the map | Must |
| REQ-AC2 | A step card says what happens and the line this payment posts, with one "learn more" fold for what to remember and what can go wrong | Should |
| REQ-LP1 | The left panel leads a newcomer through one process in five stages: overview, who takes part, step by step, value and risk, watch it run; each stage has a way back | Must |
| REQ-LP2 | Arriving at a process from another one always starts at the first stage | Must |
| REQ-LP3 | "How it runs" walks every process along the route drawn on the map: 205 short steps on 40 process pages | Must |
| REQ-LP4 | The 2D map and the 3D office zoom to the desks the current step lights up | Should |
| REQ-LP5 | Panel text size steps down and up and is remembered | Should |
| REQ-KB1 | The knowledge library has three groups: paths and processes; ledger, payment channels and law; revision | Should |
| REQ-SIM1 | The whole bank runs minute by minute on a 2D map or in a 3D office that read the same data | Must |
| REQ-SIM2 | Every finished transaction posts balanced double entries; the ledger panel shows the lines and the day's trial balance | Must |
| REQ-SIM3 | The clock runs a full day at several speeds; the timeline can be dragged; a day replays exactly from its seed | Must |
| REQ-SIM4 | End-of-day report: profit and loss, capital, approval rate, reasons for rejection, night shift, lessons; export as CSV | Must |
| REQ-SIM5 | Settings change the rules and preview tomorrow; incidents set how often systems fail, queues surge or fraud spikes | Could |
| REQ-GM1 | Play one of 10 desks: receive a case, decide, see the consequence, the posting and your accuracy | Must |
| REQ-GM2 | The manager's sudden question covers the case desk at every screen size; the clock keeps running with a countdown | Should |
| REQ-GM3 | "Your records": for each difficulty, the learner's own best on each table, kept on this device only; no shared scoreboard | Could |

</details>

<details class="fold" markdown>
<summary>Requirements: Data, privacy and platform <span class="fold__n">11 rows</span></summary>

| ID | Requirement | Priority |
|---|---|---|
| REQ-ACC1 | No account: progress, records and settings stay in the browser on this device; nothing is sent to a server; every feature works without signing in | Must |
| REQ-ACC2 | The first start after 10 Dec 2026 removes the old sign-in keys and the old scoreboard copy, and keeps progress. Clearing the site's data removes everything; "Start over" clears the days run, the ledger and progress | Must |
| REQ-FB1 | Feedback opens the user's own email app with the message written, and always shows the address with Copy buttons (Copy message copies the whole prepared email, word for word what the email app gets); the user attaches any screenshot; Processville sends and stores nothing | Should |
| REQ-LG1 | Privacy and terms pages are public, linked from the app, and say that no personal data is collected | Must |
| REQ-LG2 | Processville collects, stores and transfers no personal data to any server, so no cross-border transfer arises under Luật 91/2025/QH15 and Decree 356/2025 | Must |
| REQ-MOB1 | Phone held upright: the process is read in a sheet under the map with three stops; the top bar stays on one row | Must |
| REQ-MOB2 | The app installs like a phone app and works offline; a new version replaces the old one at once | Should |
| REQ-I18N1 | The whole interface exists in Vietnamese and English, switched with one button, keeping your place | Must |
| REQ-PERF1 | First load is 1.2 MB compressed or less; the 3D view stays inside its triangle budget | Must |
| REQ-PERF2 | Under load, 10,000 customers arriving or 1,000 people at the counters do not hang the app, and the rules still hold | Should |
| REQ-SEC1 | The browser may only call the site itself (scripts, connections and forms); no secret key in the shipped code; correct security headers | Must |

</details>

<details class="fold" markdown>
<summary>User stories <span class="fold__n">6 rows, all done</span></summary>

| ID | Story | One acceptance criterion |
|---|---|---|
| US-PV-01 | As a newcomer, I want to be led through a process stage by stage, so the whole map does not overwhelm me | Given I open a process for the first time, then only the overview shows and the map is dimmed |
| US-PV-02 | As a learner at a desk, I want the manager's sudden question to be clear and to count down | Given any screen from 320 to 1920 px, when it arrives, then it covers the case desk and is not cut |
| US-PV-03 | As a learner on a phone held upright, I want the process in a sheet under the map | Given a screen 600 px or narrower, when I drag the sheet, then it stops at three heights |
| US-PV-04 | As a learner, I want the map to zoom to the desks of the step I am reading | Given step k, then the view holds every desk of step k, in 2D and in 3D |
| US-PV-05 | As a newcomer, I want 18 chapters in order and to see how far I am | Given I finish a chapter, then the count of chapters done rises by one |
| US-PV-06 | As a learner, I want to use everything without handing over personal data | Given I reach chapter 3 and come back on the same device, then I see chapter 3 |

</details>

<details class="fold" markdown>
<summary>Use cases <span class="fold__n">4 rows</span></summary>

| ID | Main flow | Alternatives |
|---|---|---|
| UC-01 Learn a process step by step | Overview with the map dimmed; choose a role and its desk lights; each step lights its route; value and risk; watch it run with the postings | Back returns one stage. Switching process restarts at the overview. On a phone the panel is a three-stop sheet |
| UC-02 Work a shift at a desk | A case appears; decide; see the consequence, posting and accuracy; next case; at the end, your record is saved on the device if it is better | A sudden question covers the desk with a countdown. A trial run saves no record |
| UC-03 Keep progress on the device | On start, remove the old account keys; read progress, settings and records; save each change at once | Nothing saved yet: start from the beginning. Storage blocked: works for this visit only |
| UC-04 Send feedback by email | Choose the kind, write, add up to 3 screenshots; the user's email app opens with the message; the user attaches and sends | Typing or pasting past 5,000 characters: the box stops at 5,000, with no warning. Wrong image: refused with the reason. No email app on the computer: Copy address and Copy message (the whole prepared email), then send from webmail |

</details>

<details class="fold" markdown>
<summary>Business rules, with examples <span class="fold__n">7 rows</span></summary>

| ID | Rule | Example |
|---|---|---|
| BR-01 | The process panel starts at the overview every time you arrive from somewhere else | Read A to step 3, go to B, return to A: A is at the overview |
| BR-02 | Every finished transaction posts balanced double entries. A rejected one, or a customer who gave up waiting (code 68), posts nothing | A 100 dollar withdrawal: debit customer deposits 100, credit teller cash 100 |
| BR-04 | A record is saved only when it beats the old one: fewer days to director is better; for the other tables, higher is better. Trial runs save nothing | Record 12 days; a new career reaches director in 15: the record stays 12 |
| BR-05 | Customers are let in before 16:45; at 17:00 the branch closes; anyone who already holds a ticket is served until 17:15. A day replays exactly from its seed | A customer arriving at 16:45 is turned away; one who took a ticket at 16:40 and is still waiting at 17:15 is asked to come back |
| BR-06 | A sudden question has a time limit; the day's clock does not stop; running out of time counts as a wrong answer | — |
| BR-07 | No account and no personal data on any server; clearing the site's data removes everything; under 13 with a parent or guardian | — |
| BR-08 | Feedback: message up to 5,000 characters; up to 3 JPG or PNG images of 5 MB (5,242,880 bytes) each; nothing is uploaded | An image of exactly 5,242,880 bytes is accepted; one byte more is refused, with the reason |

</details>

## Download

The requirements pack has the stakeholders, all 27 requirements with their acceptance criteria, the business rules with examples, the use cases, the user stories and a glossary. The diagrams come as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Processville-BA-Pack.xlsx" download>Download the requirements pack (.xlsx)</a><a class="btn btn--solid" href="../../../downloads/Processville-BA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
