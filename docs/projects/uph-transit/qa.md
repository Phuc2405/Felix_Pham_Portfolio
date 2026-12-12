---
title: Testing · UPH Transit Payments
tags:
    - Unified Payment Hub
    - Tester
---

<p class="crumb"><a href="../">UPH Transit Payments</a></p>

# Testing

<p class="lede">How do you know the seven requirements are really covered?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

A transit tap is not pass or fail. The rider is through the gate before the bank answers, so a transaction moves through states, and every later action depends on the state it is in. I drew those states as two flow diagrams, read the requirements off them, and wrote one test case per branch.

The result is 40 test cases traced to 7 requirements, plus a written list of what the suite still does not cover. Later I ran them against an independent [simulation](engineering.md) of the flow, with the gaps, full rides and the page's own features added: 111 cases. The first run found three small bugs; all three were fixed and retested, and all 111 now pass.

<div class="facts">
  <div class="fact"><div class="fact__num">40</div><div class="fact__label">test cases from the case study, one per branch, traced to 7 requirements</div></div>
  <div class="fact"><div class="fact__num">111 / 111</div><div class="fact__label">cases pass on the simulation, after 3 small bugs were fixed</div></div>
  <div class="fact"><div class="fact__num">59 / 59</div><div class="fact__label">automated browser tests pass, on a laptop and a phone screen</div></div>
  <div class="fact"><div class="fact__num">111 / 111</div><div class="fact__label">rule checks on the command line pass</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I tested

<div class="chain">
  <div><span class="chain__n">1</span><strong>Flow diagram</strong>Every state, decision and outcome of a transaction.</div>
  <div><span class="chain__n">2</span><strong>Requirement</strong>Each decision node becomes a rule a team can build.</div>
  <div><span class="chain__n">3</span><strong>RTM</strong>Each rule, the branches it has, and the test for each branch.</div>
  <div><span class="chain__n">4</span><strong>Test case</strong>Precondition, steps, expected message.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Gap list</strong>What is still untested, and the risk if it stays that way.</div>
</div>

Every failure path gets its own test, not only the happy one: missing fields, the wrong state, a caller from outside the network, a repeated request. Payment APIs fail in specific, auditable ways, so the RTM stays close to one branch, one test.

### One worked example: First Ride Risk

When automatic Debt Recovery fails, some decline codes let the operator still collect the fare through First Ride Risk (FRR).

| Step | What it looks like |
|---|---|
| Flow signal | Post-decline flow: Debt Recovery **[Fail]** → FRR eligibility **[Yes / No]** |
| Requirement | `REQ-TRN-04` Grant FRR only after a failed Debt Recovery with an eligible reason code, and reject invalid, duplicate or ineligible requests |
| Branches in the RTM | Success · missing field · FRR already done · code not eligible · Debt Recovery already succeeded · unknown transaction · caller outside the network |
| Test cases | `TC-021` to `TC-027`, one per branch |

One of the seven, written out:

<div class="aside" markdown>
**TC-024 · FRR Failed: previous Debt Recovery's code not on the FRR-eligible list**

**Precondition.** The caller belongs to the transit network. The Debt Recovery attempt failed with a code that is not one of the eight eligible codes.

1. Submit an FRR request for that transaction. *Expected:* the system checks the Debt Recovery failure code against the eligible list.
2. Observe the response. *Expected:* "Transaction not eligible for First Ride Risk".
</div>

The other 39 follow the same shape. They are all in the download below.

### Three levels of testing on the simulation

| Level | What it checks | Result, 13 Dec 2026 |
|---|---|---|
| Test cases, run by hand | The 40 cases, 10 gap cases, 17 full rides, and 44 cases for the page itself: report, API console, bank codes, languages, links, dark theme | <span class="st st--ok">111 of 111 pass</span> |
| Automated browser tests | The same features clicked through in a real browser, on a laptop and a phone screen | <span class="st st--ok">59 of 59 pass</span> |
| Rule checks | The rules alone, without a browser: every state move, every bank code, every wrong API call | <span class="st st--ok">111 of 111 pass</span> |

The first run, on 12 Dec, found the 3 bugs in the last fold below. They were fixed and every level was run again on the live site.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### The test diagrams

How I designed the tests, how they trace back, and the two state models they walk. Click a diagram to open it over the page, then zoom and drag. These diagrams are wide: scroll sideways too.

=== "Test design"

    **Shows:** the path from a requirement to a test: the technique chosen, the cases, the three levels they run at, and a bug and its retest.

    <div class="wide" markdown>

    [![Test design flow: requirement, technique, cases, three levels of run, bug and retest](../../images/uph-transit-qa-test-design.svg){ .flow loading=lazy }](../../images/uph-transit-qa-test-design.svg "Open full size")

    </div>

=== "Test levels"

    **Shows:** what each of the three levels covers, and its result on 13 Dec 2026.

    <div class="wide" markdown>

    [![Test levels: 111 manual cases, 59 Playwright tests and 111 node checks, and what each covers](../../images/uph-transit-qa-test-levels.svg){ .flow loading=lazy }](../../images/uph-transit-qa-test-levels.svg "Open full size")

    </div>

