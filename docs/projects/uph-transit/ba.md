---
title: Business analysis · UPH Transit Payments
tags:
  - UPH Transit Payments
  - Business analysis
---

<p class="crumb"><a href="../">UPH Transit Payments</a></p>

# Business analysis

<p class="lede">How does a tap at the gate become a payment the bank will accept?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The city wanted passengers to tap any contactless bank card at the gate. Behind that tap sit several parties: the terminal at the gate, the fare system, a payment hub, the acquiring bank with its payment gateway, and the cardholder's bank. Each works under card-scheme rules for certification, data and liability.

I worked out which party does what and where, which processes the business needs, and turned them into seven requirements and seven API operations that the engineering and test teams could build and test against. They cover the payment hub: taking the payment and passing it to the gateway in the right format. Working out the fare stays with the fare system; clearing and settlement stay with the gateway and the bank.

<div class="facts">
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">parties, in three places: the station, the operator, the card payment side</div></div>
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">processes the business needs, from the tap to settlement</div></div>
  <div class="fact"><div class="fact__num">7</div><div class="fact__label">requirements, each traced to a process</div></div>
  <div class="fact"><div class="fact__num">7</div><div class="fact__label">API operations the fare system calls</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I analysed it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Who does what, where</strong>Each party's job, and what it may not do.</div>
  <div><span class="chain__n">2</span><strong>Processes needed</strong>Every situation the business has to handle.</div>
  <div><span class="chain__n">3</span><strong>Requirements</strong>One per capability, traced to its process.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>APIs</strong>The operations the fare system calls.</div>
</div>

### Who does what, and where

| Where | Party | What it does | What it may not do |
|---|---|---|---|
| Station | Cardholder | Taps in and out; pays a debt if a fare was declined | |
| Station | Terminal at the gate | Reads the card, checks the deny list, opens or holds the gate | Decide the fare |
| Operator | Fare system | Works out the fare, keeps journeys, runs the end-of-day batch | Talk to the bank directly |
| Operator | Payment hub | One payment entry point for every terminal vendor; keeps the deny list; runs recovery | Store full card numbers: a masked number and a hash only |
| Card payments | Acquiring bank and payment gateway | Sends requests to the card's bank; issues the token for later attempts; settles the money | |
| Card payments | Cardholder's bank | Approves or declines; its code decides Soft or Hard | |

### The processes the business needs

| Process | Why the business needs it | Who takes part |
|---|---|---|
| Flat fare (KFT) | Buses charge the same fare for every ride, known at the tap | Cardholder, terminal, hub, gateway |
| Distance fare (MTT) | Trains and ferries charge by distance, known only at the end of the trip or day | Cardholder, terminal, fare system, hub, gateway |
| Automatic Debt Recovery | The bank can decline after the rider has already travelled | Hub, gateway, terminal network |
| Cardholder pays a debt | A blocked rider needs a way to pay and ride again | Cardholder, terminal or app, hub, gateway |
| First Ride Risk | Some declines can still be collected, up to one ride | Fare system, hub, gateway |
| Clearing and settlement | Approved fares must turn into money in the operator's account | Payment gateway, acquiring bank, card schemes, operator, fare system |

