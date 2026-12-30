---
title: Business analysis · Home-service marketplace
tags:
  - Home-service marketplace
  - Business analysis
short: "Each step of a booking changes who may do what. I wrote each rule as one sentence and drew every process."
---

<p class="crumb"><a href="../">Home-service marketplace</a></p>

# Business analysis

<p class="lede">What can happen to a booking, and who may make it happen?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

A booking passes between 2 people who do not know each other: the customer who asks and the provider who does the work. Each step changes who may do what, who is told, and who may see a phone number or an address.

I wrote each rule down as one sentence, with the function in the code that enforces it, and drew every process from start to end.

<div class="facts">
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">states a booking can be in</div></div>
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">checks every change runs, in a fixed order</div></div>
  <div class="fact"><div class="fact__num">56</div><div class="fact__label">business rules the app must always obey</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I analysed it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Who takes part</strong>The job of each party.</div>
  <div><span class="chain__n">2</span><strong>The steps</strong>Each state, and who may move it on.</div>
  <div><span class="chain__n">3</span><strong>The checks</strong>Why a press is refused, in one order.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>The rules</strong>One sentence each, traced to the code.</div>
</div>

### The rules on screen

<div class="modes">
  <div class="modes__group">
      <figure><a href="../../../images/projects/housing-service-address.jpg"><img src="../../../images/projects/housing-service-address.jpg" alt="The same job twice: accepted, 1 of 4 shutters open, only the ward and a note that the address opens from 07:00; on the way, 2 shutters open, the street address 12 Le Thanh Ton and the phone number" loading="lazy"></a><figcaption><strong>The address opens late.</strong> Accepting shows only the ward. The street address and phones open when the provider sets off (BR-15, BR-32).</figcaption></figure>
      <figure><a href="../../../images/projects/housing-service-cancel.jpg"><img src="../../../images/projects/housing-service-cancel.jpg" alt="The provider cancels after seeing the address: the app says it keeps the money of the customer for 48 hours and counts the cancel; beside it, the customer is asked whether the provider came and did the job" loading="lazy"></a><figcaption><strong>A late cancel asks the customer.</strong> The money stays on hold until they answer (BR-33).</figcaption></figure>
  </div>
</div>

<details class="fold" id="who-takes-part" markdown>
<summary>Who takes part <span class="fold__n">6 parties</span></summary>

| Party | What it does |
|---|---|
| Customer | Searches, books a slot, pays in the app or in cash, confirms the job or reports a problem, reviews |
| Provider | Sends identity papers, sets up services, prices and hours, accepts or declines, moves the job along, tops up or withdraws from a wallet, replies to reviews |
| Admin | Settles reported problems, late cancels and stuck jobs, checks the papers of a provider, matches transfers with a wrong code |
| The app | Shows only the buttons a booking allows, and estimates the price |
| The server | Checks every change again, fixes the price, holds an app payment, takes the fee, writes the notifications |
| The bank | Confirms a payment or a top-up by its transfer code. A button stands in for it in the demo |

</details>

<details class="fold" id="the-bookings-steps" markdown>
<summary>The booking's steps <span class="fold__n">6 states</span></summary>

A booking moves forward one step at a time: no skipping and no going back. Completed is final. Cancelled is final too, unless the customer says the job was done after all.

| State | What it means | Who may move it on |
|---|---|---|
| Requested | Sent by the customer, price fixed; the provider sees their pay; holds no slot yet | The provider accepts or declines; either side may cancel |
| Accepted | The slot is held. A job paid in the app waits for the transfer; a cash job holds its fee in the wallet | The provider sets off, from 2 hours before the start and once an app payment is in; either side may cancel, with a reason |
| On the way | The provider is travelling; the address and phones are open | The provider starts work; either side may cancel, with a reason |
| In progress | Work has started; nobody can cancel | The provider completes it |
| Completed | The provider also sees the price and the fee. App money is paid out when the customer confirms, or after 24 hours; the customer may review | Nobody |
| Cancelled | Stopped before work began. The money is released or refunded, or held for 48 hours if the address was open | The customer, by answering that the job was done |

