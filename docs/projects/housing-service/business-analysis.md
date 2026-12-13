---
title: Business analysis · Home-service marketplace
tags:
  - Home-service marketplace
  - ITBA
---

<p class="crumb"><a href="../">Home-service marketplace</a></p>

# Business analysis

<p class="lede">What can happen to a booking, and who is allowed to make it happen?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

A booking passes between two people who do not know each other: the customer who asks and the provider who does the work. Each step changes who may do what, who is told, and who may see a phone number or an address.

I read the rules out of the code as it stands, wrote each one down with the function that enforces it, and listed every case the code does not answer yet as an open question.

<div class="facts">
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">states a booking can be in, with who may press what in each</div></div>
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">checks every change runs, in a fixed order</div></div>
  <div class="fact"><div class="fact__num">31</div><div class="fact__label">business rules, each naming the function that enforces it</div></div>
  <div class="fact"><div class="fact__num">17</div><div class="fact__label">open questions, each with a proposal</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I analysed it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Who takes part</strong>Each party's job, and what it may not do.</div>
  <div><span class="chain__n">2</span><strong>The booking's steps</strong>Each state, and who may move it on.</div>
  <div><span class="chain__n">3</span><strong>The checks</strong>Why a press is refused, in one order.</div>
  <div><span class="chain__n">4</span><strong>Business rules</strong>One line each, traced to the code.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Open questions</strong>What the code does not decide yet.</div>
</div>

### Who takes part

| Party | What it does | What it may not do |
|---|---|---|
| Customer | Searches, books a slot, follows the job, pays the provider in cash, reviews | See the app's fee, or book their own service |
| Provider | Accepts or declines, moves the job along, tops up a wallet, replies to reviews | Change the price, or credit their own wallet |
| The app | Shows only the buttons a booking allows, and estimates the price | Write a booking directly: every change goes through the server |
| The server | Checks every change again, fixes the price, takes the fee, writes the notifications | Hold the customer's money |
| The bank | Confirms a wallet top-up by its transfer code (not connected yet: a button stands in for it in the demo) | Credit the same transfer twice |

### The booking's steps

A booking moves forward one step at a time: no skipping and no going back. Completed and cancelled are final.

| State | What it means | Who may move it on |
|---|---|---|
| Requested | Sent by the customer, price fixed; holds no slot yet | The provider accepts or declines; either side may cancel |
| Accepted | The slot is held and the fee is held against the wallet | The provider starts travelling; either side may cancel, with a reason |
| On the way | The provider is travelling to the customer | The provider starts work; either side may cancel, with a reason |
| In progress | Work has started; nobody can cancel | The provider completes it |
| Completed | The fee leaves the wallet; the customer may review | Nobody |
| Cancelled | Stopped before work began; no fee | Nobody |

### The checks on every change

Every change runs the same checks in the same order, and each refusal has a name the app can explain.

| Check | The question it asks | Refused as |
|---|---|---|
| 1 | Does the booking exist? | Not found |
| 2 | Are you a party to it, and is this a step your side may take? | Forbidden |
| 3 | Is your copy current: has the booking moved since you saw it? | Conflict |
| 4 | Is this step legal from the current state? | Invalid move |
| 5 | Is the input complete, for example a reason when cancelling after acceptance? | Validation |

Accept adds two more: the time must not clash with another accepted job, and the wallet must cover the fee.

