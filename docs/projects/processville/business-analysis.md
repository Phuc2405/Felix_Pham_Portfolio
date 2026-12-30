---
title: Business analysis · Processville
tags:
  - Processville
  - Business analysis
short: "Each chapter follows one real banking process. I wrote its rules as requirements, each pointing at the commit or test that proves it."
---

<p class="crumb"><a href="../">Processville</a></p>

# Business analysis

<p class="lede">How do you make a simulation behave like a real bank?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Each chapter follows one real banking process, and the rules the bank obeys are written as business rules with a worked example each. The app came first, so I wrote the requirements from it: each one points at the commit or test that proves it.

<div class="facts">
  <div class="fact"><div class="fact__num">27</div><div class="fact__label">requirements in four areas</div></div>
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">user stories with acceptance criteria</div></div>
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

| Area | What it is for |
|---|---|
| Learn | A newcomer understands how a bank runs: Academy, Flow Explorer, knowledge library |
| Experience | A running bank, and playing a member of staff |
| Data and privacy | Progress on the device, feedback by email, legal pages |
| Platform | Every screen size, fast, safe, two languages |

Out of scope: whether each lesson is correct banking, which is checked separately, and making money from it.

</details>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Diagrams

Pick one. Click a diagram to open it over the page, then zoom and drag.

=== "Use cases"

    **Shows:** what a learner can do with Processville, and the one outside system it uses: the learner's own email app.

    [![Use cases for one learner: learn a process, take the Academy, watch the bank, work a shift, see your records, send feedback by email, keep progress on the device, which Start over extends](../../images/processville-use-case.svg){ .flow loading=lazy }](../../images/processville-use-case.svg "Open full size")

=== "Learning a process"

    **When** a learner clicks a process on the map.
    { .when }

    **Ends** the process runs and its postings show; switching process starts again at the overview.
    { .when }

    [![Learning a process, in BPMN: the app shows the overview, the learner picks a role, the app walks the steps one by one, shows value and risk, adds expert detail in expert mode, then the learner picks a case and the app runs it and shows the postings](../../images/processville-flowchart.svg){ .flow loading=lazy }](../../images/processville-flowchart.svg "Open full size")

=== "Story map"

    **Shows:** the six user stories under the activity they serve, in the order a learner meets them.

    [![Story map: four activities and the six user stories under them](../../images/processville-story-map.svg){ .flow loading=lazy }](../../images/processville-story-map.svg "Open full size")

<details class="fold" markdown>
<summary>Requirements <span class="fold__n">27 rows</span></summary>

<div class="tfilter" data-cols="Area,Priority"></div>

| ID | Requirement | Area | Priority |
|---|---|---|---|
| REQ-AC1 | A newcomer learns how a retail bank operates through 18 chapters in order, each tied to a process and to desks on the map | Learn | Must |
| REQ-AC2 | A step card says what happens and the line this payment posts, with one "learn more" fold for what to remember and what can go wrong | Learn | Should |
| REQ-LP1 | The left panel leads a newcomer through one process in five stages: overview, who takes part, step by step, value and risk, watch it run; each stage has a way back | Learn | Must |
| REQ-LP2 | Arriving at a process from another one always starts at the first stage | Learn | Must |
| REQ-LP3 | "How it runs" walks every process along the route drawn on the map: 205 short steps on 40 process pages | Learn | Must |
| REQ-LP4 | The 2D map and the 3D office zoom to the desks the current step lights up | Learn | Should |
| REQ-LP5 | Panel text size steps down and up and is remembered | Learn | Should |
| REQ-KB1 | The knowledge library has three groups: paths and processes; ledger, payment channels and law; revision | Learn | Should |
| REQ-SIM1 | The whole bank runs minute by minute on a 2D map or in a 3D office that read the same data | Experience | Must |
| REQ-SIM2 | Every finished transaction posts balanced double entries; the ledger panel shows the lines and the day's trial balance | Experience | Must |
| REQ-SIM3 | The clock runs a full day at several speeds; the timeline can be dragged; a day replays exactly from its seed | Experience | Must |
| REQ-SIM4 | End-of-day report: profit and loss, capital, approval rate, reasons for rejection, lessons; export as CSV | Experience | Must |
| REQ-SIM5 | Settings change the rules and preview tomorrow; incidents set how often systems fail, queues surge or fraud spikes | Experience | Could |
| REQ-GM1 | Play one of 10 desks: receive a case, decide, see the consequence, the posting and your accuracy | Experience | Must |
| REQ-GM2 | The manager's sudden question covers the case desk at every screen size; the clock keeps running with a countdown | Experience | Should |
| REQ-GM3 | "Your records": the learner's own best on each table, per difficulty, kept on this device only | Experience | Could |
| REQ-ACC1 | No account: progress, records and settings stay in this browser; nothing is sent to a server | Data and privacy | Must |
| REQ-ACC2 | The first start after 10 Dec 2026 removes the old sign-in keys and keeps progress; "Start over" clears the days run, the ledger and progress | Data and privacy | Must |
| REQ-FB1 | Feedback opens the user's own email app with the message written, with Copy buttons for the address and the whole email; Processville sends and stores nothing | Data and privacy | Should |
| REQ-LG1 | Privacy and terms pages are public, linked from the app, and say that no personal data is collected | Data and privacy | Must |
| REQ-LG2 | No personal data goes to any server, so no cross-border transfer arises under Luật 91/2025/QH15 and Decree 356/2025 | Data and privacy | Must |
| REQ-MOB1 | Phone held upright: the process is read in a sheet under the map with three stops; the top bar stays on one row | Platform | Must |
| REQ-MOB2 | The app installs like a phone app and works offline; a new version replaces the old one at once | Platform | Should |
| REQ-I18N1 | The whole interface exists in Vietnamese and English, switched with one button, keeping your place | Platform | Must |
| REQ-PERF1 | First load is 1.2 MB compressed or less; the 3D view stays inside its triangle budget | Platform | Must |
| REQ-PERF2 | 10,000 customers arriving or 1,000 people at the counters do not hang the app, and the rules still hold | Platform | Should |
| REQ-SEC1 | The browser may only call the site itself; no secret key in the shipped code; correct security headers | Platform | Must |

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

## Download

The requirements pack has the stakeholders, all 27 requirements with their acceptance criteria, the business rules with examples, the use cases, the user stories and a glossary.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Processville-BA-Pack.xlsx" download>Download the requirements pack (.xlsx)</a><a class="btn btn--solid" href="../../../downloads/Processville-BA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