</details>

<details class="fold" id="the-checks-on-every-change" markdown>
<summary>The checks on every change <span class="fold__n">5 checks</span></summary>

Every change runs the same checks in the same order, and each refusal has a name the app can explain.

| Check | The question it asks | Refused as |
|---|---|---|
| 1 | Does the booking exist? | Not found |
| 2 | Are you a party to it, and is this a step your side may take? | Forbidden |
| 3 | Is your copy current: has the booking moved since you saw it? | Conflict |
| 4 | Is this step legal from the current state? | Invalid move |
| 5 | Is the input complete, for example a reason when cancelling after acceptance? | Validation |

Accept adds 3 more: the identity of the provider must be approved, the time must not clash with another accepted job, and the wallet must cover the fee of a cash job. Setting off adds 2: not earlier than 2 hours before the start, and an app payment must be in.

</details>

## Who comes to the door

A customer opens their home to someone they have never met. So a provider sends 3 pictures: both sides of their identity card, and themselves holding it. An admin compares the face and the name. Until that is approved, nobody can find or book them.

<details class="fold" markdown>
<summary>What could go wrong, and what the app does <span class="fold__n">5 rows</span></summary>

| What could go wrong | What the app does |
|---|---|
| Somebody works under another name | The account name must match the card, and is locked once the papers are sent |
| A blurred picture, or the wrong person | The admin sends it back with a reason, and the provider can try again |
| Electrical or repair work by someone who cannot do it | Those services wait for a certificate or a picture of past work, approved for each kind of work |
| The price changes while the customer is booking | Nothing is booked, and the customer is asked to look at the new price |
| A service changes after it was booked | The booking keeps its name, length and price |

</details>

## When a job is taken outside the app

A provider could accept a job, read the address, cancel, and do it for cash: the app would never see its fee. The customer may even agree to it for a lower price. Hiding the pay is no answer, since a provider has to know it before accepting. So the address and phones open late, every cancel is counted, and the rules do not rely on what either side says.

<details class="fold" markdown>
<summary>What they might try, and what the app does <span class="fold__n">9 rows</span></summary>

| What they might try | What the app does |
|---|---|
| Cancel before the provider sets off, and meet anyway | The customer is refunded, but the cancel counts for the pair, whoever pressed it. The 2nd in 30 days puts both on the list of an admin, who can pause the provider |
| Accept only to get the address | Accepting shows the ward. The street address and phones open when the provider sets off, at most 2 hours before the start |
| Swap phone numbers in the chat after Accept | A number typed in a message is hidden, also spelled out in words or split over several messages. Both numbers show in the booking when the provider sets off |
| Set off, cancel, then do the job for cash | The money stays on hold for 48 hours and the customer is asked: did the provider come and do the job? |
| Both sides say no | The money is released the first time, but the cancel is counted. If the same pair already cancelled a job in the last 30 days, it stays on hold and an admin decides |
| Skip the app next time, with the phone numbers they now have | No cancel to count here, so the app gives a reason to stay: from the 2nd job of the same 2 people the fee is 10%, not 15% |
| The same provider does it with different customers | 3 accepted jobs cancelled in 30 days: hidden from search, and no new jobs until an admin reopens or the 30 days pass |
| Press Complete on a job that is not done | The customer has 24 hours to report a problem. An app payment then stays held until an admin pays the provider or refunds the customer |
| Never press Complete | A job still open 24 hours after its end goes to an admin, who closes it |

So the 2nd cancel of a pair is in front of an admin, and the 3rd cancel of a provider stops new jobs. An honest customer loses nothing: a refund is always in full.

</details>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### The process flows

The 9 main flows, in BPMN 2.0. Read each one left to right: a band is one party, a diamond is one check, and each circle is one way the process ends. Click a diagram to open it over the page, then zoom and drag.

