---
title: Quality assurance (QA) · Home-service marketplace
tags:
  - Home-service marketplace
  - Tester
---

<p class="crumb"><a href="../">Home-service marketplace</a></p>

# Quality assurance (QA)

<p class="lede">How do you know every business rule is covered by a test?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

A booking is not one screen but a chain of states, and each rule depends on who presses, when, and how much money is in the wallet. A tampered app can also call the server directly. So every rule needs its normal case, its limits, and the moves that must be refused.

I took the 31 business rules from the business analysis, chose a technique for each, and wrote one test case per condition worth checking, traced back to its rule.

<div class="facts">
  <div class="fact"><div class="fact__num">31</div><div class="fact__label">business rules, each reached by at least one test case</div></div>
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">test design techniques, picked by what the rule looks like</div></div>
  <div class="fact"><div class="fact__num">93</div><div class="fact__label">test cases, traced in the RTM</div></div>
  <div class="fact"><div class="fact__num">10</div><div class="fact__label">modules, from the booking lifecycle to wallet top-ups</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I designed the test cases

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requirement</strong>One business rule the system must follow.</div>
  <div><span class="chain__n">2</span><strong>Analysis</strong>What can vary: inputs, states, who presses, money.</div>
  <div><span class="chain__n">3</span><strong>Technique</strong>The way to cut that into a few tests.</div>
  <div><span class="chain__n">4</span><strong>Test conditions</strong>Each thing to check, in one line.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Test cases</strong>Precondition, steps, test data, expected result.</div>
</div>

Every refusal gets its own test, not only the happy path: the wrong person, a skipped step, a stale screen, a tampered price. Where a rule is enforced on the server, a test calls the server directly, as a tampered app could.

### The techniques, in plain words

| Technique | What it means | Where I used it here |
|---|---|---|
| Equivalence partitioning (EP) | Split the inputs into groups the system treats the same way; one value stands for its whole group | Which job states hold a slot and which do not; a customer booking their own service |
| Boundary value analysis (BVA) | Test at each limit and just past it, where mistakes hide | A cancel reason of 3 characters and of 2; a start 59 minutes away; a wallet exactly at the fee and 1,000 đ short |
| Decision table | List every combination of conditions and the outcome each one must give | Who may press which button; package price against hourly price; balance against fees already held |
| State transition | Draw every state and the moves allowed between them; test each move, and try the moves that must be refused | The booking and the wallet top-up. Example: a requested booking cannot jump to in progress |
| Error guessing | Try the mistakes experience says happen: two clicks at once, an old screen, a forged request | Two accepts at the same moment; a stale screen; a second review on the same booking |

### One worked example: accepting with too little in the wallet

A provider pays the app's fee from a prepaid wallet, so a job must not be accepted when the wallet cannot cover its fee.

| Step | What it looks like |
|---|---|
| Requirement | BR-25: a provider may accept only when usable money (balance minus fees held for jobs already accepted, on the way or in progress) covers this job's fee |
| Analysis | Three things decide the answer: the balance, the fees already held, and this job's fee. Two accepts can also arrive at the same moment |
| Technique | BVA on usable money against the fee; a decision table for balance against held fees; error guessing for the race |
| Test conditions | Usable money equals the fee · 1,000 đ short · held fees reduce usable money · two accepts at once |
| Test cases | `TC-072` to `TC-075`, one per condition |

One of the four, written out:

<div class="aside" markdown>
**TC-073 · Accept with usable money 1,000 đ short**

**Precondition.** Booking B1 is requested at 200,000 đ, so its fee is 30,000 đ. Provider P1's balance is 29,000 đ.

1. As P1, accept B1. *Expected:* Accept is refused. The message names the fee (30,000) and the usable money (29,000) and points to the Wallet tab. B1 stays requested.
</div>

The other 92 follow the same shape. They are all in the download below.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### The test diagrams

How the tests are designed, how they trace back, and the two state models they walk. Click a diagram to open it over the page, then zoom and drag. These diagrams are wide: scroll sideways too.

=== "Test design"

    **Shows:** the path from a business rule to its test cases: the analysis, the technique chosen and the test conditions, with the wallet check on accept worked through.

    <div class="wide" markdown>

    [![Test design: a business rule analysed into processes, states and rules, the technique that fits (EP, BVA, decision table, state transition, error guessing), test conditions and test cases, with BR-25 worked through](../../images/housing-service-qa-test-design.svg){ .flow loading=lazy }](../../images/housing-service-qa-test-design.svg "Open full size")

    </div>

=== "Test levels"

    **Shows:** the three levels the test cases run at, who owns each, and what each covers: through the app and straight to the server owned by QA, unit checks owned by the developer.

    <div class="wide" markdown>

    [![Test levels: through the app and straight to the server owned by QA, unit checks owned by the developer, and what each level covers](../../images/housing-service-qa-test-levels.svg){ .flow loading=lazy }](../../images/housing-service-qa-test-levels.svg "Open full size")

    </div>

=== "Traceability"

    **Shows:** each module's business rules, the test cases that cover them and the techniques used.

    <div class="wide" markdown>

    [![Traceability: each module's business rules to its test cases and techniques](../../images/housing-service-qa-traceability.svg){ .flow loading=lazy }](../../images/housing-service-qa-traceability.svg "Open full size")

    </div>

=== "Booking states"

    **Shows:** every state a booking can be in. Each move carries the test cases that walk it, and the moves that must be refused are tested too.

    <div class="wide" markdown>

    [![Booking state diagram: requested, accepted, on the way, in progress, completed and cancelled, with the test cases on each move and the refused moves](../../images/housing-service-qa-booking-lifecycle.svg){ .flow loading=lazy }](../../images/housing-service-qa-booking-lifecycle.svg "Open full size")

    </div>

=== "Top-up states"

    **Shows:** a wallet top-up order: pending, paid or expired, with the test cases on each move. Only the server moves it, when the bank reports money in.

    <div class="wide" markdown>

    [![Top-up state diagram: pending, paid and expired, with the test cases on each move and the rules on amount, number pending and code format](../../images/housing-service-qa-topup-lifecycle.svg){ .flow loading=lazy }](../../images/housing-service-qa-topup-lifecycle.svg "Open full size")

    </div>

<details class="fold" markdown>
<summary>The RTM by module <span class="fold__n">10 rows, 93 cases</span></summary>

| Module | Rules | Test cases |
|---|---|---|
| Booking lifecycle | BR-01 to 06 | `TC-001` to `TC-019` |
| Price and time | BR-07 to 09 | `TC-020` to `TC-030` |
| Clashes | BR-10, 11 | `TC-031` to `TC-037` |
| Provider search | BR-12, 13 | `TC-038` to `TC-046` |
| Privacy | BR-14 to 16 | `TC-047` to `TC-051` |
| Reviews | BR-17 to 19 | `TC-052` to `TC-060` |
| Edit booking | BR-20 | `TC-061` to `TC-063`, and `TC-035` |
| Notifications and chat | BR-21 to 23 | `TC-064` to `TC-070` |
| Cash and app fee | BR-24 to 26, 31 | `TC-071` to `TC-080` |
| Wallet top-up | BR-27 to 30 | `TC-081` to `TC-093` |

A test case can cover more than one rule. The full matrix, rule by rule, is in the download.

</details>

## Download

The test case pack has the 31 rules by module, the full RTM, and all 93 test cases with the technique each comes from, the precondition, steps, test data and expected result. The diagrams come as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Home-Service-Test-Case.xlsx" download>Download the test case pack (.xlsx)</a><a class="btn" href="../../../downloads/Home-Service-QA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a></div>
