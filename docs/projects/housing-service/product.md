---
title: Product · Home-service marketplace
tags:
  - Home-service marketplace
  - Product
---

<p class="crumb"><a href="../">Home-service marketplace</a></p>

# Product

<p class="lede">Who holds the money until the job is done, and how does the app get paid?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The customer pays through the app once a provider has accepted. The app holds the money until the job is done, then passes it on minus 15%, so neither side has to trust the other first. Cash stays possible, the habit many customers have: then the fee comes out of a wallet the provider has topped up.

The weak point is a job done outside the app. So the provider sees no amount before the job is done, the address opens late, and a late cancel does not free the money.

<div class="facts">
  <div class="fact"><div class="fact__num">15%</div><div class="fact__label">proposed fee on the fixed price, taken once</div></div>
  <div class="fact"><div class="fact__num">24</div><div class="fact__label">hours for the customer to report a problem before the provider is paid</div></div>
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
  <div><span class="chain__n">1</span><strong>Customer books</strong>Sees the fixed price and picks: in the app, or cash.</div>
  <div><span class="chain__n">2</span><strong>Provider accepts</strong>Sees the job, not the amount. The customer now transfers the price.</div>
  <div><span class="chain__n">3</span><strong>The app holds it</strong>The provider can set off once the money is there.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Job done</strong>The customer confirms, or 24 hours pass: the price minus 15% is paid out.</div>
</div>

A cash job works like a cash ride in ride-hailing: the provider is paid at the door, and can accept only when the wallet covers the fee.

<div class="modes">
  <div class="modes__group">
      <figure><a href="../../../images/projects/housing-service-wallet.jpg"><img src="../../../images/projects/housing-service-wallet.jpg" alt="The wallet of a provider: 823,000 dong, the tabs top up and withdraw; beside it, the history with pay of 280,000 dong coming in and the 15% fee going out, each with the balance after it" loading="lazy"></a><figcaption><strong>1 wallet for both ways.</strong> App payments come in and the fee goes out. The provider withdraws to a bank account, or tops up for cash jobs.</figcaption></figure>
      <figure><a href="../../../images/projects/housing-service-phones.jpg"><img src="../../../images/projects/housing-service-phones.jpg" alt="A chat where the provider typed a phone number: it reads number hidden; beside it, the booking once the provider is on the way, with the phone number of the customer" loading="lazy"></a><figcaption><strong>Numbers open with the address.</strong> A phone number typed in the chat is hidden until the provider sets off.</figcaption></figure>
  </div>
</div>

### Keeping the job in the app

<div class="chain">
  <div><span class="chain__n">1</span><strong>Details late</strong>Accepting shows only the ward. The street address and phones open when the provider sets off, the amount when the job is done.</div>
  <div><span class="chain__n">2</span><strong>Money on hold</strong>Cancel after setting off, and the money waits 48 hours.</div>
  <div><span class="chain__n">3</span><strong>Ask the customer</strong>Did the provider come? Yes: the provider is paid and the fee is taken. No: a refund.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Count, not trust</strong>Both may say no. The 2nd time in 30 days, an admin decides.</div>
</div>

The customer has a reason to answer honestly: only a job recorded in the app can be reviewed. The full rules are on the [business analysis page](business-analysis.md#when-a-job-is-taken-outside-the-app).

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" id="the-strengths" markdown>
<summary>The strengths behind the pitch <span class="fold__n">9 rows</span></summary>

| Strength | Why it matters |
|---|---|
| The price is fixed before booking, worked out by the system | The customer is not pushed up; a provider cannot lower it to dodge the fee |
| Every step of a booking is checked | No skipped steps; nobody presses the step of another person |
| The street address and phones stay hidden until the provider sets off, also when a number is typed in the chat | Easier to book; accepting a job is not a way to collect addresses |
| Reviews come only from completed bookings | Hard to fake; good providers earn a real reputation |
| Chat and notifications sit inside each booking | No need to move to another messaging app |
| The app holds the payment until the job is done | Neither side has to trust the other first; a problem is settled before the money moves |
| The provider sees no amount before the job is done | No sum to agree on outside the app |
| A payment or a top-up counts only when the bank confirms it | Stops false claims of payment |
| 34 provinces and 3,321 wards from the official list, prices in đồng | Addresses follow the new two-level system |

</details>

<details class="fold" id="what-we-say-to-each-side" markdown>
<summary>What we say to each side <span class="fold__n">7 lines</span></summary>

| For | Promise | Line |
|---|---|---|
| Customer | Know first | See the price before booking. A provider cannot change it alone |
| Customer | Feel safe | Your address opens only when the provider is on the way |
| Customer | Pay safely | The app holds your money until you say the job is done |
| Customer | See it happen | Accepted, on the way, in progress, done |
| Provider | Customers nearby | Customers in the area you choose find you |
| Provider | Clear money | The app already holds the money when you set off; every entry of the wallet is listed |
| Provider | Reputation | Real reviews bring good providers up the list |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a></div>