=== "One booking"

    **One booking, from search to review.**

    **When** a customer needs a provider.
    { .when }

    **Ends** completed and reviewed, or declined.
    { .when }

    <div class="wide" markdown>

    [![One booking, in BPMN: the customer searches and sends a request, the system checks, prices and saves it, the provider accepts or declines, the customer pays in the app or later in cash, the provider sets off, the address and phones are released, the provider works and completes, and the customer may write a review](../../images/housing-service-booking-process.svg){ .flow loading=lazy }](../../images/housing-service-booking-process.svg "Open full size")

    </div>

=== "New provider"

    **A new provider is checked.**

    **When** someone signs up to work.
    { .when }

    **Ends** customers can book their services.
    { .when }

    <div class="wide" markdown>

    [![A new provider, in BPMN: they set services, hours and price and send 3 pictures; an admin compares the face and the name, and sends them back with a reason or approves; the mark appears and the name is locked; electrical, plumbing and repair work also needs a certificate or past work, checked by the admin; then the service shows in the search](../../images/housing-service-provider-approval.svg){ .flow loading=lazy }](../../images/housing-service-provider-approval.svg "Open full size")

    </div>

=== "Request"

    **Sending a booking request.**

    **When** Send request is pressed.
    { .when }

    **Ends** saved as Requested and the provider is told, or refused with a named error.
    { .when }

    <div class="wide" markdown>

    [![Sending a booking request, in BPMN: the app checks the form, the server asks six questions in order (own service, at least one hour ahead, within 90 days, provider verified and service still offered, address given, no clash with an accepted job), each with its own refusal, then fixes the price, saves the booking as Requested and tells the provider](../../images/housing-service-booking-create-checks.svg){ .flow loading=lazy }](../../images/housing-service-booking-create-checks.svg "Open full size")

    </div>

=== "Status change"

    **A status button is pressed.**

    **When** any status button is pressed.
    { .when }

    **Ends** the new state is saved and the other side is told, or refused.
    { .when }

    <div class="wide" markdown>

    [![A status change, in BPMN: 7 checks in order (a party to the booking, version still matches, legal step, right person, cancel reason given, not setting off too early or unpaid, no clash with another job), each with its own refusal, then the new state is saved and the other side told](../../images/housing-service-booking-transition-checks.svg){ .flow loading=lazy }](../../images/housing-service-booking-transition-checks.svg "Open full size")

    </div>

=== "App payment"

    **A job paid through the app.**

    **When** the provider has accepted.
    { .when }

    **Ends** the provider is paid, or the customer is refunded in full.
    { .when }

    <div class="wide" markdown>

    [![A job paid through the app, in BPMN: the app shows a QR and a code, the customer transfers, the app holds the money, the provider does the job and then sees the price and the fee; the customer confirms or stays silent for 24 hours and the provider is paid the price minus the fee, or reports a problem and an admin pays the provider or refunds the customer](../../images/housing-service-pay-in-app.svg){ .flow loading=lazy }](../../images/housing-service-pay-in-app.svg "Open full size")

    </div>

=== "Cash job"

    **The wallet on a cash job.**

    **When** the provider accepts a job paid in cash.
    { .when }

    **Ends** the fee is taken on Complete, or released on an early cancel.
    { .when }

    <div class="wide" markdown>

    [![The wallet on a cash job, in BPMN: the server locks the wallet, works out the fee and the usable money; too little refuses the accept and asks for a top-up; otherwise the fee is held, the job is done for cash, and the fee is taken once on completion or released on cancel](../../images/housing-service-wallet-accept-checks.svg){ .flow loading=lazy }](../../images/housing-service-wallet-accept-checks.svg "Open full size")

    </div>

=== "Late cancel"

    **A cancel after the address was opened.**

    **When** either side cancels once the provider has set off.
    { .when }

    **Ends** the fee is taken, or the money is released or refunded.
    { .when }

    <div class="wide" markdown>

    [![A late cancel, in BPMN: the money is held for 48 hours, the cancel is counted and the customer is asked if the job was done; yes counts the booking as completed, pays the provider and takes the fee; no or silence releases or refunds it, unless it is the 2nd for this pair or the 3rd for this provider in 30 days, when an admin decides](../../images/housing-service-late-cancel.svg){ .flow loading=lazy }](../../images/housing-service-late-cancel.svg "Open full size")

    </div>

