---
title: Engineering · Processville
---

<p class="crumb"><a href="../">Processville</a></p>

# Engineering

<p class="lede">How do you make a simulation you can trust?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-it-is-built"><b>Level 2</b><strong>How it is built</strong>Layers, stack, three decisions</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Review, performance, readiness, debt</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Customer traffic is a pure function of the seed and the day, so any day can be reset and replayed exactly.

Every finished payment posts balanced debit and credit lines, and the 2D map and 3D office read the same data, so both always agree. A test guards the boundary: the engine may not import the interface or the 3D library.

<div class="facts">
  <div class="fact"><div class="fact__num">5,675</div><div class="fact__label">unit tests; 5,667 pass even on a busy machine</div></div>
  <div class="fact"><div class="fact__num">100,000</div><div class="fact__label">transactions in the stress test, books balanced at the end</div></div>
  <div class="fact"><div class="fact__num">1.2 MB</div><div class="fact__label">compressed first-load budget, enforced by a test</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">type errors, leftover to-do notes, or unsafe HTML insertions</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it is built

<div class="chain">
  <div><span class="chain__n">Engine</span><strong>Pure simulation</strong>Arrivals, routes, decisions, postings. No interface code. Driven by a seed.</div>
  <div><span class="chain__n">Store</span><strong>One state</strong>The day, the queues, the ledger, the learner's place.</div>
  <div><span class="chain__n">Views</span><strong>2D map, 3D office, panels</strong>Read the store. The 3D code loads only when 3D is switched on.</div>
  <div class="chain--end"><span class="chain__n">Data</span><strong>The browser only</strong>Progress and records stay on the device. No account, no database (since 10 Dec 2026).</div>
</div>

| Layer | Choice | Why |
|---|---|---|
| Interface | React 18, TypeScript, Vite, Tailwind | Typed components and a fast build |
| State | Zustand | One store the 2D and 3D views both read |
| 3D | three.js through react-three-fiber | The office as components, loaded on demand |
| Data | The browser's own storage | Nothing personal leaves the device (Luật 91/2025/QH15). Until 10 Dec 2026: Supabase, Postgres with row-level security |
| Hosting | Vercel | Instant rollback to a previous release |
| Tests | Vitest, fast-check for property tests, Playwright for the browser | Rules checked with thousands of generated cases, not a handful |

### Three architecture decisions

| ID | Decision | Options considered | Consequence |
|---|---|---|---|
| ADR-003 | The engine is pure, separate from the interface and the 3D library, and deterministic by seed | Logic inside components; a pure engine | Fast tests with no browser and exact replay. 2D and 3D read one store |
| ADR-002 | No account and no database: everything stays in the browser; feedback goes through the user's own email app (10 Dec 2026, replacing direct database calls guarded by row-level security) | A server of my own; a hosted database with the rules in it; no server at all | Nothing on a server to attack or leak, and no cross-border transfer. The content policy allows connections only to the site itself. Progress no longer follows a learner to another device |
| ADR-001 | The released branch is a chain of snapshots of the working branch | Merge; squash; snapshot | A tidy release history that is easy to roll back. The detailed history lives only on the working branch, so that branch must be pushed |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Code review findings <span class="fold__n">6 rows</span></summary>

| ID | Area | Severity | Finding | Fix | Status |
|---|---|---|---|---|---|
| CR-01 | Architecture | Note | The engine imports neither the interface nor the 3D library, and a test guards this | — | Keep |
| CR-02 | Size | Minor | Eight files over 950 lines; the store mixes state, saving and demo data | Split the store into slices; split role-play by desk | Open |
| CR-03 | Accessibility | Major | A region hidden from screen readers still holds buttons that take keyboard focus | Make the region inert while hidden | Open |
| CR-04 | Tests | Minor | Some tests depend on machine speed: 8 fail when the whole suite runs on a busy machine | A separate slow-test command; timeouts by environment; measure a ratio, not an absolute | Open |
| CR-05 | Code quality | Note | Type check clean; no to-do notes; no unsafe HTML insertion or eval; 34 lazy imports | — | Keep |
| CR-06 | Testability | Minor | The sudden question arrives at random; a test cannot summon it | A seed, or a switch that exists only in the development build | Question raised |

</details>

<details class="fold" markdown>
<summary>Performance against budget <span class="fold__n">4 rows</span></summary>

Measured on the live site on 1 Dec 2026.

| ID | Measure | Budget | Result | Verdict |
|---|---|---|---|---|
| PF-01 | From opening the app to the mode chooser | 3 s on a desktop with a good connection | 11.0 s on the first visit; 2.8 and 2.6 s on the second and third | <span class="st st--wait">Partly: the first hit met a cold cache; to be measured again on a phone</span> |
| PF-02 | First-load size | 1.2 MB compressed | Within budget; the 3D office is a separate download | <span class="st st--ok">Pass</span> |
| PF-03 | Ledger postings per second over 100,000 transactions | More than 10,000 | 8,501 when the machine was busy; passes when run alone | <span class="st st--wait">Partly</span> |
| PF-04 | 3D triangles and draw calls at the default zoom | The budget in the test | Within budget | <span class="st st--ok">Pass</span> |

</details>

<details class="fold" markdown>
<summary>Operational readiness <span class="fold__n">7 rows</span></summary>

| ID | Area | Check | Status | Action |
|---|---|---|---|---|
| RD-01 | Build | Automated checks green on the released branch | <span class="st st--ok">Pass</span> | |
| RD-02 | Release | A release is a snapshot of the working branch | <span class="st st--ok">Pass</span> | |
| RD-03 | Backup | The working branch is on the remote | <span class="st st--ok">Pass</span> | Push often |
| RD-04 | Rollback | Back to the previous release in minutes | <span class="st st--ok">Pass</span> | |
| RD-05 | Observability | Know when the app fails on a user's machine | <span class="st st--no">Fail</span> | Minimal error reporting with no personal data |
| RD-06 | Database | Backed up, and a restore has been tried | <span class="st st--ok">Closed: no database since 10 Dec 2026</span> | |
| RD-07 | Security | Medium findings handled | <span class="st st--ok">Closed after this report: see the security page</span> | |

</details>

<details class="fold" markdown>
<summary>Technical debt register <span class="fold__n">4 rows</span></summary>

| ID | Item | Cost of leaving it | Fix | Size | When |
|---|---|---|---|---|---|
| TD-01 | Tests that depend on machine speed | False failures in the automated checks | Separate slow-test command; timeouts by environment | Small | Now |
| TD-02 | Files that are too large | Slow reviews, merge conflicts | Split by slice and by desk | Medium | Next |
| TD-03 | The database attack script is run by hand | A database change ships without the attacks being rerun | Closed: the database was removed on 10 Dec 2026; the build now fails if a call to it comes back | Medium | Done |
| TD-04 | No font of its own | Vietnamese text looks different on each machine | Serve one font from the site | Small | Now |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../testing/">Testing</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