**Each process is drawn step by step** in [The six process flows](#the-six-process-flows) below, all six on view at once. The [use case diagram](#who-uses-the-payment-hub-and-for-what) shows who starts each one.

### Requirements, from the processes

| REQ-ID | Requirement | From process |
|---|---|---|
| `REQ-TRN-01` | First Tap | Flat fare, distance fare |
| `REQ-TRN-02` | Final Tap | Distance fare |
| `REQ-TRN-03` | Debt Recovery | Automatic recovery, cardholder pays |
| `REQ-TRN-04` | First Ride Risk | First Ride Risk |
| `REQ-TRN-05` | Transaction Inquiry | Reconciliation and disputes |
| `REQ-TRN-06` | Void | Distance fare, when nothing is charged |
| `REQ-TRN-07` | Refund | Disputes and fare corrections |

### APIs, from the requirements

One operation per requirement. The terminal or the fare system calls each one on the payment hub; the hub runs automatic Debt Recovery itself.

| API | What it does | Who calls it, and when |
|---|---|---|
| First Tap | Asks the card's bank to approve the card. A flat fare is charged at once; a distance fare opens a travel cycle and keeps a token for the charge later. The request carries the chip data read at the tap, which passes through the hub to the gateway and is never stored. | Terminal for a flat fare, fare system for a distance fare, when a rider taps in |
| Final Tap | Charges the total of a travel cycle as one payment. | Fare system, when the cycle closes: tap out, fare cap or end of the travel period |
| Debt Recovery | Collects a fare the bank declined after the rider had already travelled. | Payment hub on days 1, 4, 9 and 14; terminal or app whenever the cardholder pays |
| First Ride Risk | Asks the card's bank to pay the operator for one ride when recovery has failed. | Fare system, at the end of the travel period |
| Transaction Inquiry | Looks up the caller's own journeys and payments. | Terminal or app, to show a rider what the card owes; fare system or operator staff, for a statement or a dispute |
| Void | Cancels an approved hold before any money moves. | Fare system, when a cycle ends with nothing to charge |
| Refund | Gives back money already charged, in full or in part. | Fare system, after an overcharge, a double charge or a settled dispute |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### The six process flows

One diagram per process, drawn in BPMN 2.0: who does what, and when. Pick a process. Read each one left to right: a band is one party, a diamond is a decision, and each circle on the right is one way the process ends. Click a diagram to open it over the page, then zoom and drag.

=== "Flat fare"

    **When:** a rider taps on a bus with a fixed fare. **Ends:** fare charged, or card on the deny list.

    <div class="wide" markdown>

    [![Flat fare in BPMN: tap, deny-list check, then the bank approves or declines, each with its own end](../../images/uph-transit-flow-flat-fare.svg){ .flow loading=lazy }](../../images/uph-transit-flow-flat-fare.svg "Open full size")

    </div>

=== "Distance fare"

    **When:** a rider taps in on a train or ferry; the fare is known at tap out, a fare cap, or the end of the travel period (24 hours at most). **Ends:** the aggregated fare charged, or a debt.

    <div class="wide" markdown>

    [![Distance fare in BPMN: First Tap verifies the card, the fare system adds up the fares, Final Tap charges the total or leaves a debt](../../images/uph-transit-flow-distance-fare.svg){ .flow loading=lazy }](../../images/uph-transit-flow-distance-fare.svg "Open full size")

    </div>

=== "Automatic recovery"

    **When:** the day after a Hard decline, then on days 4, 9 and 14. **Ends:** fare collected and card unblocked, or recovery stops.

    <div class="wide" markdown>

    [![Automatic recovery in BPMN: up to four tries on days 1, 4, 9 and 14, ending in debt paid, a debt that goes to First Ride Risk, or a card blocked until the rider pays](../../images/uph-transit-flow-auto-recovery.svg){ .flow loading=lazy }](../../images/uph-transit-flow-auto-recovery.svg "Open full size")

    </div>

=== "Cardholder pays"

    **When:** any time the card owes a fare, also after automatic recovery has failed. **Ends:** debt paid and card unblocked, or nothing changes.

    <div class="wide" markdown>

    [![Cardholder pays in BPMN: the amount is looked up, then cash, same card or online, and the card is unblocked or stays blocked](../../images/uph-transit-flow-cardholder-pays.svg){ .flow loading=lazy }](../../images/uph-transit-flow-cardholder-pays.svg "Open full size")

    </div>

=== "First Ride Risk"

    **When:** at the end of the travel period, for a failed recovery with one of eight eligible codes. **Ends:** the operator is paid up to one ride; the card stays blocked until the rider pays.

    <div class="wide" markdown>

    [![First Ride Risk in BPMN: the fare system asks, the hub checks eligibility and captures at most one ride](../../images/uph-transit-flow-first-ride-risk.svg){ .flow loading=lazy }](../../images/uph-transit-flow-first-ride-risk.svg "Open full size")

    </div>

=== "Settlement"

    **When:** end of every day. **Ends:** money in the operator's account, differences cleared with the acquiring bank. It runs outside the hub; the hub's part is a record of every fare that the operator can look up when reconciling.

    <div class="wide" markdown>

    [![Clearing and settlement in BPMN: the gateway's daily capture file, the bank's clearing file, deposit and settlement report, then the operator reconciles](../../images/uph-transit-flow-settlement.svg){ .flow loading=lazy }](../../images/uph-transit-flow-settlement.svg "Open full size")

    </div>

### Who uses the payment hub, and for what

**Shows:** the rider, the operator and the clock start the six processes; the terminal and the fare system call the seven API operations; the payment gateway and the cardholder's bank answer. A dashed arrow means the process always runs that operation. Click the diagram to open it over the page, then zoom and drag.

<div class="wide" markdown>

[![Use cases: rider, operator and clock start the six processes, the terminal and the fare system call the seven API operations, the payment gateway and the cardholder's bank answer](../../images/uph-transit-use-case.svg){ .flow loading=lazy }](../../images/uph-transit-use-case.svg "Open full size")

</div>

The states a trip and a debt can be in are drawn on the [QA page](qa.md), where each move carries the tests that walk it. The data the hub keeps and where card data goes are on the [system development page](engineering.md).

<details class="fold" markdown>
<summary>Requirements and APIs in full <span class="fold__n">7 rows</span></summary>

| REQ-ID | Rules the requirement adds | API outcomes and what each means |
|---|---|---|
| `REQ-TRN-01` First Tap | Keep the token. Classify every decline: Soft allows up to three tries, Hard stops at once. Refuse a request with a missing field without calling the bank | <ol class="outcomes"><li><b>Transaction Authorized</b>: approved; the token is kept</li><li><b>First tap failed</b>: Soft decline; the tap may be tried again</li><li><b>First tap failed. Debt recovery required</b>: Soft tries used up; the card is deny-listed and a debt opens</li><li><b>Transaction Declined. Debt Recovery required</b>: Hard decline; no retry, deny list and debt at once</li></ol> |
| `REQ-TRN-02` Final Tap | Same Soft / Hard rules as First Tap. Capture each cycle once; refuse a duplicate, a late or an invalid request | <ol class="outcomes"><li><b>Transaction Captured</b>: the total is charged and the cycle closes</li><li><b>Final tap failed</b>: Soft decline; tried again later</li><li><b>Final tap failed. Debt recovery required</b>: Soft tries used up; deny list and debt</li><li><b>Transaction Declined. Debt Recovery required</b>: Hard decline; deny list and debt</li><li><b>Already captured or voided</b>: a repeat request; nothing is charged twice</li></ol> |
| `REQ-TRN-03` Debt Recovery | At most four automatic tries in 14 days; a code the bank will never approve stops them early. The cardholder can pay at any time, even after automatic tries have stopped | <ol class="outcomes"><li><b>Debt Recovery Successful</b>: the debt is paid and the card leaves the deny list</li><li><b>Invalid card for Debt Recovery</b>: the card owes nothing; nothing is charged</li><li><b>Already conducted Debt Recovery</b>: the debt was settled before; nothing is charged twice</li></ol> |
| `REQ-TRN-04` First Ride Risk | Only after a failed recovery with one of eight eligible codes, and capped at one ride. The card stays on the deny list until the rider pays | <ol class="outcomes"><li><b>Processed successfully</b>: the operator is paid for one ride at most</li><li><b>Not eligible</b>: recovery has not failed yet, or the code is not one of the eight</li><li><b>Already conducted</b>: this debt has had its one ride; nothing is paid twice</li></ol> |
| `REQ-TRN-05` Transaction Inquiry | Search by card hash, transaction or date range. Only the caller's own transactions | <ol class="outcomes"><li><b>Journey list</b>: each journey with its fare and status</li><li><b>Debt status</b>: what the card still owes, if anything</li><li><b>Deny-list status</b>: whether the gate will accept the card</li><li><b>Not found</b>: unknown, or another merchant's transaction</li></ol> |
| `REQ-TRN-06` Void | Only an approved hold that was never captured, and only the caller's own | <ol class="outcomes"><li><b>Transaction voided successfully</b>: the hold is released; no money moved</li><li><b>Transaction already voided</b>: a repeat request; nothing changes</li><li><b>Transaction not eligible to void</b>: already captured or declined; a captured fare needs a Refund</li></ol> |
| `REQ-TRN-07` Refund | Only a captured fare, never more than was captured, and only the caller's own | <ol class="outcomes"><li><b>Transaction refunded successfully</b>: money goes back to the card, in full or in part</li><li><b>Transaction already refunded</b>: nothing is paid back twice</li><li><b>Transaction not eligible to refund</b>: nothing was captured; an uncaptured hold needs a Void</li></ol> |

Every field of every operation is in the download. The [QA page](qa.md) traces each requirement to its test cases.

</details>

## Download

The full pack also has the business case (pain points, objectives, scope), the parties, all six processes as one row per message, the requirements, and every API operation with its fields and outcomes.

The diagrams come as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/UPH-Transit-BA-Pack.xlsx" download>Download the business analysis pack (.xlsx)</a><a class="btn btn--solid" href="../../../downloads/UPH-Transit-BA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../qa/">Quality assurance</a><a href="../engineering/">System development</a></div>
