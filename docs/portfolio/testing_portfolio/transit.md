---
tags:
    - Unified Payment Hub
    - Tester
---
# UPH Transit - MPGS Payment Test Suite

## 0. Case Overview

This case study documents the requirement-to-test-case traceability I built for a transit Unified Payment Hub (UPH), integrated with **Mastercard Payment Gateway Services (MPGS)**.

### Transaction Lifecycle

A cardholder taps a bank card at a transit gate. **First Tap** opens the journey and puts a fare hold on the card. **Final Tap** closes the journey and captures the aggregated fare. When either tap is declined, UPH classifies the decline as _Soft_ (allowed retry up to certain amount [x] ) or _Hard_ (blocked from further retry).

Once the transaction is _Hard_ declined, it is eligible for **Debt Recovery** to return the card to good standing and resume transit operations.

If the **Debt Recovery** transaction is declined and have certain decline reasons, **First Ride Risk (FRR)** can be conducted so that the transit operator can still collect the fare.

_*Note*_: After successful FRR, the cardholder still in deny list of AFC. When the cardholder tap at a gate for subsequent trip, the system will reject the card. The cardholder still have to conduct successful Debt Recovery to resume transit operations.

### Operation Supporting Actions

**Void** is used when the transaction has not settled yet. It cancels a pending fare before money is taken from the cardholder.

**Refund** is used when the transaction has already settled. It returns money to the cardholder for disputes, incorrect fares, or system errors.

**Transaction Inquiry** is used to review and verify a transaction.
<br>

### The Challenge

A transit tap is _rarely_ a simple "pass or fail" because fare collection happens asynchronously - the rider has already walked through the gate before the card issuer responds - a transaction behaves as a living entity that moves through multiple states based on Issuer/Acquirer responses and retry limits.

In addition, every downstream action is strictly governed by that state: a Refund is logically impossible if a transaction was never captured by Final Tap, and a Soft Decline triggers a retry loop that must be handled entirely differently from a Hard Decline.

To visualize these strict dependencies without getting lost in the weeds of business rules, I mapped the transaction lifecycle into the two flow diagrams below - they anchor both the functional requirements and the test case coverage that follow.

## 1. Transaction State Model & Definition

### a. Complete picture of transit operations

#### i. Core Journey Flow

<figure>
  <img src="../../../images/uph-transit-core-journey-flow.png" alt="UPH Transit core journey flow diagram">
  <figcaption>Core Journey Flow - First Tap, Final Tap, Void, Refund and Transaction Inquiry, driven by the Issuer/Acquirer Decline Type outcome.</figcaption>
</figure>

#### ii. Post-Decline Flow

<figure>
  <img src="../../../images/uph-transit-post-decline-flow.png" alt="UPH Transit post-decline flow diagram">
  <figcaption>Post-Decline Flow - how a Transaction Declined status routes into Debt Recovery, and how a failed Debt Recovery routes into First Ride Risk (FRR) eligibility.</figcaption>
</figure>

### b.Taxonomy:

#### i. Decline Reason Taxonomy - First Tap

<div id ="decline_first_tap">

This is the Hard/Soft classification the Decline Type node in the Core Journey Flow evaluates on a First Tap decline. A Hard Decline is terminal and immediately produces outstanding debt. a Soft Decline is auto-retried up to the configured maximum before being escalated as a Hard Decline.

<table>
  <thead>
    <tr>
      <th>Type</th>
      <th>Category</th>
      <th>Details</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td rowspan="8"><strong>Hard Decline</strong></td>
      <td>Issuer Decline</td>
      <td>Issuer explicitly signals “do not retry” for generalized or unspecified reasons.</td>
    </tr>
    <tr>
      <td>Insufficient Fund</td>
      <td>Not enough balance to hold for the transaction (treated as Hard at First Tap to prevent gate entry).</td>
    </tr>
    <tr>
      <td>Revoked Card / Pick Up Card</td>
      <td>Card is permanently invalid, reported lost, or reported stolen. High fraud risk, so retry is strictly forbidden.</td>
    </tr>
    <tr>
      <td>Expired Card</td>
      <td>Card has passed its expiration date.</td>
    </tr>
    <tr>
      <td>Restricted Card</td>
      <td>Card is blocked by the issuer due to fraud or legal restrictions. Retrying is useless.</td>
    </tr>
    <tr>
      <td>Account Closed</td>
      <td>The cardholder's bank account no longer exists.</td>
    </tr>
    <tr>
      <td>Invalid Card Number / PAN</td>
      <td>The card number doesn't match any existing account or routing scheme.</td>
    </tr>
    <tr>
      <td>Reached max_attempt of Soft Decline</td>
      <td>System rule enforced by UPH once the transaction exceeds the maximum allowed soft-retry limit.</td>
    </tr>
    <tr>
      <td rowspan="6"><strong>Soft Decline</strong></td>
      <td>Do Not Honour</td>
      <td>Issuer cannot approve right now. Retry may succeed later.</td>
    </tr>
    <tr>
      <td>Timeout</td>
      <td>Connection timeout, no response from issuer (not a card issue, retry may succeed).</td>
    </tr>
    <tr>
      <td>Technical Error</td>
      <td>Gateway/acquirer system error (not a card issue, retry may succeed).</td>
    </tr>
    <tr>
      <td>Exceeds Frequency/Amount Limit</td>
      <td>Card hit a temporary daily tap or spending limit, which might reset later.</td>
    </tr>
    <tr>
      <td>Security Violation</td>
      <td>Temporary data mismatch or MAC error during transit offline-to-online synchronization.</td>
    </tr>
    <tr>
      <td>Issuer Unavailable</td>
      <td>Issuer is offline or unreachable (not a card issue. Retry once the issuer is back online).</td>
    </tr>
  </tbody>
