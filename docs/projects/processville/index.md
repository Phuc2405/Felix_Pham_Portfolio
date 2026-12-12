---
title: Processville
hide:
  - toc
---

# Processville

<div class="pmeta"><span><b>Role</b> Product owner, BA, QA</span><span><b>Status</b> Live</span><span><b>Built with</b> React, TypeScript, three.js. No account, no server</span></div>

<p class="lede">A simulated bank in the browser, in Vietnamese and English. Customers queue, staff work their desks, payments travel from desk to desk, and every finished transaction is posted to the ledger.</p>

<div class="links-row"><a class="btn btn--solid" href="https://processville.vercel.app">Open the live app</a></div>

<div class="levels">
  <a href="#overview"><b>Level 1</b><strong>Overview</strong>The problem, the idea, the scope</a>
  <a href="#how-it-fits-together"><b>Level 2</b><strong>How it fits together</strong>One engine, four ways in, three decisions</a>
  <a href="#whats-inside"><b>Level 3</b><strong>The detail</strong>Each feature, then each role's work</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## Overview

<div class="summary3">
  <div><span class="label">The problem</span>Banking processes are taught as text and flowcharts. Learners never see how a payment actually moves.</div>
  <div><span class="label">The idea</span>Let them watch a whole bank run, follow one transaction, or sit at a desk and make the call.</div>
  <div><span class="label">Scope</span>18 chapters, 10 role-play desks, a ledger and an end-of-day report.</div>
</div>

<figure class="shot"><img src="../../images/projects/processville.jpg" alt="Screenshot of Processville" loading="lazy"></figure>

<div class="facts">
  <div class="fact"><div class="fact__num">205</div><div class="fact__label">short steps across 40 process pages, each following the drawn route</div></div>
  <div class="fact"><div class="fact__num">5,675</div><div class="fact__label">unit tests on the simulation, the ledger and the screens</div></div>
  <div class="fact"><div class="fact__num">29</div><div class="fact__label">requirements written back from the working app, each with evidence</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">personal data collected: no account, records kept on the device, feedback by the user's own email</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it fits together

One simulation engine produces everything on screen. It knows nothing about the screen: no interface code, no 3D code. Given the same seed and the same day it produces the same customers, the same decisions and the same ledger.

<div class="chain">
  <div><span class="chain__n">1</span><strong>Seed and day</strong>Decide which customers arrive, when, and what they want.</div>
  <div><span class="chain__n">2</span><strong>Process route</strong>Each payment follows the route of its process, desk by desk.</div>
  <div><span class="chain__n">3</span><strong>Decision</strong>Approved, rejected, or the customer gives up waiting.</div>
  <div><span class="chain__n">4</span><strong>Ledger</strong>A finished payment posts balanced debit and credit lines. A rejected one posts nothing.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Views</strong>2D map, 3D office, ledger panel and end-of-day report all read the same state.</div>
</div>

### Four ways in, chosen on the first screen

<div class="cols2">
  <div><span class="label">Learn</span><p><strong>Banking Academy.</strong> A course, chapter by chapter.</p><p><strong>Flow Explorer.</strong> Pick one process and walk it in five stages.</p></div>
  <div><span class="label">Experience</span><p><strong>Staff role-play.</strong> Sit at a desk and decide cases.</p><p><strong>Bank simulation.</strong> Run the whole bank and change its rules.</p></div>
</div>

### Three decisions that shape it

| Decision | Instead of | What it buys | What it costs |
|---|---|---|---|
| A pure engine, separate from the interface | Logic inside screen components | Fast tests with no browser; exact replay; 2D and 3D cannot disagree | A stricter boundary to keep |
| No account and no database: progress and records stay in the browser (since 10 Dec 2026) | Accounts in a hosted database, which I built and then removed | Nothing personal leaves the device, so there is no cross-border transfer under Vietnam's personal-data law (Luật 91/2025/QH15), and nothing on a server to attack | Progress no longer follows a learner to another device; no shared scoreboard |
| The released branch is a chain of snapshots of the working branch | Merging the working branch | A clean history that is easy to roll back | The detailed history lives only on the working branch |

<p class="level"><b>Level 3</b> Detail</p>

## What's inside

Open a card for the detail.

