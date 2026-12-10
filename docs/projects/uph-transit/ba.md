---
tags:
    - Unified Payment Hub
    - ITBA
---
# UPH Transit — Business Case & Requirement Design

## 0. Case Overview

This case study documents the business analysis phase behind a transit Unified Payment Hub (UPH) integrated with **Mastercard Payment Gateway Services (MPGS)** — the same system covered on the tester side of this portfolio.

This page would show _how the business requirements are derived_, followed by [UPH Transit – MPGS Payment Test Suite](qa.md) to show _how the system was verified through testing_.


 <!-- The business problem, the external actors (terminal vendors, the acquiring bank, the card schemes) UPH has to sit between, and the process models that produced the same seven functional requirements — `REQ-TRN-01` through `REQ-TRN-07` — the test suite traces against. -->

## 1. Business Case

### 1.1 Background

A transit system is a basic public transport service that helps people move around a city. It usually includes several routes operated by different companies, and each route has its own way of collecting fares. For instance, bus would collect with the same amount of fare, whereas ferry or train would collect based on traveling distance (which based on the number of stops they traveled). Before any modern system was introduced, all fare collection was done manually.

**As-is model** 


**Main Components:**

<table>
    <thead>
        <tr>
        <th>Component</th>
        <th>Details</th>
        </tr>
    </thead>
    <tbody>
    <tr>
    <td>Vehicles</td>
    <td>Transportation that supports people to travel around the city.
    <br> It includes modes such as buses, ferry, train, or other local transport.</td>
    </tr>
    <tr>
    <td>Routes</td>
    <td>Fixed paths that vehicles follow.</td>
    </tr>
    <tr>
    <td>Stops</td>
    <td>A place where passenger gets on and off.</td>
    </tr>
    <tr>
    <td>Fare collection</td>
    <td>Cash payments or simple route‑specific cards.</td>
    </tr>
    <tr>
    <td>Operators</td>
    <td>Companies or groups running each route.</td>
    </tr>
    </body>
</table>

**Key Actors**

<table>
    <thead>
        <tr>
        <th>Actors</th>
        <th>Information about the actor</th>
        </tr>
    </thead>
    <tbody>
    <tr>
    <td>Passenger</td>
    <td>People that uses transit system to travel from one place to the other. </td>
    </tr>
    <tr>
    <td>Drivers</td>
    <td>People that conducts the driving for for .</td>
    </tr>
    <tr>
    <td>Conductors</td>
    <td>People that collects money at each stop and allow people to get on the transit system and use the service.</td>
    </tr>
    <tr>
    <td>Route Operators</td>
    <td>Manage the vehicles and daily revenue.</td>
    </tr>
    </body>
</table>

Initially, transit fare collection operated entirely on cash or bought ticket and on isolated closed‑loop transit cards that were managed separately per route. This comes with problems: 


* People may not have small amount of money or not money at hand
* Collecting money is time consuming and could affect the time waiting between transit system

This could affect people trying to have
People have to pay by cash,  There was no open‑loop (bank card) acceptance, no unified revenue view, and no mechanism to reconcile fares when a passenger had already boarded but the payment later failed.

The city effectively had no integrated fare aggregation platform. Each mode of transport functioned independently, making multi‑leg journeys fragmented and preventing any consolidated fare calculation or cross‑modal linkage.

A new system was required to unify all transport modes, enable future full‑journey fare computation, and establish a foundation for open‑loop payments and centralised revenue management.

 fare collection ran on cash and a closed-loop transit card managed independently per route. There was no open-loop (bank card) acceptance, no centralised revenue view, and no structured way to recover a fare when a payment was declined after the passenger had already boarded. This was a *** — no equivalent platform existed.

### The Challenge

The Core Journey Flow and Post-Decline Flow diagrams on the test suite page are a clean, single-system view: *First Tap → Decline Type → Debt Recovery → FRR*. That clean view doesn't exist naturally — it had to be assembled out of a much messier reality: four separate parties (Terminal Vendor, AFC, the UPH integration layer, and the Acquiring Bank's MPGS gateway) each governed by a different card-scheme rulebook (Known Fare Transaction vs Mobility & Transport Transaction), each with its own certification, data-retention and liability obligations.

My job as BA was to read the Visa/Mastercard transit acquiring specifications, work out where each party's responsibility started and stopped, and collapse that into the seven requirements and one payment API contract the engineering and QA teams could actually build and test against.


### 1.2 Problem Statement

