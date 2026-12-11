---
title: Business analysis · UPH Transit Payments
tags:
    - Unified Payment Hub
    - ITBA
---

<p class="crumb"><a href="../">UPH Transit Payments</a></p>

# Business analysis

<p class="lede">How do you charge a fare when you only know the price at the end of the trip?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-analysed-it"><b>Level 2</b><strong>How I analysed it</strong>From pain point to API, one worked example</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Business case, parties, processes, requirements, the full pack</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The city wanted passengers to tap any contactless bank card at the gate. Behind that tap sit four parties, a terminal vendor, the fare system, a payment hub and the acquiring bank with its payment gateway, each under different card-scheme rules for certification, data and liability.

I read the schemes' transit rules, worked out where each party's job starts and stops, and modelled the journeys as six process models. From those came seven requirements and one payment API that the engineering and test teams could build and test against.

<div class="facts">
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">pain points, from lost fares to no dispute trail</div></div>
  <div class="fact"><div class="fact__num">4</div><div class="fact__label">parties, each with its own responsibilities</div></div>
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">process models at the level of who sends what to whom</div></div>
  <div class="fact"><div class="fact__num">7</div><div class="fact__label">requirements and seven API operations</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I analysed it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Pain point</strong>What the business loses today.</div>
  <div><span class="chain__n">2</span><strong>Who does what</strong>Which party owns each step, and what it may not do.</div>
  <div><span class="chain__n">3</span><strong>Process model</strong>Each message between the parties, with its conditions.</div>
  <div><span class="chain__n">4</span><strong>Requirement</strong>One rule per capability, with its business reason.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>API contract</strong>Fields and outcomes the teams build and test against.</div>
</div>

### One worked example: the fare lost after the ride

| Step | What it looks like |
|---|---|
| Pain point | A passenger boards, the payment fails afterwards, and nothing collects the fare |
| Who does what | The payment hub keeps the deny list. The acquiring bank issues a gateway token, so later attempts never handle the card number |
| Process model | Automatic Debt Recovery, below, plus the cardholder paying by cash, card or online |
| Requirement | `REQ-TRN-03` Recover declined-but-travelled fares automatically (up to 4 attempts in 14 days) or when the cardholder pays, and reject invalid, duplicate or already-resolved cases |
| API | **Debt Recovery**: `debt_reference_id`, `debted_amount`, `channel` (`auto`, `terminal_cash`, `terminal_card`, `ecommerce`), `gateway_token`. Outcomes: "Debt Recovery Successful" · "Invalid card for Debt Recovery" · "Transaction has already conducted Debt Recovery" |

```mermaid
sequenceDiagram
    participant U as Payment hub
    participant G as Payment gateway
    participant T as Terminal network

    Note over U: Triggered by a Hard decline
    U->>G: Tokenize card (gateway token)
    U->>T: Add to deny list, sync
    loop Up to 4 attempts over 14 days
        U->>G: Re-authorize the debted amount
        alt Approved
            G-->>U: Approve and capture
            U->>T: Remove from deny list, sync
        else Still declined
            G-->>U: Decline
        end
    end
    Note over U: All attempts failed, or a code the issuer will never approve:<br/>stop. Eligible codes go to First Ride Risk.<br/>The cardholder can still pay at any time.
```

The other five process models follow the same shape. They are in the download below, one row per message.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Business case <span class="fold__n">5 pain points, scope</span></summary>

| # | Pain point | Business impact |
|---|---|---|
| 1 | No bank card acceptance | Passengers must buy a transit card first; fewer riders |
| 2 | No real-time revenue view | Finance reconciles takings by hand each day |
| 3 | No recovery for fares declined after the ride | The fare is simply lost |
| 4 | Several terminal vendors, no common payment contract | Each one integrates differently with the bank; certification costs more |
| 5 | No dispute trail | A cardholder's dispute cannot be matched to a journey |

**In scope:** flat single-tap fares (KFT), aggregated multi-tap fares (MTT), automatic and cardholder Debt Recovery, First Ride Risk with a Share Liability Limit, daily clearing and settlement. **Out of scope:** closed-loop card issuance, the fare pricing engine, further card schemes.

</details>

<details class="fold" markdown>
<summary>Who does what <span class="fold__n">4 parties</span></summary>

| Party | Responsibility |
|---|---|
| Terminal vendors | Pass card-scheme terminal certification; support the acquirer's own certification |
| Fare system and payment hub | One payment module for every terminal. Never store full card data: a masked number and a local hash for deny-list checks only. Keep transaction data at least a year for disputes |
| Acquiring bank and payment gateway | Keep the transaction spec compliant with each scheme; own settlement and disputes; issue the gateway token for Debt Recovery |
| Cardholder's bank (issuer) | Approve or decline each request; the source of the Hard or Soft decline code |

</details>

<details class="fold" markdown>
<summary>Six process models <span class="fold__n">one line each</span></summary>

| Model | What it covers |
|---|---|
| Known Fare Transaction (KFT) | A fixed fare, authorized and captured at the tap |
| Mobility and Transport Transaction (MTT) | First Tap verifies the card and opens a cycle; the fare adds up until a cap or the end of the travel period, then Final Tap charges it |
| Debt Recovery, automatic | Up to 4 attempts in 14 days with the gateway token |
| Debt Recovery, cardholder pays | Cash or the same card at the gate, or online with 3-D Secure. Open at any time |
| First Ride Risk and Share Liability Limit | At the end of the period, eligible failed recoveries are collected up to one ride. The card stays blocked until the cardholder pays |
| Clearing and settlement | The daily file from gateway to bank to schemes, and funds back to the operator |

</details>

<details class="fold" markdown>
<summary>Requirements <span class="fold__n">7 rows</span></summary>

| REQ-ID | Module | Requirement |
|---|---|---|
| `REQ-TRN-01` | First Tap | Authorize, open a cycle, keep the token, classify declines as Soft (retry to a limit) or Hard (debt) |
| `REQ-TRN-02` | Final Tap | Capture the aggregated fare with the same Soft / Hard logic; reject invalid or duplicate requests |
| `REQ-TRN-03` | Debt Recovery | Recover the fare automatically or when the cardholder pays; reject invalid, duplicate or resolved cases |
| `REQ-TRN-04` | First Ride Risk | Only after a failed recovery with an eligible code, capped at one ride |
| `REQ-TRN-05` | Transaction Inquiry | Status and history of the caller's own transactions |
| `REQ-TRN-06` | Void | Cancel an authorized hold before money moves |
| `REQ-TRN-07` | Refund | Return money already captured, in full or in part |

The [test page](qa.md) traces each one to its test cases.

</details>

## Download

The full pack has the business case, the parties, all six process models as one row per message, the requirements and the API: every operation's fields and outcomes.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/UPH-Transit-BA-Pack.xlsx" download>Download the business analysis pack (.xlsx)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../qa/">Testing</a><a href="../engineering/">Engineering</a></div>
