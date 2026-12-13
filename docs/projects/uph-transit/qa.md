---
title: Quality assurance · UPH Transit Payments
tags:
  - UPH Transit Payments
  - Quality assurance
---

<p class="crumb"><a href="../">UPH Transit Payments</a></p>

# Quality assurance

<p class="lede">How do you know the seven requirements are really covered?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

A transit tap is not pass or fail. The rider is through the gate before the bank answers, so a transaction moves through states, and every later action depends on the state it is in. I drew those states as two state diagrams, read the requirements off them, and wrote one test case per branch.

In all: 40 test cases traced to 7 requirements, plus a written list of what the suite still does not cover and the test to add for each gap.

<div class="facts">
  <div class="fact"><div class="fact__num">7</div><div class="fact__label">requirements, each read off a branch of the state diagrams</div></div>
  <div class="fact"><div class="fact__num">4</div><div class="fact__label">test design techniques, each picked for what the requirement looks like</div></div>
  <div class="fact"><div class="fact__num">40</div><div class="fact__label">test cases, one per branch, traced in the RTM</div></div>
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">gaps the suite does not cover yet, each with the test to add</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I designed the test cases

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requirement</strong>One rule the system must follow.</div>
  <div><span class="chain__n">2</span><strong>Analysis</strong>What can vary: inputs, states, who calls.</div>
  <div><span class="chain__n">3</span><strong>Technique</strong>The way to cut that into a few tests.</div>
  <div><span class="chain__n">4</span><strong>Test conditions</strong>Each thing to check, in one line.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Test cases</strong>Precondition, steps, expected message.</div>
</div>

Every failure path gets its own test, not only the happy one: missing fields, the wrong state, a caller from outside the network, a repeated request. Payment APIs fail in specific, auditable ways, so the RTM stays close to one branch, one test.

### The techniques, in plain words

| Technique | What it means | Where I used it here |
|---|---|---|
| Equivalence partitioning (EP) | Split the inputs into groups the system treats the same way; one value stands for its whole group | Decline codes: Soft or Hard. Callers: inside or outside the transit network |
| Boundary value analysis (BVA) | Test at each limit and just past it, where mistakes hide | Soft declines: the last allowed retry, and the one after it. Refunds: the full amount, and more than was captured |
| Decision table | List every combination of conditions and the outcome each one must give | First Ride Risk: has recovery failed, is the code eligible, has it been done already |
| State transition | Draw every state and the moves allowed between them; test each move, and try the moves that must be refused | A trip payment and a debt. Example: Final Tap on a voided trip must be refused |

### One worked example: First Ride Risk

When automatic Debt Recovery fails, some decline codes let the operator still collect the fare through First Ride Risk (FRR).

| Step | What it looks like |
|---|---|
| Requirement | `REQ-TRN-04` Grant FRR only after a failed Debt Recovery with an eligible reason code, and reject invalid, duplicate or ineligible requests |
| Analysis | Three facts decide the answer: has Debt Recovery failed, is its code one of the eight eligible, has FRR already been done. The request itself can also be incomplete, for an unknown transaction, or from a caller outside the network |
| Technique | A decision table for the three facts; state transition for "already done" and "already recovered"; EP for the caller |
| Test conditions | Success · missing field · FRR already done · code not eligible · Debt Recovery already succeeded · unknown transaction · caller outside the network |
| Test cases | `TC-021` to `TC-027`, one per condition |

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

### The test diagrams

How the tests are designed, how they trace back, and the two state models they walk. Click a diagram to open it over the page, then zoom and drag.

=== "Test design"

    **Shows:** the path from a requirement to its test cases: the analysis, the technique chosen and the test conditions, with automatic Debt Recovery worked through.

    <div class="wide" markdown>

    [![Test design: a requirement analysed into processes, states and rules, the technique that fits (EP, BVA, decision table, state transition), test conditions and test cases, with automatic Debt Recovery worked through](../../images/uph-transit-qa-test-design.svg){ .flow loading=lazy }](../../images/uph-transit-qa-test-design.svg "Open full size")

    </div>

=== "Test levels"

    **Shows:** the three levels the test cases run at, who owns each, what each covers, and where the same case is automated.

    <div class="wide" markdown>

    [![Test levels: manual test cases and browser tests owned by QA, unit checks owned by the developer, what each level covers and where the same case is automated](../../images/uph-transit-qa-test-levels.svg){ .flow loading=lazy }](../../images/uph-transit-qa-test-levels.svg "Open full size")

    </div>

=== "Traceability"

    **Shows:** each requirement, and the test cases, full rides and gap tests that cover it.

    <div class="wide" markdown>

    [![Traceability: each requirement to its test cases, journeys and gap tests](../../images/uph-transit-qa-traceability.svg){ .flow loading=lazy }](../../images/uph-transit-qa-traceability.svg "Open full size")

    </div>

=== "Trip states"

    **Shows:** every state a trip payment can be in. Each move carries the test cases that walk it; dashed rose moves must be refused, and are tested too.

    <div class="wide" markdown>

    [![Trip payment state diagram drawn by the owner: First Tap, Void, Final Tap and Refund decisions, Transaction Inquiry on every state, with the test cases on each move and the refused moves](../../images/uph-transit-qa-trip-lifecycle.svg){ .flow loading=lazy }](../../images/uph-transit-qa-trip-lifecycle.svg "Open full size")

    </div>

=== "Debt states"

    **Shows:** what happens to a declined fare, and when the card is on the deny list, with the test cases on each move and the refused moves. A successful First Ride Risk does not lift the block: the card stays on the deny list until the rider pays, and the rider can pay at any time.

    <div class="wide" markdown>

    [![Debt state diagram drawn by the owner: Debt Recovery, FRR eligibility and FRR outcomes, with automatic tries, the rider paying at any time, the test cases on each move and the refused calls](../../images/uph-transit-qa-debt-lifecycle.svg){ .flow loading=lazy }](../../images/uph-transit-qa-debt-lifecycle.svg "Open full size")

    </div>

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
<summary>What the suite does not cover yet <span class="fold__n">5 gaps</span></summary>

| Gap | Risk if untested | Test to add |
|---|---|---|
| Fare amount: zero, negative, over the aggregation cap | A bad fare reaches the bank, or a fare bug goes unseen | Negative cases for each |
| The same request sent twice | A client retry charges the rider twice | Replay a request; only one transaction exists |
| Partial refund, or a refund above the captured amount | Over-refund in a fare dispute | Partial refund is accepted; too large is refused |
| Deny list after FRR, and paying after a failed recovery | A card unblocked without payment, or a rider who wants to pay locked out | Gate refuses the card after FRR; paying lifts the block |
| A tap request without its chip data (EMV) | A tap that cannot be proved to come from the real card reaches the bank | First Tap, and a debt paid by tapping, are refused before the bank is asked |

On the simulation I later wrote test cases for the first four (GAP-01 to GAP-10), one for a Hard decline at the first tap (GAP-11), and two for a tap without its chip data (GAP-12, GAP-13).

</details>

## Download

The test case pack has the requirements, the complete RTM, all 40 test cases with the technique each comes from, preconditions, steps and expected results, the Hard and Soft decline reasons, the eight FRR-eligible codes and the gap list. The diagrams come as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/UPH-Transit-Test-Case.xlsx" download>Download the test case pack (.xlsx)</a><a class="btn" href="../../../downloads/UPH-Transit-QA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../ba/">Business analysis</a><a href="../engineering/">System development</a></div>