</table>
</div>

#### ii. Decline Reason Taxonomy - Final Tap

<div id ="decline_final_tap">

Same Hard/Soft split evaluated by the Decline Type node after Final Tap. Note the differences from First Tap: Invalid Card Number / PAN doesn't apply mid-journey, and Format Error only appears here as a Soft Decline reason.

<table>
  <thead>
    <tr>
      <th>Type</th>
      <th>Category</th>
      <th>Details</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td rowspan="7"><strong>Hard Decline</strong></td>
      <td>Issuer Decline</td>
      <td>Issuer explicitly signals “do not retry.”</td>
    </tr>
    <tr>
      <td>Insufficient Fund</td>
      <td>Not enough balance for the final fare calculation - instead of retrying the capture, the system immediately flags this as an outstanding debt.</td>
    </tr>
    <tr>
      <td>Revoked Card / Pick Up Card</td>
      <td>Card was reported lost, stolen, or made permanently invalid during the journey (between First Tap and Final Tap).</td>
    </tr>
    <tr>
      <td>Expired Card</td>
      <td>Card expired during the transit period.</td>
    </tr>
    <tr>
      <td>Restricted Card</td>
      <td>Card was blocked due to fraud mid-journey.</td>
    </tr>
    <tr>
      <td>Account Closed</td>
      <td>Account was closed while the passenger was in transit.</td>
    </tr>
    <tr>
      <td>Reached max_attempt of Soft Decline</td>
      <td>System rule enforced by UPH once the transaction exceeds the maximum allowed soft-retry limit.</td>
    </tr>
    <tr>
      <td rowspan="5"><strong>Soft Decline</strong></td>
      <td>Timeout</td>
      <td>Connection timeout, no response from acquirer (not a card issue, retry may succeed).</td>
    </tr>
    <tr>
      <td>Technical Error</td>
      <td>Gateway/issuer system error (not a card issue, retry may succeed).</td>
    </tr>
    <tr>
      <td>Acquirer Unavailable</td>
      <td>Acquirer is offline or unreachable (not a card issue. Retry once back online).</td>
    </tr>
    <tr>
      <td>Issuer Unavailable</td>
      <td>Issuer is offline or unreachable.</td>
    </tr>
    <tr>
      <td>Format Error</td>
      <td>Temporary parsing error in the payload that middleware retry mechanisms might resolve.</td>
    </tr>
  </tbody>
</table>

</div>

#### iii. First Ride Risk - Eligible Response Codes

<div id="frr">

FRR only fires when a Debt Recovery attempt fails with one of these 8 ISO 8583-style response codes (the FRR Eligibility gate in the Post-Decline Flow). Any other failure code routes to a dead end instead.

<table>
  <thead>
    <tr>
      <th>Response Code</th>
      <th>Name</th>
      <th>Details</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>04</code></td>
      <td>Pick up card</td>
      <td>Card flagged by the issuer as restricted or compromised.</td>
    </tr>
    <tr>
      <td><code>07</code></td>
      <td>Pick up card, special condition</td>
      <td>Card flagged due to specific issuer-defined restrictions (e.g. fraud).</td>
    </tr>
    <tr>
      <td><code>12</code></td>
      <td>Invalid transaction</td>
      <td>The transaction type is not supported by the issuer or card.</td>
    </tr>
    <tr>
      <td><code>14</code></td>
      <td>Invalid account number</td>
      <td>The card number (PAN) does not correspond to an active account.</td>
    </tr>
    <tr>
      <td><code>15</code></td>
      <td>No such issuer</td>
      <td>The card&#x27;s issuer bank does not exist or is unrecognized by the network.</td>
    </tr>
    <tr>
      <td><code>41</code></td>
      <td>Lost card, pick up</td>
      <td>The cardholder has explicitly reported the card as lost.</td>
    </tr>
    <tr>
      <td><code>43</code></td>
      <td>Stolen card, pick up</td>
      <td>The cardholder has explicitly reported the card as stolen.</td>
    </tr>
    <tr>
      <td><code>46</code></td>
      <td>Closed account</td>
      <td>The underlying bank account linked to the card has been closed.</td>
    </tr>
  </tbody>
</table>

</div>

### c. Key term definition

**Transaction-related terms**

<table>
  <thead>
    <tr>
      <th>Term</th>
      <th>Meaning</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>First Tap</strong></td>
      <td>Creates an initial fare hold on the card and opens a new aggregation cycle for the journey. Triggered on the first tap-on, or on a retry after a Soft Decline.</td>
    </tr>
    <tr>
      <td><strong>Final Tap</strong></td>
      <td>Captures the transaction based on the total aggregated fare for the journey. Triggered at the end of the aggregation cycle (e.g. end of day, fare cap reached), or on a retry after a Soft Decline.</td>
    </tr>
    <tr>
      <td><strong>Debt Recovery</strong></td>
      <td>Attempts to recover an unpaid fare from a transaction that ended in Transaction Declined status.</td>
    </tr>
    <tr>
      <td><strong>First Ride Risk (FRR)</strong></td>
      <td>Shifts financial liability for a rider&#x27;s first trip to the Issuer, letting the operator still get paid even though the initial tap was declined, for FRR-eligible reasons.</td>
    </tr>
    <tr>
      <td><strong>Transaction Inquiry</strong></td>
      <td>Queries UPH for the current status of a transaction - used when the caller is unsure of the outcome (e.g. after a timeout or network disconnection).</td>
    </tr>
    <tr>
      <td><strong>Void</strong></td>
      <td>Cancels a First Tap hold before Final Tap captures it - no funds actually move.</td>
    </tr>
    <tr>
      <td><strong>Refund</strong></td>
      <td>Returns funds for a transaction that has already been captured via Final Tap.</td>
    </tr>
    <tr>
      <td><strong>Hard Decline</strong></td>
      <td>A terminal, non-retryable decline (e.g. Lost/Stolen card, Invalid PAN, or a Soft Decline that has exhausted its retry budget). Immediately creates an outstanding debt requiring Debt Recovery.</td>
    </tr>
    <tr>
      <td><strong>Soft Decline</strong></td>
      <td>A transient decline (e.g. Timeout, Issuer Unavailable) that UPH automatically retries via batch job up to a configured maximum before escalating it as a Hard Decline.</td>
    </tr>
  </tbody>
