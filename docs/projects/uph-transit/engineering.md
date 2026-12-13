---
title: System development · UPH Transit Payments
tags:
  - UPH Transit Payments
  - System development
---

<p class="crumb"><a href="../">UPH Transit Payments</a></p>

# System development

<p class="lede">Does the case study hold up when it has to run?</p>

<div class="links-row"><a class="btn btn--solid" href="https://uph-transit-sim.vercel.app">Open the simulation</a></div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

After the engagement I turned the public case study into a working simulation. Pick one of 25 scenarios, choose the code the bank answers with, and watch each message move between the six parties, step by step. You can also ride freely with a test card, or send 32 deliberately wrong API calls. It runs entirely in the browser, sends nothing anywhere, and uses no real card, bank or gateway.

It is built straight from the [business analysis](ba.md): the seven requirements, the six processes and the state diagrams on the [QA page](qa.md). Building it surfaced two rules the case study had not settled; the worked example below shows one.

<div class="facts">
  <div class="fact"><div class="fact__num">25</div><div class="fact__label">scenarios to play, each with the bank code you choose</div></div>
  <div class="fact"><div class="fact__num">7</div><div class="fact__label">API operations, behind one table of allowed state moves</div></div>
  <div class="fact"><div class="fact__num">2</div><div class="fact__label">languages, English and Vietnamese, from one text file</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">network requests: the page is not allowed to make any</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it is built

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requirement</strong>REQ-TRN-01 to 07 and the two flow diagrams.</div>
  <div><span class="chain__n">2</span><strong>Transition table</strong>Every legal move between states. Anything else throws an error.</div>
  <div><span class="chain__n">3</span><strong>Engine</strong>All the rules in one file: codes, Soft and Hard, fares, limits, the simulated parties.</div>
  <div><span class="chain__n">4</span><strong>Scene</strong>Draws the engine's trace. It holds no rule of its own.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Checks</strong>One list of automated checks, shared by the page and the command line.</div>
</div>

### One worked example: a card that cannot be collected

