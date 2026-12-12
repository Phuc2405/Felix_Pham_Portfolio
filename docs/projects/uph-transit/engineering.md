---
title: Engineering · UPH Transit Payments
tags:
    - Unified Payment Hub
---

<p class="crumb"><a href="../">UPH Transit Payments</a></p>

# Engineering

<p class="lede">Does the case study hold up when it has to run?</p>

<div class="links-row"><a class="btn btn--solid" href="https://uph-transit-sim.vercel.app">Open the simulation</a></div>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-it-is-built"><b>Level 2</b><strong>How it is built</strong>From requirement to code to test, one worked example</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Where each requirement lives, choices, limits, results</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

After the engagement I turned the public case study into a working simulation. Pick one of 25 scenarios, choose the code the bank answers with, and watch each message move between the six parties, step by step. You can also ride freely with a test card, or send 32 deliberately wrong API calls. It runs entirely in the browser, sends nothing anywhere, and uses no real card, bank or gateway.

The same 40 test cases from the [test page](qa.md) run against it, along with tests for the gaps that page lists and complete rides from start to finish. Building it surfaced two rules the case study had not settled, and I decided both.

<div class="facts">
  <div class="fact"><div class="fact__num">40 / 40</div><div class="fact__label">case-study test cases pass on the simulation</div></div>
  <div class="fact"><div class="fact__num">67 / 67</div><div class="fact__label">cases, gaps and full rides, runnable on the page itself</div></div>
  <div class="fact"><div class="fact__num">204 / 204</div><div class="fact__label">click-through checks in a real browser, phone and desktop</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">network requests: the page is not allowed to make any</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it is built

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requirement</strong>REQ-TRN-01 to 07 and the two flow diagrams.</div>
  <div><span class="chain__n">2</span><strong>Transition table</strong>Every legal move between states. Anything else throws an error.</div>
  <div><span class="chain__n">3</span><strong>Engine</strong>All the rules in one file: codes, Soft and Hard, fares, limits, the simulated parties.</div>
  <div><span class="chain__n">4</span><strong>Scene</strong>Draws the engine's trace. It holds no rule of its own.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Tests</strong>One test list, run by the page and by the command line.</div>
</div>

### One worked example: a card that cannot be collected

| Step | What it looks like |
|---|---|
| Requirement | `REQ-TRN-03` Debt Recovery, and the case study's rule that a code outside the FRR list is a dead end |
| Question it raised | Dead end for whom? If the rider wants to pay, can they? The case study did not say |
| Decision | Dead end for automatic collection only. The rider can always pay by cash, card or online, and paying lifts the block |
| In the transition table | Three new moves: Debt Recovery Failed, FRR Succeeded and FRR Failed can each go to Debt Recovery Succeeded when the rider pays |
| Tests | Three full rides, JRN-15 to 17. In JRN-15 the bank answers 54: no more automatic tries and no FRR, a declined card payment changes nothing, cash clears the debt and the gate opens again |
| On the page | "Automatic collection failed (54). The card stays blocked until the rider pays." Try it: [the dead-end scenario](https://uph-transit-sim.vercel.app/?demo=deadEnd) |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Where each requirement lives <span class="fold__n">7 rows</span></summary>

| Requirement | In the engine | Tests |
|---|---|---|
| `REQ-TRN-01` First Tap | `firstTap` | TC-001 to 005, one full ride |
| `REQ-TRN-02` Final Tap | `finalTap`, `captureFare` | TC-006 to 014, three full rides |
| `REQ-TRN-03` Debt Recovery | `debtRecovery`, the end-of-day schedule | TC-015 to 020, seven full rides |
| `REQ-TRN-04` First Ride Risk | `frr`, with the Share Liability Limit | TC-021 to 027, two full rides |
| `REQ-TRN-05` Transaction Inquiry | `inquiry` | TC-028 to 030 |
| `REQ-TRN-06` Void | `voidTxn` | TC-031 to 035, one full ride |
| `REQ-TRN-07` Refund | `refund`, full or partial | TC-036 to 040, two gap cases |

</details>

<details class="fold" markdown>
<summary>Design and safety choices <span class="fold__n">6 rows</span></summary>

| Choice | Why |
|---|---|
| Rules in one file, behind a transition table | An illegal move fails loudly instead of quietly corrupting a transaction |
| The drawing reads a trace and decides nothing | What you see is exactly what the engine did |
| One test list for the page and the command line | Visitors run the same checks I run |
| No card-number field: pick one of five test cards | Nobody can type a real card into it |
| The browser is told to block every outside request | Nothing a visitor does can leave the page |
| A test fails if a real scheme, gateway or bank name appears | The simulation stays generic, as the agreement requires |

</details>

<details class="fold" markdown>
<summary>What I decided, and what a simulation cannot prove <span class="fold__n">decisions, limits</span></summary>

**Decided by me.** Build only from the public case study pages. A flat 2D scene, not 3D. English and Vietnamese. A successful First Ride Risk keeps the card blocked until the rider pays. The rider can always pay a debt. An AI assistant drafted the code to these rules; I set them and checked the result.

**Assumed where the case study is silent**, among others: three Soft declines before one counts as Hard; automatic retries on days 1, 4, 9 and 14; First Ride Risk covers at most one ride and the operator absorbs the rest; a tap in without a tap out is charged the highest single fare.

**Cannot prove.** How a real bank answers: here the answer is whatever code you choose. Real timing: one click is one day. Card security: there is no real cryptogram or 3-D Secure challenge, and those steps are labelled as simulated. Real settlement files, fees or chargebacks.

</details>

<details class="fold" markdown>
<summary>Checks run <span class="fold__n">3 suites</span></summary>

| Suite | Where | Result |
|---|---|---|
| Unit and rule tests: the 40 cases, 10 gaps, 17 full rides, every scenario and bank code, every wrong API call, both languages | Command line | <span class="st st--ok">108 of 108 pass</span> |
| Click-through of the real page, English at 1280 px and Vietnamese at 390 px: all 25 scenarios and 32 wrong API calls, text contrast and size, and that nothing on the page moves while the diagram plays | Headless browser | <span class="st st--ok">204 of 204 pass</span> |
| The live site: security headers present, only the page files served, no console errors | Production | <span class="st st--ok">Pass</span> |

</details>

## Download

Every case, gap and full ride with its expected and actual result.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/UPH-Transit-Simulation-Test-Results.xlsx" download>Download the simulation test results (.xlsx)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../ba/">Business analysis</a><a href="../qa/">Testing</a></div>