</table>

**Parties involved:**

<table>
  <thead>
    <tr>
      <th>Party</th>
      <th>Role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cardholder</strong></td>
      <td>The rider who owns the payment card used to tap on and off.</td>
    </tr>
    <tr>
      <td><strong>Merchant</strong></td>
      <td>The transit operator&#x27;s system integrating with UPH.</td>
    </tr>
    <tr>
      <td><strong>Issuer</strong></td>
      <td>The rider&#x27;s bank that issued the card.</td>
    </tr>
    <tr>
      <td><strong>Acquirer</strong></td>
      <td>The bank that provides payment processing services for the merchant.</td>
    </tr>
    <tr>
      <td><strong>Gateway</strong></td>
      <td>Routes transaction requests between the merchant, acquirer, and issuer.</td>
    </tr>
    <tr>
      <td><strong>AFC</strong></td>
      <td>Automated Fare Collection. A system that supports aggregating a passenger&#x27;s fare toward Final Tap.</td>
    </tr>
  </tbody>
</table>

## 2. From Flow to Requirements

Rather than list requirements from scratch, I read them off the two diagrams above: every branch, gate or decision node in the flow became a candidate requirement, and every named state in the Information tab's decline taxonomy became a precondition. The mapping below shows the trace from a specific flow signal to the requirement it produced.

<table>
  <thead>
    <tr>
      <th>Flow / Diagram Signal</th>
      <th>Decision Point</th>
      <th>Requirement Derived</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Core Journey Flow - API First Tap → Decline Type gateway</td>
      <td>Splits into Hard Decline vs. Soft Decline, with a “max attempt reached” edge that re-enters as a Hard Decline.</td>
      <td><code>REQ-TRN-01</code></td>
    </tr>
    <tr>
      <td>Core Journey Flow - API Final Tap → Decline Type gateway</td>
      <td>Mirrors the First Tap split, but only reachable once a transaction already holds a successful First Tap.</td>
      <td><code>REQ-TRN-02</code></td>
    </tr>
    <tr>
      <td>Core Journey Flow - Void decision node</td>
      <td>Void is only reachable from the Authorized branch, before Final Tap runs.</td>
      <td><code>REQ-TRN-06</code></td>
    </tr>
    <tr>
      <td>Core Journey Flow - Refund path after Captured</td>
      <td>Refund is only reachable after a successful Final Tap.</td>
      <td><code>REQ-TRN-07</code></td>
    </tr>
    <tr>
      <td>Core Journey Flow - recurring API Transaction Inquiry nodes</td>
      <td>Inquiry is a read-only side-channel usable from almost any state in the diagram.</td>
      <td><code>REQ-TRN-05</code></td>
    </tr>
    <tr>
      <td>Post-Decline Flow - “Transaction Declined” status gate before API Debt Recovery</td>
      <td>Debt Recovery only fires on a transaction that is actually in Declined status.</td>
      <td><code>REQ-TRN-03</code></td>
    </tr>
    <tr>
      <td>Post-Decline Flow - Debt Recovery [Fail] branch → FRR eligibility check [Yes/No]</td>
      <td>FRR is only reachable after a failed (not successful) Debt Recovery, and only for eligible codes.</td>
      <td><code>REQ-TRN-04</code></td>
    </tr>
    <tr>
      <td>Decline Reason Taxonomy - First Tap / Final Tap (b[i,ii])</td>
      <td>Independently classifies each Issuer/Acquirer response code as Hard or Soft for First Tap and Final Tap.</td>
      <td>Type-classification clause inside REQ-TRN-01 / REQ-TRN-02</td>
    </tr>
    <tr>
      <td>First Ride Risk - Eligible Response Codes (1e)</td>
      <td>Names the exact 8 response codes allowed into FRR.</td>
      <td>Eligibility clause inside REQ-TRN-04</td>
    </tr>
  </tbody>
</table>

## 3. Functional Requirements

I grouped the MPGS integration scope into **7 testable requirements** across seven modules, one module per capability shown in the flow diagrams.

<table>
  <thead>
    <tr>
      <th>REQ-ID</th>
      <th>Module</th>
      <th>Requirement</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>REQ-TRN-01</code></td>
      <td>First Tap</td>
      <td>Authorize First Tap, open a new aggregation cycle, persist transaction data/token, and classify declines as Soft or Hard.
      
      Soft decline allows retries until limit, Hard decline stops and triggers debt recovery.</td>
    </tr>
    <tr>
      <td><code>REQ-TRN-02</code></td>
      <td>Final Tap</td>
      <td>Capture the aggregated fare on Final Tap for an authorized journey, applying the same Soft/Hard decline logic as First Tap and rejecting invalid or duplicate requests.</td>
    </tr>
    <tr>
      <td><code>REQ-TRN-03</code></td>
      <td>Debt Recovery</td>
      <td>Attempt debt recovery for declined transactions owned by the calling merchant and reject invalid, duplicate, or already-resolved cases.</td>
    </tr>
    <tr>
      <td><code>REQ-TRN-04</code></td>
      <td>First Ride Risk</td>
      <td>Grant FRR only after a failed debt recovery with an eligible reason code, and reject invalid, duplicate, or ineligible requests.</td>
    </tr>
    <tr>
      <td><code>REQ-TRN-05</code></td>
      <td>Transaction Inquiry</td>
      <td>Return transaction status/details for merchant-owned transactions and reject unknown or unauthorized inquiries.</td>
    </tr>
    <tr>
      <td><code>REQ-TRN-06</code></td>
      <td>Void</td>
      <td>Allow voiding authorized, merchant-owned transactions before Final Tap and reject duplicate or already-settled requests.</td>
    </tr>
    <tr>
      <td><code>REQ-TRN-07</code></td>
      <td>Refund</td>
      <td>Allow refunding captured, merchant-owned transactions and reject duplicate, pre-capture, or unauthorized requests.</td>
    </tr>
  </tbody>
