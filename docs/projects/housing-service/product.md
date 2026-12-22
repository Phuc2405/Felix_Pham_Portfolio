---
title: Product · Home-service marketplace
tags:
  - Home-service marketplace
  - Product
---

<p class="crumb"><a href="../">Home-service marketplace</a></p>

# Product

<p class="lede">How does the app get paid when customers pay in cash?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Customers keep paying in cash, the habit they already have. Providers top up a wallet instead: the fee comes out when a job is completed, and a provider whose wallet runs short cannot take new jobs.

So the app earns its fee and never holds the money of a customer. The weak point is a job done outside the app, so the address opens late and a late cancel does not free the fee.

<div class="facts">
  <div class="fact"><div class="fact__num">15%</div><div class="fact__label">proposed fee on the fixed price, taken once at completion</div></div>
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">price, fixed before booking, that neither side can change alone</div></div>
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">fee at most that a pair can save with a false cancel in 30 days</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I went about it

### Positioning

> For **city households that need someone to work in their home**, this is the **booking app with a price fixed up front**. Unlike **asking around in a neighbourhood group**, the customer sees the price, real reviews and the state of the job.

| Who | The job to be done | What worries them |
|---|---|---|
| Customer: a household in a city | Find someone nearby to clean or repair, at a set time | A stranger in the home; the price creeping up; nobody turning up |
| Provider: self-employed, paid by the hour | More customers nearby, a clear schedule, paid in full | No-shows; haggling; no reputation to show |

### The money model I chose

<div class="chain">
  <div><span class="chain__n">1</span><strong>Customer books</strong>Sees the fixed price and "pay cash when the job is done".</div>
  <div><span class="chain__n">2</span><strong>Provider accepts</strong>Only if the wallet covers the fee of this job.</div>
  <div><span class="chain__n">3</span><strong>Job completed</strong>15% of the fixed price leaves the wallet, once.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Wallet low</strong>No new jobs until it is topped up, as with cash rides in ride-hailing.</div>
</div>

<div class="modes">
  <div class="modes__group">
      <figure><a href="../../../images/projects/housing-service-two-views.jpg"><img src="../../../images/projects/housing-service-two-views.jpg" alt="The same booking twice: the customer reads pay 280,000 dong in cash when the job is done, the provider also reads the app fee of 42,000" loading="lazy"></a><figcaption><strong>One booking, two views.</strong> Both see the same price. Only the provider sees the fee.</figcaption></figure>
      <figure><a href="../../../images/projects/housing-service-admin.jpg"><img src="../../../images/projects/housing-service-admin.jpg" alt="The admin queue: a suspicious cancel with a fee of 39,000 dong, 2nd time for the same pair, and a job nobody closed; beside it, transfers with a wrong or expired code to credit or send back" loading="lazy"></a><figcaption><strong>An admin for the rest.</strong> Late cancels that repeat, jobs nobody closed, transfers with a wrong code.</figcaption></figure>
  </div>
</div>

### Keeping the job in the app

<div class="chain">
  <div><span class="chain__n">1</span><strong>Address late</strong>Accepting shows only the ward. The rest opens when the provider sets off.</div>
  <div><span class="chain__n">2</span><strong>Fee on hold</strong>Cancel after that, and the fee waits 48 hours.</div>
  <div><span class="chain__n">3</span><strong>Ask the customer</strong>Did the provider come? Yes: the fee is taken, and the customer can still review.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Count, not trust</strong>Both may say no. The 2nd time in 30 days, an admin decides.</div>
</div>

The customer has a reason to answer honestly: only a job recorded in the app can be reviewed. The full rules are on the [business analysis page](business-analysis.md#when-a-job-is-taken-outside-the-app).

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" id="the-strengths" markdown>
<summary>The strengths behind the pitch <span class="fold__n">8 rows</span></summary>

| Strength | Why it matters |
|---|---|
| The price is fixed before booking, worked out by the system | The customer is not pushed up; a provider cannot lower it to dodge the fee |
| Every step of a booking is checked | No skipped steps; nobody presses the step of another person |
| The street address and phones stay hidden until the provider sets off | Easier to book; accepting a job is not a way to collect addresses |
| Reviews come only from completed bookings | Hard to fake; good providers earn a real reputation |
| Chat and notifications sit inside each booking | No need to move to another messaging app |
| The provider keeps the cash and the fee comes from the wallet | The app earns without holding the money of a customer |
| A top-up counts only when the bank confirms it | Stops false claims of payment |
| 34 provinces and 3,321 wards from the official list, prices in đồng | Addresses follow the new two-level system |

</details>

<details class="fold" id="what-we-say-to-each-side" markdown>
<summary>What we say to each side <span class="fold__n">6 lines</span></summary>

| For | Promise | Line |
|---|---|---|
| Customer | Know first | See the price before booking. A provider cannot change it alone |
| Customer | Feel safe | Your address opens only when the provider is on the way |
| Customer | See it happen | Accepted, on the way, in progress, done |
| Provider | Customers nearby | Customers in the area you choose find you |
| Provider | Clear money | Take cash from the customer; the fee comes from the wallet; every entry is listed |
| Provider | Reputation | Real reviews bring good providers up the list |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a></div>