| # | Pain Point | Business Impact |
|---|---|---|
| 1 | No open-loop bank card acceptance | Passengers must pre-purchase a closed-loop card; friction reduces ridership |
| 2 | No real-time revenue visibility | Finance reconciles daily takings manually from end-of-day exports |
| 3 | No structured recovery for declined-but-travelled fares | Revenue leakage — the passenger boards, the payment fails, nothing collects it |
| 4 | Multiple terminal vendors, no common payment contract | Every AFC vendor integrates differently with the acquiring bank, raising certification cost |
| 5 | No dispute/chargeback trail | Cardholders raising a dispute can't be matched back to a specific journey |

### 1.3 Business Objectives

| Objective | Target Outcome |
|---|---|
| Enable open-loop bank card acceptance | Any contactless Visa/Mastercard-enabled bank card can tap in/out |
| Centralise fare authorization | One UPH brokers all AFC ↔ gateway traffic, regardless of terminal vendor |
| Reduce revenue leakage | Automated Debt Recovery re-attempts and collects declined fares |
| Reduce manual reconciliation | Automated end-of-day clearing & settlement with the acquiring bank/schemes |
| Manage new-card risk | First Ride Risk caps exposure to a single trip before a card is fully vetted |
| Support dispute resolution | Transaction Inquiry gives a searchable journey/payment history |

### 1.4 Scope

**In scope:** real-time and deferred single-tap fares (KFT), aggregated
multi-tap fares (MTT), automated and cardholder-initiated Debt Recovery,
First Ride Risk / Share Liability Limit, daily clearing & settlement.

**Out of scope (this phase):** closed-loop card issuance (runs in parallel),
fare pricing engine (assumed upstream), JCB/UnionPay scheme support (future
roadmap item).

## 2. Actor & Responsibility Model

The specification splits responsibility three ways. This is the mapping I
used to keep it consistent with the **Merchant / Issuer / Acquirer /
Gateway / AFC** glossary already defined on the test suite page:

| Party (spec) | Test-suite glossary equivalent | Responsibility |
|---|---|---|
| **Terminal Vendors** | — (device layer under AFC) | Complete card-scheme terminal certification; support the acquirer's own certification; hand over device management to whichever party the acquirer designates |
| **AFC & UPH** | **AFC** / **Merchant** | Provide the payment module every terminal uses; never store full card data — only a masked PAN (first 6 / last 4) and a locally generated PAN hash for deny-list checks; retain transaction data ≥ 1 year for journey history and disputes |
| **Acquiring Bank & MPGS** | **Acquirer** / **Gateway** | Ensure the transaction spec complies with each card scheme; own reconciliation, settlement and disputes with the schemes and the transit operator; issue the gateway token used for Debt Recovery |
| Cardholder's bank | **Issuer** | Approves/declines each authorization request; source of the Hard/Soft Decline response code |

## 3. Process Models

These are the actor-level flows behind the black-box Core Journey Flow /
Post-Decline Flow diagrams on the test suite page. Green = approved, red =
declined. Every decline that reaches the terminal adds the card to a local
deny list, which is exactly why Debt Recovery exists downstream.

### 3.1 Known Fare Transaction (KFT) — maps to a single **First Tap** that is also its own **Final Tap**

Used when the fare is fixed and known before the tap.

```mermaid
sequenceDiagram
    actor CH as Cardholder
    participant T as Terminal
    participant U as UPH (AFC/Merchant)
    participant G as Gateway (MPGS)

    CH->>T: Tap card
    T->>T: Deny-list check
    alt Card on deny list
        T-->>CH: Invalid card
    else Card clear
        T->>U: Create transaction (actual fare)
        U->>G: Authorize (actual fare)
        alt Hard/Soft Decline
            G-->>U: Decline response
            U-->>T: Declined
            T->>T: Add card to deny list, sync to network
        else Approved
            G-->>U: Approve
            U->>G: Capture (actual fare)
            U-->>T: Approved
        end
    end
```

- **Real-time variant:** authorize and capture both happen live, before the
  passenger boards.
- **Deferred variant:** the terminal authenticates offline first (CDA, deny
  list, expiry) to keep tap speed high, then submits the authorization
  online within the same day. A failed deferred authorization is what feeds
  Debt Recovery — the passenger has already boarded by the time the decline
  is known.
- No shared-liability fallback exists for KFT — every transaction must be
  approved before it can go to clearing.

### 3.2 Mobility & Transport Transaction (MTT) — **First Tap** opens, **Final Tap** closes