**Each check is drawn step by step** in [the process flows](#the-process-flows) below.

### Business rules and open questions

A **business rule** is one sentence the system must always obey, with the function in the code that enforces it. An **open question** is a case the code does not answer yet, written with why it matters and a proposal.

| Group | What it covers | Rules |
|---|---|---|
| Lifecycle and booking | States, price, time slots, conflicts | BR-01 to 11 |
| Search, privacy, reviews | Who appears, what is public, who may review | BR-12 to 19 |
| Editing, notifications, chat | What can change, who is told, who may message | BR-20 to 23 |
| Money and the wallet | Cash, the fee, top-ups, the balance | BR-24 to 31 |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### The process flows

One diagram per process: what is checked, in which order, and how it ends. Click a diagram to open it over the page, then zoom and drag.

<div class="cards cards--diagrams">
  <a class="card" href="../../../images/housing-service-booking-process.svg" title="Open full size"><img src="../../../images/housing-service-booking-process.svg" alt="One booking from search to review: who does each step, customer, provider and server" loading="lazy"><span class="card__title">1. One booking, from search to review</span><span class="card__text"><b>When:</b> a customer needs a provider. <b>Ends:</b> completed and reviewed, or declined.</span></a>
  <a class="card" href="../../../images/housing-service-booking-create-checks.svg" title="Open full size"><img src="../../../images/housing-service-booking-create-checks.svg" alt="Checks when a booking request is sent: own service, notice, slot clash, then saved as Requested or refused with a named error" loading="lazy"><span class="card__title">2. Sending a booking request</span><span class="card__text"><b>When:</b> Send request is pressed. <b>Ends:</b> saved as Requested and the provider is told, or refused with a named error.</span></a>
  <a class="card" href="../../../images/housing-service-booking-slots.svg" title="Open full size"><img src="../../../images/housing-service-booking-slots.svg" alt="Free slots: half-hour starts inside working hours, at least one hour ahead, skipping accepted jobs" loading="lazy"><span class="card__title">3. Which times are offered</span><span class="card__text"><b>When:</b> the customer picks a day. <b>Ends:</b> each 30-minute slot is shown or hidden.</span></a>
  <a class="card" href="../../../images/housing-service-booking-quote.svg" title="Open full size"><img src="../../../images/housing-service-booking-quote.svg" alt="Quote: the higher of the package price and the hourly rate times the duration, rounded to 1,000 đ" loading="lazy"><span class="card__title">4. How the price is set</span><span class="card__text"><b>When:</b> a service and a time are picked. <b>Ends:</b> the fixed price is the package price or the hourly amount.</span></a>
  <a class="card" href="../../../images/housing-service-booking-edit-checks.svg" title="Open full size"><img src="../../../images/housing-service-booking-edit-checks.svg" alt="Checks when a customer edits a requested booking: time, address and note" loading="lazy"><span class="card__title">5. Customer edits a booking</span><span class="card__text"><b>When:</b> Save changes is pressed while Requested. <b>Ends:</b> saved and the provider is told, or refused.</span></a>
  <a class="card" href="../../../images/housing-service-booking-transition-checks.svg" title="Open full size"><img src="../../../images/housing-service-booking-transition-checks.svg" alt="The five checks on a state change: not found, forbidden, conflict, invalid move, validation" loading="lazy"><span class="card__title">6. A status button is pressed</span><span class="card__text"><b>When:</b> any status button is pressed. <b>Ends:</b> the new state is saved and the other side is told, or refused.</span></a>
  <a class="card" href="../../../images/housing-service-wallet-accept-checks.svg" title="Open full size"><img src="../../../images/housing-service-wallet-accept-checks.svg" alt="Wallet on Accept and on Complete: usable money must cover the fee; the fee is taken once on completion" loading="lazy"><span class="card__title">7. The wallet on accept and complete</span><span class="card__text"><b>When:</b> the provider presses Accept. <b>Ends:</b> the fee is taken on Complete, or released on cancel.</span></a>
  <a class="card" href="../../../images/housing-service-provider-search.svg" title="Open full size"><img src="../../../images/housing-service-provider-search.svg" alt="Provider search: role, distance, service radius, skills and filters, then sorting" loading="lazy"><span class="card__title">8. Who appears in search</span><span class="card__text"><b>When:</b> the customer opens Search. <b>Ends:</b> up to 30 providers, sorted.</span></a>
  <a class="card" href="../../../images/housing-service-pii-release.svg" title="Open full size"><img src="../../../images/housing-service-pii-release.svg" alt="Release of personal details: the public part, the customer&#x27;s own address, or full details while the job is live" loading="lazy"><span class="card__title">9. Who sees the address and phones</span><span class="card__text"><b>When:</b> booking details are opened. <b>Ends:</b> the public part only, the customer&#x27;s own address, or full details.</span></a>
  <a class="card" href="../../../images/housing-service-review-checks.svg" title="Open full size"><img src="../../../images/housing-service-review-checks.svg" alt="Review checks: only the customer of a completed booking, once, 1 to 5 stars" loading="lazy"><span class="card__title">10. Writing a review</span><span class="card__text"><b>When:</b> Send review is pressed. <b>Ends:</b> the review is saved and the score recalculated, or refused.</span></a>
</div>

### Who uses the app, and for what

**Shows:** what customers and providers use the app for. Both are signed-in users, so they share the cases in the bottom row; one person can hold both roles. The diagram is wide: scroll sideways, or click it to open it over the page.

<div class="wide" markdown>

[![Use cases: the customer and the provider, both signed-in users, and the cases each starts, from finding a provider to topping up the wallet](../../images/housing-service-use-cases.svg){ .flow loading=lazy }](../../images/housing-service-use-cases.svg "Open full size")

</div>

### The sequences

In what order the parts call each other, for three requests.

=== "Create a booking"

    **When:** the customer sends a request. **Ends:** the booking is saved and the provider is told, or refused.

    <div class="wide" markdown>

    [![Sequence: create a booking, from the app through the rules layer to the database function, the trigger and the provider's notification](../../images/housing-service-seq-create-booking.svg){ .flow loading=lazy }](../../images/housing-service-seq-create-booking.svg "Open full size")

    </div>

=== "Chat"

    **When:** a message is sent. **Ends:** the other person sees it live, with one unread notification per chat.

    <div class="wide" markdown>

    [![Sequence: chat, a message saved, the live update to the other person and the merged notification](../../images/housing-service-seq-chat.svg){ .flow loading=lazy }](../../images/housing-service-seq-chat.svg "Open full size")

    </div>

=== "Wallet top-up"

    **When:** a provider asks to top up. **Ends:** the bank's message credits the wallet once, or the code expires.

    <div class="wide" markdown>

    [![Sequence: wallet top-up, a one-off code, the bank transfer, the payment notice and the single credit](../../images/housing-service-seq-wallet-topup.svg){ .flow loading=lazy }](../../images/housing-service-seq-wallet-topup.svg "Open full size")

    </div>


<details class="fold" markdown>
<summary>Business rules: lifecycle and booking <span class="fold__n">BR-01 to 11</span></summary>

| ID | Rule |
|---|---|
| BR-01 | States run requested, accepted, on the way, in progress, completed. No skipping, no going back. Completed and cancelled are final |
| BR-02 | Only the booking's provider may accept, start travelling, start work and complete |
| BR-03 | While requested, either side may cancel with no reason. A provider cancelling here is declining |
| BR-04 | While accepted or on the way, either side may cancel but must give a reason of at least 3 characters |
| BR-05 | While in progress nobody can cancel; only completion is left |
| BR-06 | Every change sends the version it saw. A mismatch returns a conflict and the app reloads. Every step records from, to, who, when and why |
| BR-07 | Price is the higher of the package price and the hourly rate times minutes over 60, rounded to 1,000 đ. The app estimates; the server recalculates on saving. The price is fixed when the request is sent |
| BR-08 | End time is start time plus the service's duration. The customer does not pick it |
| BR-09 | Book at least 1 hour ahead and at most 90 days ahead |
| BR-10 | No overlap with the provider's accepted, travelling or in-progress jobs. Checked on booking, on editing the time and on accepting. A request still waiting holds no slot |
| BR-11 | You cannot book your own service |

</details>

<details class="fold" markdown>
<summary>Business rules: search, privacy, reviews <span class="fold__n">BR-12 to 19</span></summary>

| ID | Rule |
|---|---|
| BR-12 | Search returns people with the provider role, within 20 km of the search point (the server caps at 100 km), whose own service radius covers the customer, with at least one chosen skill, passing the filters |
| BR-13 | Sort by nearest, rating, number of reviews or price; ties go to the nearer. At most 30 per request (the server caps at 50) |
| BR-14 | Public data: a shortened name, ward, province, a position rounded to about 1 km. No phone, email or street number |
| BR-15 | A provider sees the street address only while the booking is accepted, on the way or in progress |
| BR-16 | The two phone numbers show to both sides only in those same states. A customer always sees their own address |
| BR-17 | Only the customer of a completed booking may review it: once, 1 to 5 stars, a comment of 1,000 characters or fewer |
| BR-18 | A provider's score is the average of stars to one decimal and the count, recalculated on every review |
| BR-19 | The provider and the author may reply under a review. Any signed-in user may like it; pressing again removes the like |

</details>

<details class="fold" markdown>
<summary>When personal details are released <span class="fold__n">4 rows</span></summary>

| Detail | Public listing | Requested | Accepted to in progress | Completed or cancelled |
|---|---|---|---|---|
| Provider's name | Shortened | Shortened | Shortened | Shortened |
| Area | Ward and province, position rounded to about 1 km | Same | Same | Same |
| Customer's street address | Hidden | Hidden from the provider | Shown to the provider | Hidden again |
| Both phone numbers | Hidden | Hidden | Shown to both | Hidden again |

</details>

<details class="fold" markdown>
<summary>Business rules: editing, notifications, chat <span class="fold__n">BR-20 to 23</span></summary>

| ID | Rule |
|---|---|
| BR-20 | A customer may edit time, address and note only while the booking is requested. The provider is then told the booking was updated |
| BR-21 | Only server triggers create notifications. Each conversation has at most one unread message notification per person. Opening the chat marks it read |
| BR-22 | Channels: with notifications off or "in-app only", no push and no email. By default, push for every event. Email on accepted, completed and cancelled, or on every event if the user chose email. A chat message never sends an email |
| BR-23 | You may message any provider, or anyone you share a booking with |

</details>

<details class="fold" markdown>
<summary>Notifications by event <span class="fold__n">8 rows</span></summary>

| Event | Who is told | Title |
|---|---|---|
| Customer sends a request | Provider | New booking request |
| Customer edits the booking | Provider | The customer updated the booking |
| Accepted | Customer | Your booking is confirmed |
| On the way | Customer | Your provider is on the way |
| In progress | Customer | Work has started |
| Completed | Customer | The job is complete |
| Cancelled | The side that did not cancel | The booking was cancelled |
| New message | The other person in the chat | The sender's shortened name |

The body is the service and the ward. It never carries an address or a phone number.

</details>

<details class="fold" markdown>
<summary>Business rules: money and the wallet <span class="fold__n">BR-24 to 31</span></summary>

| ID | Rule |
|---|---|
| BR-24 | The customer pays the provider the fixed price in cash when the work is done. The app takes no money from the customer |
| BR-25 | A provider may accept only when usable money (balance minus fees held for other jobs accepted, on the way or in progress) covers this job's fee. Two accepts at once are queued, locked per provider |
| BR-26 | The fee is 15% of the fixed price, rounded to 1,000 đ, taken exactly once when the booking becomes completed. A cancelled booking pays nothing and its held fee is released |
| BR-27 | A top-up is 50,000 to 5,000,000 đ in whole thousands; at most 5 waiting at once; a code of two letters and six characters with no look-alike characters; valid 24 hours |
| BR-28 | Only the bank's message can credit money: the code must exist, be in date and not already credited. The amount credited is the amount received. The bank reference is unique, so a repeated message does not credit twice |
| BR-29 | The balance is not stored: it is the sum of the wallet's entries. The app can read the wallet and create a top-up request; it cannot write an entry |
| BR-30 | Only a person with a provider profile has a wallet |
| BR-31 | The fee is shown to providers only. A customer never sees the fee or the percentage on any screen and cannot call the fee calculation |

</details>

<details class="fold" markdown>
<summary>Open questions <span class="fold__n">17 rows</span></summary>

| ID | Gap | Why it matters | Proposal |
|---|---|---|---|
| Q-01 | Surcharges, materials and tax are not modelled | The price in the app may differ from what is paid | Extras must be approved by the customer in the app |
| Q-02 | The provider marks the job complete; the customer does not confirm | Completing early still opens reviews and counts as a job done | A customer confirmation, or a complaint window |
| Q-03 | No cancel while in progress, and no dispute process | A job abandoned halfway is stuck | Define disputes and support |
| Q-04 | Working hours are filtered by the app only | The rule is not yet enforced where it counts | Check hours in the database on create and edit |
| Q-05 | Free slots use the device's clock; the server uses UTC | A user in another time zone sees shifted times | Fix the zone to Vietnam's when working out slots |
| Q-06 | A review cannot be edited or deleted; providers cannot review customers | A mistaken rating is permanent | Open: allow an edit window, or not |
| Q-07 | Any signed-in user can see when a provider is busy, times only | Low risk, but it shows a working pattern | Accept, or return it only during booking |
| Q-08 | An edit reuses the "new request" event | A push may look like a new request; reports over-count requests | A separate "updated" event |
| Q-09 | Sign-in is needed before searching | A new customer cannot browse first | Open: let visitors browse first, or not |
| Q-10 | Any provider can be messaged before a booking exists | Providers could be spammed | Limit new chats per day, or add a block button |
| Q-11 | The search point is fixed in one city | A customer elsewhere sees nobody | Use the saved address, then GPS |
| Q-12 | Editing a provider's profile, rate and hours has logic but no screen | A new provider cannot set their own price | First on the build list |
| Q-13 | No bank connection yet | Outside the demo, a top-up does not arrive by itself | A server function that verifies the bank's signature and confirms the top-up |
| Q-14 | A transfer with a wrong or expired code waits for staff, and there is no staff screen; no withdrawal or refund of a balance | A provider's money could sit unhandled | A reconciliation screen and a refund process |
| Q-15 | Nothing moves an old top-up from waiting to expired | Reports still show it as waiting | A scheduled job, or drop the state and use the expiry time |
| Q-16 | The fee is taken only when the provider presses Complete | A provider could avoid pressing it | Customer confirmation, or automatic completion after a set time |
| Q-17 | A provider who cancels after accepting loses nothing | Accept many, drop some; the customer loses time | Open: a cancellation fee or a reputation penalty |

</details>

## Download

The pack also has the use cases, the booking states, the checks and every business rule with the function that enforces it, in one table each. The diagrams come as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Home-Service-BA-Pack.xlsx" download>Download the business analysis pack (.xlsx)</a><a class="btn" href="../../../downloads/Home-Service-BA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../engineering/">System development</a><a href="../qa/">Quality assurance (QA)</a></div>
