---
title: Business analysis · UPH Transit Payments
tags:
    - Unified Payment Hub
    - ITBA
---

<p class="crumb"><a href="../">UPH Transit Payments</a></p>

# Business analysis

<p class="lede">How do you charge a fare when you only know the price at the end of the trip?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The city wanted passengers to tap any contactless bank card at the gate. Behind that tap sit several parties: the terminal at the gate, the fare system, a payment hub, the acquiring bank with its payment gateway, and the cardholder's bank. Each works under card-scheme rules for certification, data and liability.

I worked out which party does what and where, which processes the business needs, and turned them into seven requirements and seven API operations that the engineering and test teams could build and test against.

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
| Distance fare (MTT) | Trains and ferries charge by distance, known only at the end of the trip or day | Cardholder, terminal, hub, gateway |
| Automatic Debt Recovery | The bank can decline after the rider has already travelled | Hub, gateway, terminal network |
| Cardholder pays a debt | A blocked rider needs a way to pay and ride again | Cardholder, terminal or app, hub, gateway |
| First Ride Risk | Some declines can still be collected, up to one ride | Fare system, hub, gateway |
| Clearing and settlement | Approved fares must turn into money in the operator's account | Hub, acquiring bank, card schemes, operator |

### Requirements, from the processes

| REQ-ID | Requirement | From process |
|---|---|---|
| `REQ-TRN-01` | First Tap | Flat fare, distance fare |
| `REQ-TRN-02` | Final Tap | Distance fare |
| `REQ-TRN-03` | Debt Recovery | Automatic recovery, cardholder pays |
| `REQ-TRN-04` | First Ride Risk | First Ride Risk |
| `REQ-TRN-05` | Transaction Inquiry | Settlement and disputes |
| `REQ-TRN-06` | Void | Distance fare, when nothing is charged |
| `REQ-TRN-07` | Refund | Disputes and fare corrections |

### APIs, from the requirements

First Tap · Final Tap · Debt Recovery · First Ride Risk · Transaction Inquiry · Void · Refund. One operation per requirement, all called by the fare system through the payment hub.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Process flows

Who does what, and when. Pick a process. Read each one top to bottom; a tinted band is one case, and the sentence at its top says when it happens. Click a diagram to open it full size.

=== "Flat fare"

    **When:** a rider taps on a bus with a fixed fare. **Ends:** fare charged, or card on the deny list.

    [![Flat fare: tap, deny-list check, then the bank approves or declines](../../images/uph-transit-flow-flat-fare.svg){ .flow loading=lazy }](../../images/uph-transit-flow-flat-fare.svg "Open full size")

=== "Distance fare"

    **When:** a rider taps in on a train or ferry; the fare is known at tap out, a fare cap, or the end of the travel period (24 hours at most). **Ends:** the aggregated fare charged, or a debt.

    [![Distance fare: First Tap verifies the card, fares add up, Final Tap charges the total](../../images/uph-transit-flow-distance-fare.svg){ .flow loading=lazy }](../../images/uph-transit-flow-distance-fare.svg "Open full size")

=== "Automatic recovery"

    **When:** the day after a Hard decline, then on days 4, 9 and 14. **Ends:** fare collected and card unblocked, or recovery stops.

    [![Automatic recovery: up to four tries on days 1, 4, 9 and 14](../../images/uph-transit-flow-auto-recovery.svg){ .flow loading=lazy }](../../images/uph-transit-flow-auto-recovery.svg "Open full size")

=== "Cardholder pays"

    **When:** any time the card owes a fare, also after automatic recovery has failed. **Ends:** debt paid and card unblocked, or nothing changes.

    [![Cardholder pays: cash, same card or online, then the card is unblocked or stays blocked](../../images/uph-transit-flow-cardholder-pays.svg){ .flow loading=lazy }](../../images/uph-transit-flow-cardholder-pays.svg "Open full size")

=== "First Ride Risk"

    **When:** at the end of the travel period, for a failed recovery with one of eight eligible codes. **Ends:** the operator is paid up to one ride; the card stays blocked until the rider pays.

    [![First Ride Risk: the operator is paid up to one ride at the end of the travel period](../../images/uph-transit-flow-first-ride-risk.svg){ .flow loading=lazy }](../../images/uph-transit-flow-first-ride-risk.svg "Open full size")

=== "Settlement"

    **When:** end of every day. **Ends:** money in the operator's account, differences traced as disputes.

    [![Clearing and settlement: daily file, clearing, funds and report to the operator](../../images/uph-transit-flow-settlement.svg){ .flow loading=lazy }](../../images/uph-transit-flow-settlement.svg "Open full size")

<details class="fold" markdown>
<summary>Business case <span class="fold__n">5 pain points, scope</span></summary>

| # | Pain point | Business impact |
|---|---|---|
| 1 | No bank card acceptance | Passengers must buy a transit card first; fewer riders |
| 2 | No real-time revenue view | Finance reconciles takings by hand each day |
| 3 | No recovery for fares declined after the ride | The fare is simply lost |
| 4 | Several terminal vendors, no common payment contract | Each one integrates differently with the bank; certification costs more |
| 5 | No dispute trail | A cardholder's dispute cannot be matched to a journey |

**In scope:** flat and distance fares, automatic and cardholder Debt Recovery, First Ride Risk, daily clearing and settlement. **Out of scope:** transit card issuance, the fare pricing engine, further card schemes.

</details>

<details class="fold" markdown>
<summary>Requirements and APIs in full <span class="fold__n">7 rows</span></summary>

| REQ-ID | Requirement | API outcomes |
|---|---|---|
| `REQ-TRN-01` First Tap | Authorize, open a cycle, keep the token, classify declines as Soft (retry to a limit) or Hard (debt) | Transaction Authorized · First tap failed · Debt recovery required |
| `REQ-TRN-02` Final Tap | Capture the aggregated fare with the same Soft / Hard logic; reject invalid or duplicate requests | Transaction Captured · Final tap failed · already captured or voided |
| `REQ-TRN-03` Debt Recovery | Recover the fare automatically or when the cardholder pays; reject invalid, duplicate or resolved cases | Debt Recovery Successful · Invalid card · already recovered |
| `REQ-TRN-04` First Ride Risk | Only after a failed recovery with an eligible code, capped at one ride | Processed · not eligible · already done |
| `REQ-TRN-05` Transaction Inquiry | Status and history of the caller's own transactions | Journeys, fares, debt and deny-list status |
| `REQ-TRN-06` Void | Cancel an authorized hold before money moves | Voided · already voided · not eligible |
| `REQ-TRN-07` Refund | Return money already captured, in full or in part | Refunded · already refunded · not eligible |

Every field of every operation is in the download. The [test page](qa.md) traces each requirement to its test cases.

</details>

## Download

The full pack has the business case, the parties, all six processes as one row per message, the requirements and every API operation's fields and outcomes.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/UPH-Transit-BA-Pack.xlsx" download>Download the business analysis pack (.xlsx)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../qa/">Testing</a><a href="../engineering/">Engineering</a></div>
