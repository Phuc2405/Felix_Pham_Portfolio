---
title: Business analysis · Home-service marketplace
---

<p class="crumb"><a href="../">Home-service marketplace</a></p>

# Business analysis

<p class="lede">What can happen to a booking, and who is allowed to make it happen?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-went-about-it"><b>Level 2</b><strong>How I went about it</strong>Lifecycle, who may press what, the checks</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>31 rules, notifications, diagrams, open questions</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

I modelled the booking as a state machine: requested, accepted, on the way, in progress, completed or cancelled, with a named check on every move. That made the business rules and the tests line up one to one.

A customer's phone number and address go to the provider only at the step that needs them.

<div class="facts">
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">states, with a table of who may press what in each</div></div>
  <div class="fact"><div class="fact__num">31</div><div class="fact__label">business rules, each naming the function that enforces it</div></div>
  <div class="fact"><div class="fact__num">26</div><div class="fact__label">diagrams, each answering one question</div></div>
  <div class="fact"><div class="fact__num">17</div><div class="fact__label">risks and open questions found while drawing</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I went about it

Everything here is read out of the code as it stands: the domain layer and the database migrations. I added no requirement of my own. Where the code could not answer a question, it went into the open questions list.

### The lifecycle

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requested</strong>Waiting for the provider.</div>
  <div><span class="chain__n">2</span><strong>Accepted</strong>The slot is now held.</div>
  <div><span class="chain__n">3</span><strong>On the way</strong></div>
  <div><span class="chain__n">4</span><strong>In progress</strong></div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Completed</strong>Final.</div>
</div>

No skipping and no going back. Cancelled is the other final state, reachable from the first three.

### Who may press what

| State | The booking's provider | The booking's customer |
|---|---|---|
| Requested | Accept · Cancel, which means decline | Cancel · Edit time, address, note |
| Accepted | Start travelling · Cancel with a reason | Cancel with a reason |
| On the way | Start work · Cancel with a reason | Cancel with a reason |
| In progress | Complete | — |
| Completed | Reply to the review | Write a review, once |
| Cancelled | — | — |

### Why a press is refused

Every change runs the same checks in the same order, and each failure has a name the app can explain.

<div class="chain">
  <div><span class="chain__n">Not found</span><strong>Does the booking exist?</strong></div>
  <div><span class="chain__n">Forbidden</span><strong>Are you a party to it?</strong>And is this a step your side may take?</div>
  <div><span class="chain__n">Conflict</span><strong>Is your copy current?</strong>The version you saw must still be the version stored.</div>
  <div><span class="chain__n">Invalid move</span><strong>Is the step legal from this state?</strong></div>
  <div class="chain--end"><span class="chain__n">Validation</span><strong>Is the input complete?</strong>A cancel after acceptance needs a reason of three characters or more.</div>
</div>

On Accept there are two more: the time must not clash with another accepted job, and the wallet must cover the fee.

### When personal details are released

| Detail | Public listing | Requested | Accepted to in progress | Completed or cancelled |
|---|---|---|---|---|
| Provider's name | Shortened | Shortened | Shortened | Shortened |
| Area | Ward and province, position rounded to about 1 km | Same | Same | Same |
| Customer's street address | Hidden | Hidden from the provider | Shown to the provider | Hidden again |
| Both phone numbers | Hidden | Hidden | Shown to both | Hidden again |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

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
<summary>Business rules: editing, notifications, chat <span class="fold__n">BR-20 to 23</span></summary>

| ID | Rule |
|---|---|
| BR-20 | A customer may edit time, address and note only while the booking is requested. The provider is then told the booking was updated |
| BR-21 | Only server triggers create notifications. Each conversation has at most one unread message notification per person. Opening the chat marks it read |
| BR-22 | Channels: with notifications off or "in-app only", no push and no email. By default, push for every event. Email on accepted, completed and cancelled, or on every event if the user chose email. A chat message never sends an email |
| BR-23 | You may message any provider, or anyone you share a booking with |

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
<summary>Diagrams and the question each answers <span class="fold__n">26</span></summary>