</table>

## 4. RTM - From Requirement to Test Case

The 7 requirements above map to **40 test cases**. Every non-happy-path branch (missing fields, wrong transaction state, ownership boundary, retry-and-give-up) gets its own row - transit payment APIs fail in very specific, auditable ways, so the RTM stays close to 1 requirement-branch : 1 test case.

<table id='rtm-table'>
  <thead>
    <tr>
      <th>REQ-ID</th>
      <th>TC-ID</th>
      <th>Test Case</th>
      <th>Why This Test Case Matters</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td rowspan="5"><code>REQ-TRN-01</code></td>
      <td><a href="#tc-mpgs-001"><code>TC-MPGS-001</code></a></td>
      <td>Successful First Tap</td>
      <td>A happy case. It establishes the baseline First Tap flow.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-002"><code>TC-MPGS-002</code></a></td>
      <td>First Tap Failed: Missing required information</td>
      <td>Validates input-contract checks before the Issuer is called.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-003"><code>TC-MPGS-003</code></a></td>
      <td>First Tap Failed: Issuer returns Soft Decline (within retry limit)</td>
      <td>Confirms transient failures are retried before escalation.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-004"><code>TC-MPGS-004</code></a></td>
      <td>First Tap Failed: Soft Decline exceeds retry limit</td>
      <td>Confirms retry budget exhaustion escalates to debt recovery.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-005"><code>TC-MPGS-005</code></a></td>
      <td>First Tap Failed: Issuer returns Hard Decline</td>
      <td>Confirms unresolved debt blocks a new First Tap.</td>
    </tr>
    <tr>
      <td rowspan="9"><code>REQ-TRN-02</code></td>
      <td><a href="#tc-mpgs-006"><code>TC-MPGS-006</code></a></td>
      <td>Successful Final Tap</td>
      <td>Happy path for fare capture.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-007"><code>TC-MPGS-007</code></a></td>
      <td>Final Tap Failed: Missing required information</td>
      <td>Validates Final Tap input checks.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-008"><code>TC-MPGS-008</code></a></td>
      <td>Final Tap Failed: Previous Final Tap already processed</td>
      <td>Prevents duplicate capture.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-009"><code>TC-MPGS-009</code></a></td>
      <td>Final Tap Failed: Transaction has been voided</td>
      <td>Prevents capture after voiding.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-010"><code>TC-MPGS-010</code></a></td>
      <td>Final Tap Failed: Issuer returns Soft Decline (within retry limit)</td>
      <td>Confirms transient Final Tap failures are retried.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-011"><code>TC-MPGS-011</code></a></td>
      <td>Final Tap Failed: Soft Decline exceeds retry limit</td>
      <td>Confirms soft-decline retry exhaustion escalates correctly.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-012"><code>TC-MPGS-012</code></a></td>
      <td>Final Tap Failed: Issuer returns Hard Decline</td>
      <td>Confirms unresolved debt blocks Final Tap.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-013"><code>TC-MPGS-013</code></a></td>
      <td>Final Tap Failed: Transaction not found or not a transit transaction</td>
      <td>Confirms ownership and existence checks.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-014"><code>TC-MPGS-014</code></a></td>
      <td>Final Tap Failed: Calling merchant not in transit network</td>
      <td>Confirms cross-merchant requests are rejected.</td>
    </tr>
    <tr>
      <td rowspan="6"><code>REQ-TRN-03</code></td>
      <td><a href="#tc-mpgs-015"><code>TC-MPGS-015</code></a></td>
      <td>Successful Debt Recovery</td>
      <td>Happy path for recovering declined fare debt.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-016"><code>TC-MPGS-016</code></a></td>
      <td>Debt Recovery Failed: Missing required information</td>
      <td>Validates Debt Recovery input checks.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-017"><code>TC-MPGS-017</code></a></td>
      <td>Debt Recovery Failed: Previous Debt Recovery was already successful</td>
      <td>Prevents duplicate recovery.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-018"><code>TC-MPGS-018</code></a></td>
      <td>Debt Recovery Failed: Original tap (First Tap / Final Tap) was already successful</td>
      <td>Prevents recovery when no debt exists.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-019"><code>TC-MPGS-019</code></a></td>
      <td>Debt Recovery Failed: Transaction not found or not a transit transaction</td>
      <td>Confirms recovery access control.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-020"><code>TC-MPGS-020</code></a></td>
      <td>Debt Recovery Failed: Calling merchant not in transit network</td>
      <td>Confirms non-network merchants are rejected.</td>
    </tr>
    <tr>
      <td rowspan="7"><code>REQ-TRN-04</code></td>
      <td><a href="#tc-mpgs-021"><code>TC-MPGS-021</code></a></td>
      <td>Successful First Ride Risk (FRR)</td>
      <td>Happy path for FRR settlement.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-022"><code>TC-MPGS-022</code></a></td>
      <td>FRR Failed: Missing required information</td>
      <td>Validates FRR input checks.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-023"><code>TC-MPGS-023</code></a></td>
      <td>FRR Failed: Previous FRR was already successful</td>
      <td>Prevents duplicate FRR processing.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-024"><code>TC-MPGS-024</code></a></td>
      <td>FRR Failed: Previous Debt Recovery's error code not in FRR-eligible list</td>
      <td>Ensures only eligible decline codes trigger FRR.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-025"><code>TC-MPGS-025</code></a></td>
      <td>FRR Failed: Debt Recovery already succeeded</td>
      <td>Confirms FRR is only for failed recovery.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-026"><code>TC-MPGS-026</code></a></td>
      <td>FRR Failed: Transaction not found or not a transit transaction</td>
      <td>Confirms FRR access control.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-027"><code>TC-MPGS-027</code></a></td>
      <td>FRR Failed: Calling merchant not in transit network</td>
      <td>Confirms non-network merchants are rejected.</td>
    </tr>
    <tr>
      <td rowspan="3"><code>REQ-TRN-05</code></td>
      <td><a href="#tc-mpgs-028"><code>TC-MPGS-028</code></a></td>
      <td>Successful Transaction Inquiry</td>
      <td>Confirms merchants can reconcile status on demand.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-029"><code>TC-MPGS-029</code></a></td>
      <td>Transaction Inquiry Failed: Transaction not found or not a transit transaction</td>
      <td>Confirms inquiry access control.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-030"><code>TC-MPGS-030</code></a></td>
      <td>Transaction Inquiry Failed: Calling merchant not in transit network</td>
      <td>Confirms non-network merchants are rejected.</td>
    </tr>
    <tr>
      <td rowspan="5"><code>REQ-TRN-06</code></td>
      <td><a href="#tc-mpgs-031"><code>TC-MPGS-031</code></a></td>
      <td>Successful Void Transaction</td>
      <td>Confirms an authorization-only transaction can be cancelled before it settles.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-032"><code>TC-MPGS-032</code></a></td>
      <td>Void Transaction Failed: Previous Void was already successful</td>
      <td>Prevents a duplicate Void request.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-033"><code>TC-MPGS-033</code></a></td>
      <td>Void Transaction Failed: Transaction already completed by final tap</td>
      <td>Prevents voiding funds that have already settled via Final Tap.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-034"><code>TC-MPGS-034</code></a></td>
      <td>Void Transaction Failed: Transaction not found or not a transit transaction</td>
      <td>Existence/ownership boundary check for Void.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-035"><code>TC-MPGS-035</code></a></td>
      <td>Void Transaction Failed: Calling merchant not in transit network</td>
      <td>Confirms non-network merchants are rejected.</td>
    </tr>
    <tr>
      <td rowspan="5"><code>REQ-TRN-07</code></td>
      <td><a href="#tc-mpgs-036"><code>TC-MPGS-036</code></a></td>
      <td>Successful Refund Transaction</td>
      <td>Core refund happy path - the main lever for fare disputes and goodwill adjustments.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-037"><code>TC-MPGS-037</code></a></td>
      <td>Refund Transaction Failed: Previous Refund was already successful</td>
      <td>Prevents double-refund - money leaving the operator account twice.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-038"><code>TC-MPGS-038</code></a></td>
      <td>Refund Transaction Failed: Transaction not yet captured</td>
      <td>Prevents refunding funds that were never actually captured.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-039"><code>TC-MPGS-039</code></a></td>
      <td>Refund Transaction Failed: Transaction not found or not transit transaction</td>
      <td>Existence/ownership boundary check for Refund.</td>
    </tr>
    <tr>
      <td><a href="#tc-mpgs-040"><code>TC-MPGS-040</code></a></td>
      <td>Refund Transaction Failed: Calling merchant not in transit network</td>
      <td>Confirms non-network merchants are rejected.</td>
    </tr>
  </tbody>