Used for multi-tap journeys where the total fare is only known once the
travel period or a spend cap is reached.

```mermaid
sequenceDiagram
    actor CH as Cardholder
    participant T as Terminal
    participant U as UPH (AFC/Merchant)
    participant G as Gateway (MPGS)

    CH->>T: Tap #1 — First Tap
    T->>U: Init transaction (deferred)
    U->>G: Verify first use of card on this network
    alt Verification declined
        G-->>U: Decline
        U-->>T: Declined
        T->>T: Add to deny list
    else Verified
        G-->>U: Approve
        Note over U: Aggregation cycle opened, token stored
        CH->>T: Tap #2..N
        U->>U: Aggregate fare, check day/amount limit
        Note over U: Limit reached → close cycle on newest tap = Final Tap
        T->>U: Submit transaction (aggregated fare)
        U->>G: Authorize + Capture (aggregated fare)
        alt Hard/Soft Decline
            G-->>U: Decline
            T->>T: Add to deny list
            Note over U: Debt Recovery + Share Liability Limit triggered
        else Approved
            G-->>U: Approve
            Note over U: Aggregation cycle closed
        end
    end
```

- First Tap always runs an Account Verification Request first — a
  zero/low-value check that the card isn't cancelled, lost or stolen before
  any fare is aggregated against it.
- Deny lists sync across terminals at least hourly.
- Aggregation must close within 24 hours of the first tap, capping the
  operator's exposure on any one card.

### 3.3 Debt Recovery — Automatic

Runs unattended after any Hard-Decline outcome that let the passenger
travel anyway.

```mermaid
sequenceDiagram
    participant U as UPH
    participant G as Gateway (MPGS)
    participant T as Terminal network

    Note over U: Triggered by a prior Hard Decline
    U->>G: Tokenize card (gateway token)
    U->>T: Add to deny list, sync
    loop Up to 4 attempts over 14 days
        U->>G: Re-authorize (debted amount)
        alt Approved
            G-->>U: Approve + capture
            U->>T: Remove from deny list, sync
        else Still declined
            G-->>U: Decline
        end
    end
    Note over U: If all attempts fail, or the decline is one of the<br/>Hard Decline reasons Issuer-will-never-approve →<br/>escalate to First Ride Risk
```

This is the source of the **Hard Decline** reason list on the test suite
page — issuer response codes where a retry is not just wasted effort, the
card schemes charge a fee for re-attempting them. The test suite's **First
Ride Risk – Eligible Response Codes** table (`04, 07, 12, 14, 15, 41, 43,
46`) is the subset of those Hard Decline codes that are still eligible for
FRR escalation, rather than a dead end.

### 3.4 Debt Recovery — Cardholder-Initiated

Two channels for a passenger to clear a debt themselves and get their card
removed from the deny list.

=== "At the terminal"

    ```mermaid
    sequenceDiagram
        actor CH as Cardholder
        participant T as Terminal
        participant U as UPH
        participant G as Gateway (MPGS)

        CH->>T: Tap card to retrieve debt info
        T-->>CH: Display outstanding debt
        alt Pay by cash
            CH->>T: Pay in cash
            T->>U: Confirm payment
            U->>U: Re-verify deny-list status
            U->>T: Remove from deny list if verification passes
        else Pay by (denied) card
            CH->>T: Tap same card to pay
            T->>U: Debt payment request
            U->>G: Authorize (debted amount)
            alt Approved
                G-->>U: Approve + capture
                U->>T: Remove from deny list, sync
            else Declined
                G-->>U: Decline
                U-->>T: Payment failed
            end
        end
    ```

=== "Via app / website"

    ```mermaid
    sequenceDiagram
        actor CH as Cardholder
        participant W as App/Website
        participant U as UPH
        participant G as Gateway (MPGS)

        CH->>W: Choose to pay debt online
        W->>U: Retrieve debt (via token)
        CH->>W: Confirm payment
        W->>U: Initiate debt payment
        U->>G: 3-D Secure authentication (debted amount)
        G-->>W: Challenge or frictionless flow
        W->>U: Submit debt payment
        U->>G: Authorize (debted amount)
        alt Approved
            G-->>U: Approve + capture
            U->>W: Remove from deny list, sync
        else Declined
            G-->>U: Decline
            U-->>W: Payment failed
        end
    ```

### 3.5 First Ride Risk (FRR) & Share Liability Limit (SLL)

Runs at the end of each travel period (max 24 hours) to settle what's
outstanding and test whether a blocked card can safely return to service.

