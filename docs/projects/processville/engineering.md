---
title: Engineering · Processville
tags:
  - Processville
---

<p class="crumb"><a href="../">Processville</a></p>

# Engineering

<p class="lede">How do you make a simulation you can trust?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Customer traffic is a pure function of the seed and the day, so any day can be reset and replayed exactly. Every finished payment posts balanced debit and credit lines, and the 2D map and the 3D office read the same state, so they always agree.

Since 10 Dec 2026 everything runs in the learner's browser. The host serves static files only; there is no account, no database and no server code to attack.

<div class="facts">
  <div class="fact"><div class="fact__num">354</div><div class="fact__label">test files, all passing on the release build of 12 Dec 2026</div></div>
  <div class="fact"><div class="fact__num">100,000</div><div class="fact__label">transactions in the stress test, books balanced at the end</div></div>
  <div class="fact"><div class="fact__num">1.2 MB</div><div class="fact__label">compressed first-load budget, enforced by a test</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">requests to other sites from the live app, checked on desktop and phone</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I built it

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

### Architecture decisions

| ID | Decision | Consequence |
|---|---|---|
| ADR-001 | The released branch is a chain of snapshots of the working branch | A tidy release history, easy to roll back. The detailed history lives on the working branch, so that branch must be pushed |
| ADR-002 | Superseded: the browser called a hosted database directly, with the rules in row-level security | Replaced by ADR-004 on 10 Dec 2026 |
| ADR-003 | The engine is pure, separate from the interface and the 3D library, deterministic by seed | Fast tests with no browser and exact replay. A test stops the engine importing the interface |
| ADR-004 | No data server and no account: everything stays on the device; feedback goes through the user's own email app | Nothing personal to protect or declare. Progress no longer follows a learner to another device |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Diagrams

Pick one. Click a diagram to open it over the page, then zoom and drag.

=== "Architecture"

    **Shows:** what runs where, and what was removed on 10 Dec 2026.

    [![Architecture: the React app, engine, store and local storage run in the browser; Vercel serves static pages only; feedback leaves through the user's email app](../../images/processville-architecture.svg){ .flow loading=lazy }](../../images/processville-architecture.svg "Open full size")

=== "Data on the device"

    **Shows:** every key the app keeps in the browser, and the old account keys it removes on every start.

    [![Data on the device: learning keys, game keys, interface keys, and old keys removed on start](../../images/processville-local-data.svg){ .flow loading=lazy }](../../images/processville-local-data.svg "Open full size")

<details class="fold" markdown>
<summary>Code review findings <span class="fold__n">7 rows</span></summary>

| ID | Finding | Status |
|---|---|---|
| CR-01 | The engine imports neither the interface nor the 3D library, and a test guards this | Keep |
| CR-02 | Eight files over 950 lines; the store mixes state, saving and demo data | Open: split into slices |
| CR-03 | A region hidden from screen readers still holds buttons that take keyboard focus | Open: make it inert while hidden |
| CR-04 | Some tests depend on machine speed | Open: a separate slow-test command |
| CR-05 | Type check clean; no to-do notes; no unsafe HTML insertion or eval | Keep |
| CR-06 | The sudden question arrives at random, so a test cannot summon it | Question: a seed, or a switch in the development build only |
| CR-07 | On start the app removes the old sign-in keys; the content policy allows connections only to the site itself | Keep: 0 outside requests on the live site, 12 Dec 2026 |

</details>

<details class="fold" markdown>
<summary>Performance against budget <span class="fold__n">4 rows</span></summary>

| Measure | Budget | Result |
|---|---|---|
| Opening the app to the mode chooser | 3 s, desktop, good connection | <span class="st st--wait">11.0 s on a cold first visit; 2.8 and 2.6 s after. To measure again on a phone</span> |
| First-load size | 1.2 MB compressed | <span class="st st--ok">Within budget; 3D is a separate download</span> |
| Ledger postings per second, 100,000 transactions | More than 10,000 | <span class="st st--wait">Passes run alone; 8,501 when the machine is busy</span> |
| 3D triangles and draw calls | The budget in the test | <span class="st st--ok">Within budget</span> |

</details>

<details class="fold" markdown>
<summary>Operational readiness <span class="fold__n">9 rows</span></summary>

| ID | Check | Status |
|---|---|---|
| RD-01 | Automated checks green on the released branch | <span class="st st--ok">Done</span> |
| RD-02 | A release is a snapshot of the working branch | <span class="st st--ok">Done</span> |
| RD-03 | The working branch is on the remote | <span class="st st--ok">Done</span> |
| RD-04 | Back to the previous release in minutes | <span class="st st--ok">Done</span> |
| RD-05 | Know when the app fails on a user's machine | <span class="st st--wait">Partly: page views only; error reporting would open a connection, so the owner decides</span> |
| RD-06 | Database backed up and restore tried | N/A: no database since 10 Dec 2026 |
| RD-07 | Medium security findings handled | <span class="st st--wait">Partly: see the security page</span> |
| RD-08 | The app sends no data to other sites | <span class="st st--ok">Done: checked on the live site</span> |
| RD-09 | The old database project deleted, so no old data stays on a foreign server | <span class="st st--no">Missing: the owner deletes it</span> |

</details>

<details class="fold" markdown>
<summary>Technical debt <span class="fold__n">4 rows</span></summary>

| ID | Item and cost | When |
|---|---|---|
| TD-01 | Tests that depend on machine speed give false failures | Now |
| TD-02 | Files that are too large slow reviews | Next |
| TD-03 | The database attack script was run by hand | Closed: no database |
| TD-04 | No font of its own, so Vietnamese looked different on each machine | Done: one font served from the site, guarded by a test |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../testing/">Testing</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