</table>

## 5. Test Cases

### <strong>a. First Tap</strong>

<div id="tc-mpgs-001"> <code>TC-MPGS-001</code> - Successful First Tap</div>

**Precondition:** Card does not have an outstanding debt.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a First Tap request to UPH with a valid card that has no outstanding debt.</td>
      <td>Request is forwarded to the Issuer and evaluated for authorization.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction Authorized”.</td>
    </tr>
    <tr>
      <td>3</td>
      <td>Verify the transaction record created by the system.</td>
      <td>Transaction data and a reusable token are returned for future use (Final Tap / Void / Inquiry), and a new aggregation cycle is opened.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-002"> <code>TC-MPGS-002</code> - First Tap Failed: Missing required information</div>

**Precondition:** None (negative / input-validation test).

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a First Tap request with one or more mandatory fields missing from the payload.</td>
      <td>Request fails validation before UPH forwards it to the Issuer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Missing required information”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-003"> <code>TC-MPGS-003</code> - First Tap Failed: Issuer returns Soft Decline (within retry limit)</div>

**Precondition:** First Tap decline reason should be configured to return <acard href="#decline_first_tap">Soft Decline</a>. The card either has no outstanding debt, or has outstanding debt from a prior First Tap Soft Decline with at least one retry attempt remaining.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a First Tap request with a card configured to trigger a Soft Decline (e.g. Do Not Honour, Timeout, Technical error), retry count under the max limit.</td>
      <td>Issuer returns a decline response carrying a Soft Decline reason code.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “First tap failed” for this attempt.</td>
    </tr>
    <tr>
      <td>3</td>
      <td>Verify the retry count returned.</td>
      <td>System returns the number of attempts conducted so far, and the transaction remains eligible for a further retry.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-004"> <code>TC-MPGS-004</code> - First Tap Failed: Soft Decline exceeds retry limit</div>