```mermaid
sequenceDiagram
    actor DR as Driver
    participant T as Terminal
    participant U as UPH
    participant G as Gateway (MPGS)

    Note over DR: End of travel period
    DR->>T: Run end-of-journey batch
    T->>U: Update journey-ending status
    U->>U: Check transactions eligible for SLL
    DR->>T: Confirm FRR processing
    T->>U: First Ride Risk request
    U->>G: Capture debted amount already authorized
    U->>G: Zero-amount verification transaction
    alt Verification declined
        G-->>U: Decline
        Note over U: Card stays on deny list
    else Verification approved
        G-->>U: Approve
        U->>G: Void the zero-amount authorization
        U->>T: Remove from deny list, sync
    end
```

- Caps exposure on a brand-new, unverified card to a single ride instead of
  an open-ended aggregation window.
- The zero-amount check is authorized then immediately voided — it never
  captures.

### 3.6 Clearing & Settlement

The daily batch that turns approved authorizations into settled funds — the
financial-operations layer that sits behind Transaction Inquiry and doesn't
appear on the test suite page at all, since it's a back-office process
rather than an API a merchant calls directly.

```mermaid
sequenceDiagram
    participant U as UPH / Gateway
    participant B as Acquiring Bank
    participant S as Card Schemes
    participant O as Transit Operator

    Note over U: End of day
    U->>B: Send daily transaction file
    B->>S: Submit outgoing clearing file
    S-->>B: Return processing result
    alt Submission failed
        B->>B: Verify and resubmit
    end
    S->>B: Credit funds for settlement
    B->>O: Deposit funds + settlement detail report
    B->>S: Send settlement detail report
    S-->>O: Reconcile result available
    Note over B,O: Unexplained differences are worked as a dispute/chargeback,<br/>traced via Transaction Inquiry
```

## 4. From Process to Requirements

Same method as the test suite's "From Flow to Requirements" section, one
level up the stack — each actor-level interaction above collapses into the
same requirement the black-box flow diagrams already reference:

| Process Model | Interaction | Requirement Derived |
|---|---|---|
| §3.1 KFT | Tap → Authorize/Capture → Decline handling | `REQ-TRN-01` (opens with First Tap semantics) |
| §3.2 MTT | Tap #1 (Init) → Verify | `REQ-TRN-01` |
| §3.2 MTT | Aggregation close (Submit) → Authorize/Capture | `REQ-TRN-02` |
| §3.3 Debt Recovery — Automatic | Retry loop, Hard Decline codes | `REQ-TRN-03` |
| §3.4 Debt Recovery — Cardholder-Initiated | Cash / card / e-commerce payment | `REQ-TRN-03` |
| §3.5 FRR / SLL | Zero-amount verification, Void | `REQ-TRN-04`, `REQ-TRN-06` |
| §3.6 Clearing & Settlement | Dispute trail requirement | `REQ-TRN-05` |
| All flows | Deny-list add on any decline requiring later reversal | `REQ-TRN-06` (Void) |
| All flows | Fare correction after capture (overcharge, dispute) | `REQ-TRN-07` (Refund) |

## 5. Functional Requirements

These are the same seven requirements the test suite's RTM traces to testcases — this page owns the *why* and the *business rule*, the test suite
owns the *verification*.

| REQ-ID | Module | Requirement |
|---|---|---|
| `REQ-TRN-01` | First Tap | Authorize First Tap, open a new aggregation cycle, persist transaction data/token, and classify declines as Soft or Hard. Soft allows retry until limit; Hard stops and creates outstanding debt. |
| `REQ-TRN-02` | Final Tap | Capture the aggregated fare for an authorized journey, applying the same Soft/Hard logic and rejecting invalid or duplicate requests. |
| `REQ-TRN-03` | Debt Recovery | Recover declined-but-travelled fares — automatically (up to 4 attempts / 14 days) or on cardholder demand (cash, card, e-commerce) — and reject invalid/duplicate/already-resolved cases. |
| `REQ-TRN-04` | First Ride Risk | Grant FRR only after a failed Debt Recovery with an eligible reason code, capping exposure to one ride via a zero-amount verification. |
| `REQ-TRN-05` | Transaction Inquiry | Return transaction status/history for merchant-owned transactions, supporting cardholder statements and dispute investigation. |
| `REQ-TRN-06` | Void | Cancel an authorized-but-not-captured transaction (First Tap hold, or a zero-amount FRR check) before funds move. |
| `REQ-TRN-07` | Refund | Return funds already captured — overcharge, duplicate capture, or resolved dispute. |

