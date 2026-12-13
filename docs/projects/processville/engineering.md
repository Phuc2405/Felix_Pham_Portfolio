---
title: System development · Processville
tags:
  - Processville
  - System development
---

<p class="crumb"><a href="../">Processville</a></p>

# System development

<p class="lede">How do you make a simulation you can trust?</p>

<div class="links-row"><a class="btn btn--solid" href="https://processville.vercel.app">Open the app</a></div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Customer traffic is a pure function of the seed and the day, so any day can be reset and replayed exactly. Every finished payment posts balanced debit and credit lines, and the 2D map and the 3D office read the same state, so they always agree.

Since 10 Dec 2026 everything runs in the learner's browser. The host serves static files only; there is no account, no database and no server code to attack. The worked example below shows one rule that change needed.

<div class="facts">
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">simulation engine behind all four ways in</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">servers of its own: no account, no database</div></div>
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">place the page may connect to: its own site</div></div>
  <div class="fact"><div class="fact__num">1.2 MB</div><div class="fact__label">compressed first-load budget, held by a test</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it is built

<div class="chain">
  <div><span class="chain__n">1</span><strong>Engine</strong>Arrivals, routes, decisions, postings. Pure, driven by a seed, no interface code.</div>
  <div><span class="chain__n">2</span><strong>Store</strong>One state: the day, the queues, the ledger, the learner's place.</div>
  <div><span class="chain__n">3</span><strong>Views</strong>2D map, 3D office and panels read the store. 3D loads only when switched on.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Device</strong>Progress and records saved in the browser. Nothing else leaves it.</div>
</div>

### The stack

| Layer | Choice | Why |
|---|---|---|
| Interface | React, TypeScript, Vite, Tailwind | Typed components and a fast build |
| State | Zustand | One store that the 2D and 3D views both read |
| 3D | three.js through react-three-fiber | The office as components, loaded on demand |
| Data | The browser's own storage | Nothing personal leaves the device |
| Hosting | Vercel, static files only | Strict security headers; instant rollback |
| Tests | Vitest, fast-check, Playwright | Rules checked with thousands of generated cases, not a handful |

### One worked example: an account that must really be gone

| Step | What it looks like |
|---|---|
| Requirement | `REQ-LG2` Processville collects, stores and transfers no personal data to any server |
| Gap | Removing the sign-in screen is not enough. A learner who signed in before still has the old session keys and a copy of the old scoreboard in their browser |
| Rule built in | On every start, remove the keys that begin with `sb-` and the old scoreboard copy; keep progress and records (`REQ-ACC2`) |
| Held in place | The content policy lets the page connect only to its own site, so even a leftover call has nowhere to go |
| Test cases | `TC-PRV-01` the content policy, `TC-PRV-03` no old service in the shipped code, `TC-PRV-05` old keys removed, progress kept |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### How it is built, and the data

Pick one. Click a diagram to open it over the page, then zoom and drag.

=== "Architecture"

    **Shows:** what runs where, and what was removed on 10 Dec 2026.

    [![Architecture: the React app, engine, store and local storage run in the browser; Vercel serves static pages only; feedback leaves through the user's email app](../../images/processville-architecture.svg){ .flow loading=lazy }](../../images/processville-architecture.svg "Open full size")

=== "Data on the device"

    **Shows:** every key the app keeps in the browser, and the old account keys it removes on every start.

    [![Data on the device: learning keys, game keys, interface keys, and old keys removed on start](../../images/processville-local-data.svg){ .flow loading=lazy }](../../images/processville-local-data.svg "Open full size")

=== "Data flow"

    **Shows:** where data goes when a learner plays, opens the app or sends feedback. Only page-view totals leave the device.

    [![Data flow: progress and records go to browser storage, old keys are cleared, feedback goes through the user's email app, Vercel counts page views only](../../images/processville-data-flow.svg){ .flow loading=lazy }](../../images/processville-data-flow.svg "Open full size")

<details class="fold" markdown>
<summary>Where each requirement lives <span class="fold__n">8 rows</span></summary>

| Requirement | In the code | Test cases |
|---|---|---|
| `REQ-SIM2` Balanced double entry | The ledger in the simulation engine | TC-SIM-01, 03 |
| `REQ-SIM3` A day replays from its seed | The engine's clock and arrivals | Developer's unit tests |
| `REQ-GM3` Your records | The game's records module | TC-PRV-06 |
| `REQ-ACC2` Old account keys removed | The app's start-up | TC-PRV-05, 11 |
| `REQ-FB1` Feedback by email | The feedback dialog and its mail builder, with the limits | TC-PRV-07, 10 |
| `REQ-SEC1` Own site only | The hosting config's security headers | TC-PRV-01, 02 |
| `REQ-PERF1` First-load budget | A size test on the build, and a 3D budget test | Developer's unit tests |
| `REQ-PERF2` Under load | A stress test of 100,000 transactions | TC-SIM-03 |

</details>

<details class="fold" markdown>
<summary>Design and safety choices <span class="fold__n">6 rows</span></summary>

| Choice | Why |
|---|---|
| The engine is pure and seeded, and a test stops it importing the interface | Fast tests with no browser, exact replay, 2D and 3D cannot disagree |
| A rejected payment, or a customer who gave up, posts nothing | The books balance by construction, not by correction |
| No account and no database | Nothing personal to protect, and no cross-border transfer under Luật 91/2025/QH15 |
| The page may connect only to its own site | A bad script or library cannot send data anywhere |
| Feedback opens the user's own email app | Processville receives and stores nothing; the user sees the message before it goes |
| The release branch is a chain of snapshots of the working branch | A tidy history that is easy to roll back |

</details>

<details class="fold" markdown>
<summary>Assumptions and limits <span class="fold__n">what it cannot do</span></summary>

**Assumed.** Customers are let in before 16:45, the branch closes at 17:00, and anyone with a ticket is served until 17:15. Rules, fees and limits are simplified for teaching; they are not one bank's real figures.

**Limits.** Progress stays on one device: clearing the browser's data or changing device starts again. Nothing tells me when the app fails on a learner's machine, because reporting errors would mean sending data out. Page views are counted; what learners do inside the app is not.

</details>

## Download

Every diagram on this page, as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Processville-System-Development-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../testing/">Quality assurance</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