**Precondition:** The card has outstanding debt from a <a href="#decline_first_tap">First Tap Soft Decline</a> and has reached the maximum retry attempt (no further retries permitted).

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a First Tap request on a card whose Soft Decline retry counter is already at the configured maximum.</td>
      <td>System evaluates the retry counter on this final attempt.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “First tap failed. Debt recovery required”.</td>
    </tr>
    <tr>
      <td>3</td>
      <td>Verify the token returned.</td>
      <td>UPH returns a token for a future Debt Recovery attempt, and stops auto-retrying this transaction.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-005"> <code>TC-MPGS-005</code> - First Tap Failed: Issuer returns Hard Decline</div>

**Precondition:** Card's previous transaction is in Transaction Declined state (<a href="#decline_first_tap">Hard Decline reason</a>), and no successful Debt Recovery has been performed for it.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a new First Tap request using a card that currently carries an unresolved outstanding debt.</td>
      <td>System checks for outstanding debt before contacting the Issuer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction Declined. Debt Recovery required”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

### <strong>b. Final Tap</strong>

<div id="tc-mpgs-006"> <code>TC-MPGS-006</code> - Successful Final Tap</div>

**Precondition:** Previous First Tap has been completed and Final Tap has not been executed. In addition, the calling merchant belongs to the transit network.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Final Tap request to close the journey and settle the aggregated fare.</td>
      <td>Request is accepted and forwarded to the Issuer/Acquirer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction Captured”.</td>
    </tr>
    <tr>
      <td>3</td>
      <td>Verify the transaction record.</td>
      <td>Transaction data and token are returned for future use.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-007"> <code>TC-MPGS-007</code> - Final Tap Failed: Missing required information</div>

**Precondition:** None (negative / input-validation test).

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Final Tap request with mandatory fields missing.</td>
      <td>Request fails validation before reaching the Issuer/Acquirer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Missing required information”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-008"> <code>TC-MPGS-008</code> - Final Tap Failed: Previous Final Tap already processed</div>

**Precondition:** A Final Tap has already been conducted successfully. In addition, the calling merchant belongs to the transit network and is eligible to perform Final Tap.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a second Final Tap request for a transaction already in Captured state.</td>
      <td>System checks the current transaction state before contacting the Issuer/Acquirer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction has already been captured”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-009"> <code>TC-MPGS-009</code> - Final Tap Failed: Transaction has been voided</div>

**Precondition:** The First Tap has been voided. In addition, the calling merchant belongs to the transit network and is eligible to perform Final Tap.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Final Tap request for a transaction whose First Tap hold was already voided.</td>
      <td>System checks the current transaction state before contacting the Issuer/Acquirer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction has already been voided”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-010"> <code>TC-MPGS-010</code> - Final Tap Failed: Issuer returns Soft Decline (within retry limit)</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Final Tap. In addition, the transaction has no previous Final Tap attempt, or a previous <a href='#decline_final_tap'>Final Tap Soft Decline</a> with at least one retry attempt remaining.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Final Tap request with a response configured to trigger a Soft Decline, retry count under the max limit.</td>
      <td>Issuer returns a decline response carrying a Soft Decline reason code.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Final tap failed” for this attempt.</td>
    </tr>
    <tr>
      <td>3</td>
      <td>Verify the retry count returned.</td>
      <td>System returns the number of attempts conducted so far.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-011"> <code>TC-MPGS-011</code> - Final Tap Failed: Soft Decline exceeds retry limit</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Final Tap. In addition, the card has outstanding debt from a <a href = "#decline_final_tap" >Final Tap Soft Decline</a> and has reached the maximum retry attempt.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Final Tap request whose Soft Decline retry counter is already at the configured maximum.</td>
      <td>System evaluates the retry counter on this final attempt.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Final tap failed. Debt recovery required”.</td>
    </tr>
    <tr>
      <td>3</td>
      <td>Verify the token returned.</td>
      <td>UPH returns a token for a future Debt Recovery attempt.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-012"> <code>TC-MPGS-012</code> - Final Tap Failed: Issuer returns Hard Decline</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Final Tap. In addition, the card's previous transaction is in Transaction Declined state <a href = "#decline_final_tap">(Hard Decline reason)</a>, and no successful Debt Recovery has been performed.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Final Tap request on a card that currently carries an unresolved outstanding debt.</td>
      <td>System checks for outstanding debt before contacting the Issuer/Acquirer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction Declined. Debt Recovery required”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-013"> <code>TC-MPGS-013</code> - Final Tap Failed: Transaction not found or not a transit transaction</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Final Tap. However, the the transaction does not exist or is not a transit transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Final Tap request using a transaction ID that does not exist or is not a transit transaction.</td>
      <td>System checks existence and eligibility before contacting the Issuer/Acquirer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-014"> <code>TC-MPGS-014</code> - Final Tap Failed: Calling merchant not in transit network</div>

**Precondition:** Transit transaction exists, but the calling merchant does not belong to the transit network.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Final Tap request from a merchant ID outside the transit network.</td>
      <td>System checks merchant network membership before contacting the Issuer/Acquirer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found” (a generic response, so no transaction detail is leaked to a non-transit caller).</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

### <strong>c. Debt Recovery</strong>

<div id="tc-mpgs-015"> <code>TC-MPGS-015</code> - Successful Debt Recovery</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Debt Recovery. In addition, the card's previous transaction is in Transaction Declined state. There is no successful Debt Recovery has been performed for this transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Debt Recovery request for the outstanding declined transaction.</td>
      <td>Request is accepted and processed against the card/Issuer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Debt Recovery Successful”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-016"> <code>TC-MPGS-016</code> - Debt Recovery Failed: Missing required information</div>