| # | Diagram | Question it answers |
|---|---|---|
| 01 | Booking lifecycle, state | Which states exist and who presses what to move? |
| 02 | Checks on a state change, flowchart | A press was refused: why? |
| 03 | Quote, flowchart | How is the price worked out? |
| 04 | Checks on booking, flowchart | A request was refused: why? |
| 05 | Free slots, flowchart | Which times are offered? |
| 06 | One appointment, BPMN | From search to review, who does which step? |
| 07 | Use cases | What do customers and providers use the app for? |
| 08 | Sequence: create a booking | In what order do the parts call each other? |
| 09 | Sequence: chat | How do a message and its notification travel? |
| 10 | Provider search, flowchart | Which providers appear in the list? |
| 11 | Release of personal details, flowchart | Who sees the street and phone, and when? |
| 12 | Notifications, data flow | Where does a notification go, by which channel? |
| 13 | Reviews, flowchart | When may a review be written? |
| 14 | Editing a booking, flowchart | When can it be edited, and what? |
| 15 to 17 | Data model, entity diagrams | What is stored and how is it related? |
| 18 | Architecture | What parts make up the system? |
| 19 | Money, data flow | Where do cash, top-ups and the fee travel? |
| 20 | Sequence: top-up | How do app, server and bank call each other? |
| 21 | Wallet on accept and on completion, flowchart | Why was Accept refused? When is the fee taken? |
| 22 | Top-up lifecycle, state | Which states does a top-up have? |
| 23 | Wallet data, entity diagram | What does the wallet store? How is the balance derived? |
| 24 | Customer user flow | Which screens does a customer pass through? |
| 25 | Provider user flow | And a provider, including when the wallet is short? |
| 26 | Product map, tree | Which features exist, and which are not usable yet? |

Each is generated from a small specification file and also saved as a draw.io file, so I can change it by hand.

</details>

<details class="fold" markdown>
<summary>Risks and gaps found while drawing <span class="fold__n">17 rows</span></summary>

Drawing a rule is the fastest way to find the case nobody decided.

| ID | Gap | Why it matters | Proposal |
|---|---|---|---|
| Q-01 | Surcharges, materials and tax are not modelled | The price in the app may differ from what is paid | Extras must be approved by the customer in the app |
| Q-02 | The provider marks the job complete; the customer does not confirm | Completing early still opens reviews and counts as a job done | A customer confirmation, or a complaint window |
| Q-03 | No cancel while in progress, and no dispute process | A job abandoned halfway is stuck | Define disputes and support |
| Q-04 | Working hours are filtered by the app only | The rule is not yet enforced where it counts | Check hours in the database on create and edit |
| Q-05 | Free slots use the device's clock; the server uses UTC | A user in another time zone sees shifted times | Fix the zone to Vietnam's when working out slots |
| Q-06 | A review cannot be edited or deleted; providers cannot review customers | A mistaken rating is permanent | For the owner |
| Q-07 | Any signed-in user can see when a provider is busy, times only | Low risk, but it shows a working pattern | Accept, or return it only during booking |
| Q-08 | An edit reuses the "new request" event | A push may look like a new request; reports over-count requests | A separate "updated" event |
| Q-09 | Sign-in is needed before searching | A new customer cannot browse first | For the owner |
| Q-10 | Any provider can be messaged before a booking exists | Providers could be spammed | Limit new chats per day, or add a block button |
| Q-11 | The search point is fixed in one city | A customer elsewhere sees nobody | Use the saved address, then GPS |
| Q-12 | Editing a provider's profile, rate and hours has logic but no screen | A new provider cannot set their own price | First on the build list |
| Q-13 | No bank connection yet | Outside the demo, a top-up does not arrive by itself | A server function that verifies the bank's signature and confirms the top-up |
| Q-14 | A transfer with a wrong or expired code waits for staff, and there is no staff screen; no withdrawal or refund of a balance | A provider's money could sit unhandled | A reconciliation screen and a refund process |
| Q-15 | Nothing moves an old top-up from waiting to expired | Reports still show it as waiting | A scheduled job, or drop the state and use the expiry time |
| Q-16 | The fee is taken only when the provider presses Complete | A provider could avoid pressing it | Customer confirmation, or automatic completion after a set time |
| Q-17 | A provider who cancels after accepting loses nothing | Accept many, drop some; the customer loses time | For the owner: a cancellation fee or a reputation penalty? |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../engineering/">Engineering</a></div>