=== "Search"

    **Who appears in search.**

    **When** the customer opens Search.
    { .when }

    **Ends** up to 30 providers, sorted.
    { .when }

    <div class="wide" markdown>

    [![Provider search, in BPMN: each provider passes five questions (verified and set up, within 20 km, customer inside their area, a chosen skill, the filters) or is left out; the rest are sorted and up to 30 shown](../../images/housing-service-provider-search.svg){ .flow loading=lazy }](../../images/housing-service-provider-search.svg "Open full size")

    </div>

=== "Privacy"

    **Who sees the address and phones.**

    **When** booking details are opened.
    { .when }

    **Ends** the public part only, the customer&#x27;s own address, or full details.
    { .when }

    <div class="wide" markdown>

    [![Release of personal details, in BPMN: someone outside the booking sees nothing; once the provider has set off both sides see the street address and both phones; otherwise the customer sees only their own address and the provider only the ward and province](../../images/housing-service-pii-release.svg){ .flow loading=lazy }](../../images/housing-service-pii-release.svg "Open full size")

    </div>

<details class="fold" id="the-business-rules" markdown>
<summary>The business rules <span class="fold__n">56 rules</span></summary>

<div class="tfilter" data-cols="Area"></div>

| ID | Area | Rule |
|---|---|---|
| BR-01 | Lifecycle | States run requested, accepted, on the way, in progress, completed: no skipping, no going back |
| BR-02 | Lifecycle | Only the provider of the booking may accept, travel, start and complete |
| BR-03 | Lifecycle | While requested, either side may cancel without a reason |
| BR-04 | Lifecycle | While accepted or on the way, cancelling needs a reason |
| BR-05 | Lifecycle | While in progress nobody can cancel |
| BR-06 | Lifecycle | Every change sends the version it saw; an old version is refused |
| BR-07 | Booking | The price is the higher of the package price and the hourly amount, fixed when the request is sent |
| BR-08 | Booking | The end time is the start time plus the length of the service |
| BR-09 | Booking | Book at least 1 hour and at most 90 days ahead |
| BR-10 | Booking | No overlap with a job the provider has accepted |
| BR-11 | Booking | Nobody can book their own service |
| BR-12 | Search | Search shows providers within 20 km whose own area covers the customer |
| BR-13 | Search | Sort by nearest, stars, number of reviews or price |
| BR-14 | Privacy | The public listing shows a shortened name, ward and province only |
| BR-15 | Privacy | The provider sees the street address only from setting off until the job ends |
| BR-16 | Privacy | Both phone numbers show only from setting off until the job ends |
| BR-17 | Reviews | Only the customer of a completed booking may review it, once, after saying that the job is done |
| BR-18 | Reviews | The score is the average of the stars, worked out again on every review |
| BR-19 | Reviews | The provider and the author may reply; any signed-in user may like |
| BR-20 | Editing | The customer may change time, address and note only while the booking is requested |
| BR-21 | Messages | Only the server writes notifications, with 1 unread per chat |
| BR-22 | Messages | Each person chooses in-app, push or email |
| BR-23 | Messages | Message any provider, or anyone you share a booking with |
| BR-24 | Money | The customer chooses when booking: pay through the app, or cash to the provider when the job is done |
| BR-25 | Money | A provider may accept a cash job only when the wallet covers its fee; a job paid in the app needs no wallet money |
| BR-26 | Money | The fee is 15% of the fixed price, or 10% for a returning customer, fixed at booking and taken once: from the wallet for a cash job, from the held money for an app payment |
| BR-27 | Money | A top-up is 50,000 to 5,000,000 đ, with a one-off code valid for 24 hours |
| BR-28 | Money | Only the message from the bank can credit a wallet, once per transfer |
| BR-29 | Money | The balance is the sum of the wallet entries, never a stored number |
| BR-30 | Money | Only a person with a provider profile has a wallet |
| BR-31 | Money | The provider sees their own pay from the request on. The price and the fee show after the job is completed, and the customer never sees the fee |
| BR-32 | Lifecycle | The provider can set off from 2 hours before the start, not earlier |
| BR-33 | Late cancel | A cancel after setting off holds the money for 48 hours (the fee of a cash job, the price of an app payment) and asks the customer if the job was done |
| BR-34 | Late cancel | Yes: the booking counts as completed, the fee is taken once, an app payment goes to the provider and the customer may review |
| BR-35 | Late cancel | No, or no answer in 48 hours: the fee is released or the customer refunded, unless BR-36 applies |
| BR-36 | Late cancel | A late cancel by a pair that already cancelled a job, or the 3rd cancel by the provider, in 30 days: a no does not release the money, an admin decides; an app payment is still refunded in full |
| BR-37 | Late cancel | 3 accepted jobs cancelled by the provider in 30 days: hidden from search and no new jobs until an admin reopens or the 30 days pass. A job the customer never paid does not count |
| BR-38 | Admin | A job still open 24 hours after its end is closed by an admin: done, or cancelled |
| BR-39 | Admin | A transfer with a wrong or expired code is matched to a top-up and credited, or sent back |
| BR-40 | Verified providers | A provider sends both sides of their identity card and a picture holding it. The Verified mark appears once an admin has compared the face and the name, and the name is then locked |
| BR-41 | Admin | An admin sees no street address and no phone number, and every decision is logged |
| BR-42 | Privacy | A phone number typed in a chat is hidden until the provider sets off; in a note, a cancel reason or a review it is always hidden |
| BR-43 | App payment | The customer transfers after the provider accepts, with a QR and a one-off code; until the bank confirms, the provider cannot set off |
| BR-44 | App payment | The app holds the money and pays it out, minus the fee, when the customer confirms, or 24 hours after completion |
| BR-45 | App payment | Within those 24 hours the customer may report a problem; the money stays held until an admin pays the provider or refunds the customer in full |
| BR-46 | App payment | Cancelled before the provider sets off: the customer is refunded in full at once |
| BR-47 | Privacy | Before the job is completed the provider sees only their own pay: no price, fee or sum on hold, not even in the data sent to the app |
| BR-48 | Money | A provider may withdraw from 50,000 đ, but the fees held for cash jobs must stay in the wallet |
| BR-49 | Money | From the 2nd job of the same customer with the same provider the fee is 10%: the earlier job was completed and not refunded |
| BR-50 | Late cancel | The same 2 people cancel 2 accepted jobs in 30 days, whoever pressed it and however early: an admin sees the pair and lets it go or pauses the provider |
| BR-51 | Verified providers | Papers sent back carry a reason, and the provider may send again |
| BR-52 | Verified providers | A provider can be found and booked, and can accept a job, only with an approved identity; to be listed they also need an area, hours, an hourly rate and 1 service on show |
| BR-53 | Verified providers | A provider adds, changes and hides their own services: at most 20, each with its own name, 30 minutes to 8 hours long |
| BR-54 | Verified providers | Electrical, plumbing and repair services show only after an admin has approved a certificate or a picture of past work |
| BR-55 | Verified providers | A changed service counts for later bookings only; a booking keeps the name, length and price it was made with |
| BR-56 | Verified providers | The price changed or the service was hidden while the customer had the form open: nothing is booked |

</details>

## Download

The pack holds the use cases, every rule with the function that enforces it, and the open questions. The test cases follow the same 56 rules. The zip has all 16 diagrams as PNG pictures.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Home-Service-BA-Pack.xlsx" download>Download the business analysis pack (.xlsx)</a><a class="btn btn--solid" href="../../../downloads/Home-Service-Test-Case.xlsx" download>Download the test cases (.xlsx)</a><a class="btn btn--solid" href="../../../downloads/Home-Service-BA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../engineering/">System development</a></div>