| Step | What it looks like |
|---|---|
| Requirement | `REQ-TRN-03` Debt Recovery, and the case study's rule that a code outside the FRR list is a dead end |
| Gap in the case study | Dead end for whom? If the rider wants to pay, can they? The case study did not say |
| Rule built in | Dead end for automatic collection only. The rider can always pay by cash, card or online, and paying lifts the block |
| In the transition table | Three new moves: Debt Recovery Failed, FRR Succeeded and FRR Failed can each go to Debt Recovery Succeeded when the rider pays |
| Full rides that cover it | JRN-15 to 17. In JRN-15 the bank answers 54: no more automatic tries and no FRR, a declined card payment changes nothing, cash clears the debt and the gate opens again |
| On the page | "Automatic collection failed (54). The card stays blocked until the rider pays." Try it: [the dead-end scenario](https://uph-transit-sim.vercel.app/?demo=deadEnd) |

### The gateway's transit rules, in plain words

The case study follows the transit rules that payment gateways publish for the card schemes. Four of them shape the engine.

| Rule | What it means | In the simulation |
|---|---|---|
| Known fare | The fare is known at the tap, so the full amount is authorized there and then | Flat fare (KFT) |
| Aggregated fare | The fare is worked out at the end of a travel period, usually one day. The first tap only checks the card; one charge closes the period | Distance fare (MTT) |
| Debt recovery | A declined fare is tried again. The operator can start it, the rider can pay, or the rider can tap the blocked card | Automatic tries on days 1, 4, 9 and 14; the rider pays at the gate, online or in cash |
| First ride risk | The scheme lets the operator be paid for a first declined ride, up to a limit. The card's bank carries the loss | First Ride Risk, capped at one ride |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### How it is built, and the data

Click a diagram to open it over the page, then zoom and drag.

=== "Architecture"

    **Shows:** what runs where. Everything runs in the browser; the hosting only serves the files and adds the security headers.

    <div class="wide" markdown>

    [![Architecture: one static page in the browser, the engine shared by the page, the in-page tests and the command line, and static hosting that adds the security headers](../../images/uph-transit-eng-architecture.svg){ .flow loading=lazy }](../../images/uph-transit-eng-architecture.svg "Open full size")

    </div>

=== "Deployment"

    **Shows:** the files the hosting serves, and what the browser keeps. No server, no database, no network calls after the page loads.

    <div class="wide" markdown>

    [![Deployment: the hosting serves static files (index.html, app.css, seven JavaScript files) to the visitor's browser, where everything runs; localStorage keeps only the language, test runs and a trip log; no server, no database, no network calls after load](../../images/uph-transit-eng-deployment.svg){ .flow loading=lazy }](../../images/uph-transit-eng-deployment.svg "Open full size")

    </div>

=== "Engine parts"

    **Shows:** the parts inside the engine. Every call goes through one front door to seven API handlers, which change the state, read the rule tables and ask a simulated gateway and bank.

    <div class="wide" markdown>

    [![Component diagram of engine.js: app.js, scenarios.js and testcases.js call the public API; gate device and back office go through the API front door to seven API handlers, which write the in-memory state, read the rules tables and ask a mock gateway and bank](../../images/uph-transit-eng-components.svg){ .flow loading=lazy }](../../images/uph-transit-eng-components.svg "Open full size")

    </div>

=== "One tap in"

    **When:** a rider taps a test card at the gate. **Ends:** the gate opens or stays closed, and the page shows each step.

    <div class="wide" markdown>

    [![Sequence of one Tap in: page to engine, deny-list check, First Tap, mock gateway and bank answer with the card's code, state updated, result and trace back to the page, status saved to localStorage, gate open or closed](../../images/uph-transit-eng-sequence-tap.svg){ .flow loading=lazy }](../../images/uph-transit-eng-sequence-tap.svg "Open full size")

    </div>

=== "State kept"

    **Shows:** what the simulator really keeps, in memory: no database. It builds on the payment hub's data model in the next tab.

    <div class="wide" markdown>

    [![Data model of the simulator's in-memory state (no database): card, transaction, debt, payment attempt, state change, trip, journal entry and First Ride Risk claim, plus the three keys kept in this browser's localStorage](../../images/uph-transit-eng-state-model.svg){ .flow loading=lazy }](../../images/uph-transit-eng-state-model.svg "Open full size")

    </div>

=== "Data kept"

    **Shows:** the business data the payment hub keeps and how it links. A logical model from the API fields, not a database design.

    <div class="wide" markdown>

    [![Logical data model: card, merchant, transaction, aggregation cycle, trip, debt, payment attempt and First Ride Risk claim](../../images/uph-transit-er-model.svg){ .flow loading=lazy }](../../images/uph-transit-er-model.svg "Open full size")

    </div>

=== "Card data"

    **Shows:** where card and fare data go, and what each party may keep.

    <div class="wide" markdown>

    [![Data flow: full card data passes through the hub to the gateway and is not kept; the deny list holds hashes only](../../images/uph-transit-data-flow.svg){ .flow loading=lazy }](../../images/uph-transit-data-flow.svg "Open full size")

    </div>

<details class="fold" markdown>
<summary>What the hub sends to the payment gateway, step by step <span class="fold__n">8 rows</span></summary>

Written from a payment gateway's public transit documentation, in my own words. Some steps differ by card scheme; both forms are shown.

| Step | Request to the gateway | What it carries |
|---|---|---|
| Flat fare, at the tap | Authorize the full fare, then Capture | Fare type "known fare", chip data from the tap, terminal data |
| Distance fare, first tap of the period | Authorize a small agreed amount marked as an estimate, or a zero-amount card check | Fare type "aggregated fare", date of the first tap, transport mode, chip data. A decline puts the card on the deny list |
| Later taps in the same period | Nothing | The fare system adds up the trips |
| End of the travel period | Capture the total on the first tap's order (it may be more than the amount authorized), or a new Authorize and Capture | The order of the first tap, the total fare |
| Debt recovery, started by the operator | Authorize on a new order, marked as sent by the merchant and as a resubmission, then Capture | A reference to the declined order instead of the card details; date of the first trip, transport mode |
| Debt recovery, started by the rider or by a tap | Authorize, then Capture | Chip data from the new tap or the rider's payment. On approval the card leaves the deny list, within an hour under one scheme |
| First ride risk | Capture with no approval behind it, on a new order, for the declined amount | Chip data from the declined tap, date of the first tap, transport mode, the identifiers the bank returned with the decline |
| After first ride risk | Authorize for a zero amount; if approved, Void it | Shows the card is good again, so it can leave the deny list |

</details>

<details class="fold" markdown>
<summary>Chip data sent with a tap (EMV) <span class="fold__n">4 groups</span></summary>

A contactless tap is a chip transaction. The terminal reads a set of EMV fields from the card and adds its own; the hub passes them to the gateway unchanged, and the card's bank uses them to check that the real card was there.

| What it tells the bank | Fields | EMV tags |
|---|---|---|
| Which card and which application | Card number, application id, version, usage control, interchange profile | `5A`, `84`, `9F06`, `9F09`, `9F07`, `82` |
| The transaction | Amount, currency, date, type, country, sequence counter | `9F02`, `9F03`, `5F2A`, `9A`, `9C`, `9F1A`, `9F41` |
| Proof the chip took part | Cryptogram and its type, issuer application data, the card's transaction counter, the terminal's random number | `9F26`, `9F27`, `9F10`, `9F36`, `9F37` |
| The terminal and its checks | Verification results, status, capabilities, terminal type, cardholder check result, device serial, form factor | `95`, `9B`, `9F33`, `9F35`, `9F34`, `9F1E`, `9F6E` |

With it goes the terminal data: unattended, contactless chip, no PIN pad, and one terminal id per device.

</details>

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
<summary>Assumptions, and what a simulation cannot prove <span class="fold__n">assumptions, limits</span></summary>

**Assumed where the case study is silent**, among others: three Soft declines before one counts as Hard; automatic retries on days 1, 4, 9 and 14; First Ride Risk covers at most one ride and the operator absorbs the rest; a tap in without a tap out is charged the highest single fare.

**Cannot prove.** How a real bank answers: here the answer is whatever code you choose. Real timing: one click is one day. Card security: a tap here carries a masked card number and a hash, not the chip data listed above; there is no real cryptogram or 3-D Secure challenge, and those steps are labelled as simulated. Real settlement files, fees or chargebacks.

</details>

## Download

Every diagram on this page, as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/UPH-Transit-System-Development-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../ba/">Business analysis</a><a href="../qa/">Quality assurance</a></div>
