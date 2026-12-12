---
title: Testing · UPH Transit Payments
tags:
    - Unified Payment Hub
    - Tester
---

<p class="crumb"><a href="../">UPH Transit Payments</a></p>

# Testing

<p class="lede">How do you know the seven requirements are really covered?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-tested"><b>Level 2</b><strong>How I tested</strong>From flow to requirement to RTM to test case, one worked example</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Flow diagrams, the RTM by requirement, gaps, the full pack</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

A transit tap is not pass or fail. The rider is through the gate before the bank answers, so a transaction moves through states, and every later action depends on the state it is in. I drew those states as two flow diagrams, read the requirements off them, and wrote one test case per branch.

The result is 40 test cases traced to 7 requirements, plus a written list of what the suite still does not cover. All 40 were later run against an independent [simulation](engineering.md) of the flow, and pass.

<div class="facts">
  <div class="fact"><div class="fact__num">2</div><div class="fact__label">flow diagrams: the core journey, and what happens after a decline</div></div>
  <div class="fact"><div class="fact__num">7</div><div class="fact__label">requirements, each read off a branch of the flow</div></div>
  <div class="fact"><div class="fact__num">40</div><div class="fact__label">test cases, one per branch, traced in the RTM</div></div>
  <div class="fact"><div class="fact__num">4</div><div class="fact__label">gaps the suite does not cover yet, written down</div></div>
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

<p class="level"><b>Level 3</b> Detail</p>

## The detail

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

The simulation later added tests for all four (GAP-01 to GAP-10).

</details>

## Download

The full pack has the requirements, the complete RTM, all 40 test cases with preconditions and steps, the Hard and Soft decline reasons, the eight FRR-eligible codes and the gap list.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/UPH-Transit-Test-Case.xlsx" download>Download the test case pack (.xlsx)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../ba/">Business analysis</a><a href="../engineering/">Engineering</a></div>
