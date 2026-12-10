---
title: Product · Home-service marketplace
---

<p class="crumb"><a href="../">Home-service marketplace</a></p>

# Product

<p class="lede">How does the app get paid when customers pay in cash?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-went-about-it"><b>Level 2</b><strong>How I went about it</strong>Positioning, money flow, honesty labels</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Strengths, trust claims, assumptions, pitch</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Payment stays in cash for now, with online deposits left for later. Providers top up a wallet instead: the fee comes out when a job is completed, and a provider whose wallet runs short cannot take new jobs.

I turned this into a positioning note, a messaging guide and a short pitch for possible partners. Every claim in them carries a label saying how I know it.

<div class="facts">
  <div class="fact"><div class="fact__num">15%</div><div class="fact__label">proposed fee on the fixed price, taken once at completion</div></div>
  <div class="fact"><div class="fact__num">9</div><div class="fact__label">strengths, each with its evidence and a label</div></div>
  <div class="fact"><div class="fact__num">4</div><div class="fact__label">assumptions written down with a cheap way to test each</div></div>
  <div class="fact"><div class="fact__num">14</div><div class="fact__label">slides in the pitch, with real screens from the demo</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I went about it

### Positioning

> For **city households that need someone to work in their home**, this is the **booking app with a price fixed up front, where the app holds the price and the fee to account**. Unlike **asking around or posting in a neighbourhood group**, the customer sees the price, real reviews and the state of the job before and during the work. A provider cannot change the price alone, and nobody can simply declare that money was paid.

| Who | The job to be done | What worries them |
|---|---|---|
| Customer: a household in a city | Find someone nearby to clean or repair, at a set time | A stranger in the home; the price creeping up at the end; nobody turning up |
| Provider: self-employed, paid by the hour | More customers nearby, a clear schedule, paid in full | No-shows; haggling; no reputation to be trusted on |

Both rows are assumptions. Nobody has been interviewed yet, and the document says so on its first line.

### The money model I chose

<div class="chain">
  <div><span class="chain__n">1</span><strong>Customer books</strong>Sees the fixed price and "pay cash when the job is done".</div>
  <div><span class="chain__n">2</span><strong>Provider accepts</strong>Only if the wallet covers this job's fee, on top of fees held for jobs under way.</div>
  <div><span class="chain__n">3</span><strong>Provider tops up</strong>By bank transfer with a one-off code. The money appears when the bank confirms a match.</div>
  <div><span class="chain__n">4</span><strong>Job completed</strong>The server deducts 15% of the fixed price. Once per booking.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Wallet low</strong>No new jobs until it is topped up, as with cash rides in ride-hailing.</div>
</div>

Why this and not online payment first: it matches the habit of paying cash, the app never holds a customer's money, and the fee is worked out on the price the system fixed instead of an amount a provider reports.

### Three labels on every claim

| Label | Meaning | May be said in public |
|---|---|---|
| Measured | A test or a number proves it | Yes |
| Observed | I have seen it run in the app | Yes |
| Assumed | Not checked yet | No |

Anything not built is written as "coming" or left out. It is never described as if it runs.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Strengths already in the app <span class="fold__n">9 rows</span></summary>

| # | Strength | Why it matters | Label |
|---|---|---|---|
| S1 | The price is fixed before booking: the server works it out from the provider's rate and the service's duration; the app does not send a price | The customer is not pushed up; a provider cannot lower the price to dodge the fee | Measured |
| S2 | Every step of a booking is checked twice, in the app and in the database | No skipped steps; nobody presses another person's step | Measured |
| S3 | Home address and phone numbers stay hidden until a provider accepts | Easier to book; a stranger does not see the address | Observed |
| S4 | Reviews come only from completed bookings; the provider can reply; work history is shown | Reviews are hard to fake; good providers earn a real reputation | Measured |
| S5 | Chat and notifications for each booking, updated live | No need to move to another messaging app | Observed |
| S6 | A provider wallet: cash to the provider, the fee from the wallet at completion, no new jobs when short | The app earns its fee without holding the customer's money | Measured in the demo; the database part has not run on a live server |
| S7 | Nobody credits their own wallet: top-up by a one-off transfer code, credited only by the payment server | Stops false claims of payment | Measured as a design; the bank connection is not built |
| S8 | Made for Vietnam: 34 provinces and 3,321 wards from the official list, VND, 24-hour time | Addresses follow the new two-level system | Measured |
| S9 | Each customer sees providers in their area, with distance, filtered by skill, rating and reviews | The nearest suitable person is found quickly | Measured |