**Precondition:** None (negative / input-validation test).

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Debt Recovery request with mandatory fields missing.</td>
      <td>Request fails validation before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Missing required information”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-017"> <code>TC-MPGS-017</code> - Debt Recovery Failed: Previous Debt Recovery was already successful</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Debt Recovery. However, the declined transaction has already undergone a successful Debt Recovery.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a second Debt Recovery request for a transaction whose debt has already been recovered.</td>
      <td>System checks the recovery status before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction has already conducted Debt Recovery”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-018"> <code>TC-MPGS-018</code> - Debt Recovery Failed: Original tap (First Tap / Final Tap) was already successful</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Debt Recovery. In addition, the target transaction's First Tap or Final Tap actually succeeded (not declined).

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Debt Recovery request against a transaction whose original First Tap or Final Tap succeeded.</td>
      <td>System checks the transaction&#x27;s original outcome before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Invalid card for Debt Recovery”, since there is no outstanding debt to recover.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-019"> <code>TC-MPGS-019</code> - Debt Recovery Failed: Transaction not found or not a transit transaction</div>

**Precondition:** Calling merchant belongs to the transit network. However, the transaction does not exist or is not a transit transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Debt Recovery request using a transaction ID that does not exist or is not a transit transaction.</td>
      <td>System checks existence and eligibility before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not Found”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-020"> <code>TC-MPGS-020</code> - Debt Recovery Failed: Calling merchant not in transit network</div>

**Precondition:** Calling merchant does not belong to the transit network. The card's previous transaction is in Transaction Declined state. No successful Debt Recovery has been performed.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Debt Recovery request from a merchant ID outside the transit network.</td>
      <td>System checks merchant network membership before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

### <strong>d. First Ride Risk (FRR)</strong>

<div class="qa-flow">First Ride Risk</div>

<div id="tc-mpgs-021"> <code>TC-MPGS-021</code> - Successful FRR</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform FRR. A Debt Recovery attempt failed with an <a href='#frr'>FRR-eligible error code</a>. No FRR has been successfully performed for this transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit an FRR request for the failed, FRR-eligible Debt Recovery transaction.</td>
      <td>Request is accepted and processed.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “First Ride Risk processed successfully”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-022"> <code>TC-MPGS-022</code> - FRR Failed: Missing required information</div>

**Precondition:** None (negative / input-validation test).

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit an FRR request with mandatory fields missing.</td>
      <td>Request fails validation before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Missing required information”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-023"> <code>TC-MPGS-023</code> - FRR Failed: Previous FRR was already successful</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform FRR. The Debt Recovery attempt failed with an <a href='#frr'>FRR-eligible error code</a>. An FRR attempt has already been conducted successfully for this transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a second FRR request for a transaction that has already been granted FRR.</td>
      <td>System checks FRR status before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction already conducted First Ride Risk”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-024"> <code>TC-MPGS-024</code> - FRR Failed: Previous Debt Recovery's error's code not in FRR-eligibility list</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform FRR. The Debt Recovery attempt failed with an error code that is NOT on the <a href = '#frr'>FRR-eligible list</a>.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit an FRR request for a failed Debt Recovery transaction whose failure code sits outside the FRR-eligible list.</td>
      <td>System checks the Debt Recovery failure code against the FRR eligibility list.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not eligible for First Ride Risk”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-025"> <code>TC-MPGS-025</code> - FRR Failed: Debt Recovery already succeeded</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform FRR. The transaction's Debt Recovery attempt already succeeded.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit an FRR request for a transaction whose Debt Recovery has already completed successfully.</td>
      <td>System checks Debt Recovery status before processing FRR.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not eligible for First Ride Risk”, since FRR only applies after a failed recovery.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-026"> <code>TC-MPGS-026</code> - FRR Failed: Transaction not found or not a transit transaction</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform FRR. The transaction does not exist or is not a transit transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit an FRR request using a transaction ID that does not exist or is not a transit transaction.</td>
      <td>System checks existence and eligibility before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-027"> <code>TC-MPGS-027</code> - FRR Failed: Calling merchant not in transit network</div>

**Precondition:** A Debt Recovery attempt failed with an FRR-eligible error code. No FRR has been successfully performed. The calling merchant does not belong to the transit network.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit an FRR request from a merchant ID outside the transit network.</td>
      <td>System checks merchant network membership before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found” (A generic rejection. No eligibility detail is exposed to a non-transit caller).</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

### <strong>e. Transaction Inquiry</strong>

<div id="tc-mpgs-028"> <code>TC-MPGS-028</code> - Successful Transaction Inquiry</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Transaction Inquiry. The transaction exists and belongs to the transit operations.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Transaction Inquiry request for a valid, merchant-owned transaction ID.</td>
      <td>Request is accepted.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns the current transaction information/status.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-029"> <code>TC-MPGS-029</code> - Transaction Inquiry Failed: Transaction not found or not a transit transaction</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Transaction Inquiry. However, transaction does not exist or is not a transit transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Transaction Inquiry using an unknown/non-transit transaction ID.</td>
      <td>System checks existence and eligibility before returning data.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-030"> <code>TC-MPGS-030</code> - Transaction Inquiry Failed: Calling merchant not in transit network</div>

**Precondition:** The transaction exists and belongs to the transit operations. The calling merchant does not belong to the transit network.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit an Transaction Inquiry request from a merchant ID outside the transit network.</td>
      <td>System checks merchant network membership before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns "Transaction not found" (A generic rejection. No eligibility detail is exposed to a non-transit caller).</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

### <strong>f. Void</strong>