<div class="cards cards--inside">

  <div class="card card--open"><span class="card__title">Banking Academy</span><span class="card__text">18 chapters. Each follows one transaction desk by desk, with a question at every check.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>How a chapter works.</strong> Each chapter is tied to one process and to the desks it passes on the map. A step card says what happens and shows the line this payment adds to the ledger.</p>
      <p><strong>Depth on demand.</strong> One fold per step, "learn more", holds what to remember and what can go wrong.</p>
      <p><strong>Progress.</strong> The course shows all 18 chapters in order and how many are done. Pressing a desk named in a chapter moves the map to it.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Flow Explorer</span><span class="card__text">Run any banking process once and read its route, journal, ledger postings and messages.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Five stages.</strong> Overview, who takes part, step by step, value and risk, then watch it run. Every stage after the first has a way back.</p>
      <p><strong>The map follows the text.</strong> Choosing a role lights its desk; each step lights its stretch of the route, and the map zooms to hold every desk of that step. 2D and 3D behave the same.</p>
      <p><strong>A rule I changed.</strong> The panel used to remember where you stopped in each process. Now it starts again at the overview whenever you arrive from another process, so a learner always reads from the top.</p>
      <p><strong>Size.</strong> 205 short steps over 40 process pages. Text size can be stepped up or down and is remembered.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Staff role-play</span><span class="card__text">Sit at one of 10 desks, such as AML, eKYC, fraud or card disputes, and make the call.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>The ten desks.</strong> Anti-money-laundering, electronic identity checks, fraud, card disputes, buy-now-pay-later, teller, SWIFT, bancassurance, savings and reconciliation.</p>
      <p><strong>A shift.</strong> A case arrives with the data a real clerk would see. You decide, then see the consequence, the ledger entry and your accuracy.</p>
      <p><strong>The manager's question.</strong> At a random moment a question covers the case desk with a countdown, while the day's clock keeps running. Run out of time and it counts as wrong.</p>
      <p><strong>Your records.</strong> "Kỷ lục của bạn" keeps your best results by difficulty, in this browser only. A record is only written when it beats the old one. The shared online scoreboard was removed with the account.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Bank simulation</span><span class="card__text">The whole bank day after day. Change the speed, the rules, and switch on incidents.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>A day.</strong> Customers are let in until 16:45. At 17:00 the doors close and whoever is still waiting goes home. A customer who gives up is recorded as a timeout and posts nothing.</p>
      <p><strong>The clock.</strong> Several speeds, and a timeline you can drag to any minute. The same seed replays the day exactly.</p>
      <p><strong>Rules you can change.</strong> The fraud threshold, how much runs with no human involved, the tolerance, with a preview of tomorrow.</p>
      <p><strong>Incidents.</strong> Choose how often a system goes down, a queue surges or fraud spikes.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">2D map and 3D office</span><span class="card__text">The same bank in two views. Click any desk or person to see the queue and the work.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>One source.</strong> Both views read the same state, so they cannot show different banks. Pressing a desk or a person opens the same panel in either.</p>
      <p><strong>Kept within a budget.</strong> The 3D office has a limit on triangles and draw calls, checked by a test. The first load has a size budget of 1.2 MB compressed, also checked by a test.</p>
      <p><strong>On a phone.</strong> Held upright, the process text becomes a sheet under the map that stops at three heights, and the map frames the desks of the step being read.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">No account, no personal data</span><span class="card__text">The sign-in, the database, the online scoreboard and the feedback form were taken out on purpose.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Why.</strong> Vietnam's personal-data law (Luật 91/2025/QH15) treats data held on a foreign server as a cross-border transfer, which needs a filed impact assessment. A free learning app does not need a learner's email to work, so I removed the reason to collect it rather than file for it.</p>
      <p><strong>What replaced it.</strong> Progress and "Kỷ lục của bạn" (your records) stay in the browser. Feedback opens the user's own email app with the message already written, so Processville receives and stores nothing. The privacy and terms pages were rewritten to match.</p>
      <p><strong>How it is held in place.</strong> The content policy lets the page connect only to its own site, and the release build is refused if it still contains a call to the old database or form service. Old sign-in keys left in a browser are cleared on start.</p>
      <p><strong>What it costs.</strong> No progress across devices and no shared scoreboard. Released on 12 Dec 2026, after testing on a phone.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Ledger and reports</span><span class="card__text">Double-entry postings, trial balance, statements and an end-of-day P&amp;L.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>The rule.</strong> Every finished transaction posts at least one debit and one credit that add up. Example: a 100 dollar withdrawal debits customer deposits 100 and credits teller cash 100.</p>
      <p><strong>During the day.</strong> The ledger panel shows the lines and a running trial balance.</p>
      <p><strong>End of day.</strong> A profit-and-loss waterfall, capital, approval rate, reasons for rejection, the night shift, and lessons to take away. The day and the raw transactions export as CSV.</p>
      <p><strong>Under load.</strong> A stress test pushes 100,000 transactions through and requires the books to balance at the end.</p>
    </div>
  </div>

</div>

## What each role did

Each page goes from a one-minute answer down to the tables behind it.

<div class="cards cards--roles">
  <a class="card" href="product/"><span class="card__title">Product</span><span class="card__text">Four ways into one bank, chosen on the first screen.</span><span class="card__more">Read more</span></a>
  <a class="card" href="business-analysis/"><span class="card__title">Business analysis</span><span class="card__text">Real banking processes decide each payment's route.</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">Engineering</span><span class="card__text">A day you can replay exactly, and a ledger that balances.</span><span class="card__more">Read more</span></a>
  <a class="card" href="testing/"><span class="card__title">Testing</span><span class="card__text">29 test cases and a release recommendation.</span><span class="card__more">Read more</span></a>
  <a class="card" href="security/"><span class="card__title">Security</span><span class="card__text">Checked what a stranger could read, then removed the data altogether.</span><span class="card__more">Read more</span></a>
  <a class="card" href="seo/"><span class="card__title">SEO</span><span class="card__text">What a search engine can and cannot see of it.</span><span class="card__more">Read more</span></a>
</div>