</details>

<details class="fold" markdown>
<summary>Why a customer can feel safe: said against built <span class="fold__n">5 rows</span></summary>

| What we would say | Built? |
|---|---|
| Providers carry a "verified" badge | The badge and a verification status exist. The process behind it (identity document, background, skills check) does not, and the owner has to decide it |
| Address and phone open only when a provider accepts | <span class="st st--ok">Yes</span> |
| Reviews come from people who booked | <span class="st st--ok">Yes</span> |
| The price does not rise after the work | <span class="st st--ok">Yes, the price is fixed.</span> Extras approved by the customer in the app: <span class="st st--wait">not built</span> |
| Warranty, complaints, support | <span class="st st--no">Not built</span> |

</details>

<details class="fold" markdown>
<summary>How it differs <span class="fold__n">3 rows</span></summary>

| Compared with | How that works | Where this differs | Label |
|---|---|---|---|
| Asking around, neighbourhood groups | Messages, a spoken price, no history | Price fixed in the app; a state for every step; real reviews; address hidden until accepted | Assumed: customers not asked yet |
| Calling a known provider directly next time | Fast, with no backing if something goes wrong | Rebook the same provider in the app, and cover for in-app jobs only. Both planned | Assumed |
| Other home-help apps | Not compared; their flows not tried | A competitor analysis comes before any public claim of difference | — |

</details>

<details class="fold" markdown>
<summary>Assumptions to test <span class="fold__n">4 rows</span></summary>

| Assumption | Cheapest test |
|---|---|
| Customers worry most about the price creeping up and a stranger in the home | Ask five people who have hired someone |
| Providers will top up in advance, as ride-hailing drivers do | Ask three to five providers; propose a minimum top-up |
| Providers accept a 15% fee | The owner decides, after comparing common fee levels |
| Regular customers will call the provider directly to skip the app | Track in-app rebooking once "book this provider again" exists |

</details>

<details class="fold" markdown>
<summary>Messaging guide <span class="fold__n">pillars and limits</span></summary>

**Main line.** Book help at home at a price fixed up front; the app holds the price and the fee to account.

| For | Pillar | Line |
|---|---|---|
| Customer | Know first | See the price before booking. A provider cannot change it alone |
| Customer | Feel safe | Your address opens only once a provider accepts. Reviews come from people who booked |
| Customer | See it happen | Follow each step: accepted, on the way, in progress, done. Message inside the booking |
| Provider | Customers nearby | Customers in the area you choose find you, with the distance |
| Provider | Clear money | Take cash from the customer; the fee comes from the wallet at completion; every entry is listed |
| Provider | Reputation | Real reviews bring good providers up the list |

**What may not be said.** "Number one" or "most trusted"; any count of users or providers; that providers are background-checked or trained; any customer praise, since the reviews in the demo are sample data; "warranty" or "refund".

</details>

<details class="fold" markdown>
<summary>Pitch deck outline <span class="fold__n">14 slides</span></summary>

| Section | Slides |
|---|---|
| Opening | Book help at home, price fixed up front |
| Problem and answer | Hiring help at home still depends on luck · One app between customer and provider |
| Journeys | The customer's journey in six steps · Everything on one screen · The provider's journey |
| Strengths | The strengths are in the system, not in promises |
| Money | The app keeps the money straight without holding the customer's · The wallet, entry by entry · No false claims, no haggling |
| Trust | Why a customer can open the door · How it differs from asking around |
| Roadmap and demo | Get the money flow solid first, then widen · Open two tabs: one as customer, one as provider |

</details>

<details class="fold" markdown>
<summary>Decisions waiting for the owner <span class="fold__n">4 rows</span></summary>

| Decision | Proposal |
|---|---|
| The fee level | 15% |
| Provider verification before the first job | Identity document and portrait photo first; background and skills checks later |
| Whether to announce a warranty, for how long, and who pays | Open |
| Build order | Extras approved by the customer, then rebooking, then check-in by location, then online payment and deposits |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../business-analysis/">Business analysis</a><a href="../engineering/">Engineering</a></div>