<div id="tc-mpgs-031"> <code>TC-MPGS-031</code> - Successful Void transaction</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Void. The previous First Tap has been completed and the Final Tap has not been executed.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Void request for the Authorized (First-Tap-only) transaction.</td>
      <td>Request is accepted and forwarded to the Issuer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction voided successfully”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-032"> <code>TC-MPGS-032</code> - Void Transaction Failed: Previous Void was already successful</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Void. The First Tap has already been voided.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a second Void request for a transaction already in Voided state.</td>
      <td>System checks the current state before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction already voided”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-033"> <code>TC-MPGS-033</code> - Void Transaction Failed: Transaction already completed by Final Tap</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Void. The Final Tap has already been conducted successfully.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Void request for a transaction that has already been captured via Final Tap.</td>
      <td>System checks the current state before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not eligible to void”, since funds have already moved and only Refund now applies.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-034"> <code>TC-MPGS-034</code> - Void Transaction Failed: Transaction not found or not a transit transaction</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Void. The transaction does not exist or is not a transit transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Void request using an unknown/non-transit transaction ID.</td>
      <td>System checks existence and eligibility before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-035"> <code>TC-MPGS-035</code> - Void Transaction Failed: Calling merchant not in transit network</div>

**Precondition:** The transaction exists and belongs to the transit operations. The calling merchant does not belong to the transit network.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit an Void request from a merchant ID outside the transit network.</td>
      <td>System checks merchant network membership before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found" (A generic rejection. No eligibility detail is exposed to a non-transit caller).</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

### <strong>g. Refund</strong>

<div id="tc-mpgs-036"> <code>TC-MPGS-036</code> - Successful Refund transaction</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Refund. The transaction has been successfully captured via Final Tap and no Refund has yet been performed.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Refund request for the captured transaction.</td>
      <td>Request is accepted and forwarded to the Issuer.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction refunded successfully”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-037"> <code>TC-MPGS-037</code> - Refund Transaction Failed: Previous Refund transaction was already successful</div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Refund. A refund has already been conducted successfully for this transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a second Refund request for a transaction already in Refunded state.</td>
      <td>System checks the current state before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction already refunded”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-038"> <code>TC-MPGS-038</code> - Refund Transaction Failed: Transaction not yet captured </div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Refund. The previous First Tap has been completed and the Final Tap has not been executed.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Refund request for a transaction that has not been captured yet.</td>
      <td>System checks the current state before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not eligible to refund”, since there are no settled funds to return.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-039"> <code>TC-MPGS-039</code> - Refund Transaction Failed: Transaction not found or not a transit transaction </div>

**Precondition:** Calling merchant belongs to the transit network and is eligible to perform Refund. The transaction does not exist or is not a transit transaction.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit a Refund request using an unknown/non-transit transaction ID.</td>
      <td>System checks existence and eligibility before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found”.</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div id="tc-mpgs-040"> <code>TC-MPGS-040</code> - Refund Transaction Failed: Calling merchant not in transit network</div>

**Precondition:** The transaction exists and belongs to the transit operations. The calling merchant does not belong to the transit network.

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Action</th>
      <th>Expected Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Submit an Refund request from a merchant ID outside the transit network.</td>
      <td>System checks merchant network membership before processing.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>Observe the response.</td>
      <td>System returns “Transaction not found" (A generic rejection. No eligibility detail is exposed to a non-transit caller).</td>
    </tr>
  </tbody>
</table>

<div class="back_RTM"><a href="#rtm-table">Back to RTM</a></div>

---

<div class="qa-flow">Test Coverage &amp; Gap Analysis</div>

## 6 · Test Coverage & Gap Analysis

The **40 testcases cover** 95% of normal testcase operation. The remaining testcases revolves data-boundary validation (e.g., fare amount), concurrency.

<table>
  <thead>
    <tr>
      <th>Gap</th>
      <th>Observation</th>
      <th>Risk If Untested</th>
      <th>Recommended Addition</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Fare amount / aggregation-cap validation</strong></td>
      <td>No test case validates a zero, negative, or over-cap fare at Final Tap, or an amount that exceeds the aggregation-cycle limit mentioned in the First Tap definition.</td>
      <td>A bad fare value could reach the Issuer, or a fare-calculation bug could go undetected.</td>
      <td>Add negative TCs: fare = 0, fare &lt; 0, fare exceeding the aggregation cap.</td>
    </tr>
    <tr>
      <td><strong>Idempotency / duplicate submission</strong></td>
      <td>No test case resubmits an identical First Tap or Final Tap request (e.g. after a client-side network retry) to confirm it is not processed twice.</td>
      <td>A retried client request could create a duplicate authorization or double-charge a rider.</td>
      <td>Add a TC that replays an identical request twice and asserts only one transaction is created.</td>
    </tr>
    <tr>
      <td><strong>Partial refund</strong></td>
      <td>TC-MPGS-036–40 only cover full-amount refund pass/fail. There is no case for a partial refund or a refund amount exceeding the captured amount.</td>
      <td>Partial refunds are common for fare disputes (e.g. penalty-fare adjustments). An unhandled case could over-refund.</td>
      <td>Add TCs: partial refund succeeds, refund amount &gt; captured amount is rejected.</td>
    </tr>
  </tbody>
</table>

## 7. Download

<a class="qa-download" href="../../../downloads/UPH-Transit-Test-Case.xlsx" download>&#8681; Download Test Case Pack (.xlsx)</a>

The workbook mirrors this page exactly: **Requirements**, **RTM**, **Test Cases** (one row per case, ready to paste into a test management tool) and **Gap Analysis** tabs.
<div class="back_RTM">
<a href="../" class="button_index"> ⬅ Back</a>
</div>