## 6. API Specification

The payment API contract each requirement above compiles down to.

=== "First Tap"

    **Purpose:** Opens a journey. For KFT this is also the fare-charging
    call; for MTT it only opens the aggregation cycle and runs an account
    verification.

    | Field | Description |
    |---|---|
    | `terminal_id` | Tapping device |
    | `masked_pan` / `pan_hash` | No full PAN ever stored |
    | `fare_mode` | `KFT` \| `MTT` |
    | `fare_amount` | Actual amount (KFT) or omitted (MTT) |

    **Outcomes:** `Transaction Authorized` · `First tap failed` (Soft,
    retryable) · `First tap failed. Debt recovery required` (Soft limit
    exhausted) · `Transaction Declined. Debt Recovery required` (Hard)

=== "Final Tap"

    **Purpose:** Closes the aggregation cycle and submits the aggregated
    fare for authorization + capture.

    | Field | Description |
    |---|---|
    | `aggregation_cycle_id` | Reference to the cycle opened at First Tap |
    | `aggregated_amount` | Sum of fares accrued in the cycle |
    | `closing_reason` | `limit_reached` \| `travel_period_expired` |

    **Outcomes:** `Transaction Captured` · `Final tap failed` (Soft) ·
    `Final tap failed. Debt recovery required` (Soft limit exhausted) ·
    `Transaction Declined. Debt Recovery required` (Hard) · `Transaction
    already voided` / `already captured`

=== "Void"

    **Purpose:** Cancels an authorized-but-uncaptured hold — a First Tap
    that never reached Final Tap, or a zero-amount FRR verification.

    | Field | Description |
    |---|---|
    | `original_authorization_id` | Authorization being cancelled |
    | `reason_code` | `pre_final_tap` \| `frr_verification` |

    **Outcomes:** `Transaction voided successfully` · `Transaction already
    voided` · `Transaction not eligible to void` (already captured — use
    Refund)

=== "Refund"

    **Purpose:** Returns funds already captured via Final Tap.

    | Field | Description |
    |---|---|
    | `original_transaction_id` | Captured transaction being refunded |
    | `refund_amount` | Full or partial |
    | `refund_reason` | `overcharge` \| `duplicate_capture` \| `dispute_resolution` |

    **Outcomes:** `Transaction refunded successfully` · `Transaction already
    refunded` · `Transaction not eligible to refund` (never captured)

=== "Transaction Inquiry"

    **Purpose:** Retrieves transaction/journey history for cardholder
    statements and dispute investigation. Grounded in the ≥1-year retention
    requirement from the Business Case.

    | Field | Description |
    |---|---|
    | `search_by` | `pan_hash` \| `transaction_id` \| `date_range` |

    **Returns:** journey list, fare/status per journey, current debt status,
    deny-list status.

=== "Debt Recovery"

    **Purpose:** Re-attempts or collects payment for a Hard-Declined,
    already-travelled fare.

    | Field | Description |
    |---|---|
    | `debt_reference_id` | Links to the original declined transaction |
    | `debted_amount` | Amount owed |
    | `channel` | `auto` \| `terminal_cash` \| `terminal_card` \| `ecommerce` |
    | `gateway_token` | Used instead of the raw PAN for repeat attempts |

    **Outcomes:** `Debt Recovery Successful` · `Invalid card for Debt
    Recovery` (no debt exists) · `Transaction has already conducted Debt
    Recovery`

=== "First Ride Risk"

    **Purpose:** End-of-travel-period settlement plus a zero-amount check on
    whether a blocked card can rejoin service.

    | Field | Description |
    |---|---|
    | `journey_batch_id` | End-of-day batch this request belongs to |
    | `debted_amount` | Amount to capture from the prior authorization |

    **Outcomes:** `First Ride Risk processed successfully` · `Transaction
    not eligible for First Ride Risk` (ineligible code, or Debt Recovery
    already succeeded) · `Transaction already conducted First Ride Risk`

## 7. Handover to QA

The seven requirements above, and the business rules behind each APIoutcome, were handed to QA as the baseline for test design. See **[UPH Transit – MPGS Payment Test Suite](qa.md)** for the resulting RTM, 40 test cases, and the coverage gap analysis (fare-amount boundaries, idempotency, partial refund) that came out of reviewing this requirement set against the process models above.

---

[Back to UPH Transit overview](index.md)