=== "Traceability"

    **Shows:** each requirement, the tests that cover it, and the gaps.

    <div class="wide" markdown>

    [![Traceability: requirements to tests, with gaps](../../images/uph-transit-qa-traceability.svg){ .flow loading=lazy }](../../images/uph-transit-qa-traceability.svg "Open full size")

    </div>

=== "Trip states"

    **Shows:** every state a trip payment can be in. Each move carries the test cases that walk it; dashed rose moves must be refused, and are tested too.

    <div class="wide" markdown>

    [![State-transition test: a trip payment, with the test cases on each move and the refused moves](../../images/uph-transit-qa-trip-lifecycle.svg){ .flow loading=lazy }](../../images/uph-transit-qa-trip-lifecycle.svg "Open full size")

    </div>

=== "Debt states"

    **Shows:** what happens to a declined fare, and when the card is on the deny list, with the test cases on each move and the refused moves.

    <div class="wide" markdown>

    [![State-transition test: the debt and the deny list, with the test cases on each move and the refused moves](../../images/uph-transit-qa-debt-lifecycle.svg){ .flow loading=lazy }](../../images/uph-transit-qa-debt-lifecycle.svg "Open full size")

    </div>

<details class="fold" markdown>
<summary>The two flow diagrams <span class="fold__n">core journey, after a decline</span></summary>

[![Core journey flow: First Tap, Final Tap, Void, Refund and Transaction Inquiry, driven by the decline type](../../images/uph-transit-core-journey-flow.png){ loading=lazy }](../../images/uph-transit-core-journey-flow.png "Open full size")

[![Post-decline flow: Transaction Declined into Debt Recovery, and a failed Debt Recovery into First Ride Risk](../../images/uph-transit-post-decline-flow.png){ loading=lazy }](../../images/uph-transit-post-decline-flow.png "Open full size")

Two rules were settled after these were drawn. A successful FRR does not lift the block: the card stays on the deny list until the rider pays. And the rider can pay at any time, even after automatic Debt Recovery has failed.

</details>

<details class="fold" markdown>
<summary>The RTM by requirement <span class="fold__n">7 rows, 40 cases</span></summary>

| Requirement | Branches covered | Test cases |
|---|---|---|
| `REQ-TRN-01` First Tap | Success · missing field · Soft decline within and past the retry limit · card still owes a Hard-declined fare | `TC-001` to `TC-005` |
| `REQ-TRN-02` Final Tap | Success · missing field · already captured · voided · Soft within and past the limit · card owes a fare · unknown transaction · caller outside the network | `TC-006` to `TC-014` |
| `REQ-TRN-03` Debt Recovery | Success · missing field · already recovered · nothing to recover · unknown transaction · caller outside the network | `TC-015` to `TC-020` |
| `REQ-TRN-04` First Ride Risk | The seven branches above | `TC-021` to `TC-027` |
| `REQ-TRN-05` Transaction Inquiry | Success · unknown transaction · caller outside the network | `TC-028` to `TC-030` |
| `REQ-TRN-06` Void | Success · already voided · already captured · unknown transaction · caller outside the network | `TC-031` to `TC-035` |
| `REQ-TRN-07` Refund | Success · already refunded · never captured · unknown transaction · caller outside the network | `TC-036` to `TC-040` |

A caller outside the network always gets the generic "Transaction not found", so nothing about a transaction leaks to it.

</details>

<details class="fold" markdown>
<summary>What the suite does not cover yet <span class="fold__n">4 gaps</span></summary>

| Gap | Risk if untested | Test to add |
|---|---|---|
| Fare amount: zero, negative, over the aggregation cap | A bad fare reaches the bank, or a fare bug goes unseen | Negative cases for each |
| The same request sent twice | A client retry charges the rider twice | Replay a request; only one transaction exists |
| Partial refund, or a refund above the captured amount | Over-refund in a fare dispute | Partial refund passes; too large is refused |
| Deny list after FRR, and paying after a failed recovery | A card unblocked without payment, or a rider who wants to pay locked out | Gate refuses the card after FRR; paying lifts the block |

The simulation later added tests for all four (GAP-01 to GAP-10), and one more for a Hard decline at the first tap (GAP-11).

</details>

<details class="fold" markdown>
<summary>Bugs found on the simulation <span class="fold__n">3, all fixed</span></summary>

| Bug | Severity | What happens | Status |
|---|---|---|---|
| `BUG-005` | Minor | When the browser refuses to save, the report says runs are kept until the page closes, but does not show the run just made | <span class="st st--ok">Fixed, retested</span> |
| `BUG-006` | Trivial | On a 390 × 700 phone screen the Run button sits 12 px below the first screen | <span class="st st--ok">Fixed, retested</span> |
| `BUG-007` | Trivial | A saved time edited by hand into something that is not a time is still accepted in Chrome. Hardening only; no script can run | <span class="st st--ok">Fixed, retested</span> |

Each fix was retested with the same case on the live site before the bug was closed.

</details>

## Download

The full pack has the requirements, the complete RTM, all 40 test cases with preconditions and steps, the Hard and Soft decline reasons, the eight FRR-eligible codes and the gap list.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/UPH-Transit-Test-Case.xlsx" download>Download the test case pack (.xlsx)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../ba/">Business analysis</a><a href="../engineering/">Engineering</a></div>
