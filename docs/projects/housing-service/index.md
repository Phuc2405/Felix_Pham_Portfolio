---
title: Home-service marketplace
hide:
  - toc
---

# Home-service marketplace

<div class="pmeta"><span><b>Role</b> Product owner, BA</span><span><b>Status</b> Live demo</span><span><b>Built with</b> React Native, TypeScript, Supabase</span></div>

<p class="lede">A marketplace for home services in Vietnam. Customers book a repair or cleaning job, providers accept and do it, and both sides talk in the app.</p>

<div class="links-row"><a class="btn btn--solid" href="https://housing-service.vercel.app">Open the demo</a></div>

<div class="levels">
  <a href="#overview"><b>Level 1</b><strong>Overview</strong>The problem, the idea, the model</a>
  <a href="#how-it-fits-together"><b>Level 2</b><strong>How it fits together</strong>One booking, two sides, where money moves</a>
  <a href="#whats-inside"><b>Level 3</b><strong>The detail</strong>Each feature, then each role's work</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## Overview

<div class="summary3">
  <div><span class="label">The problem</span>Good providers are found by word of mouth, and prices get renegotiated at the door.</div>
  <div><span class="label">The idea</span>The app sits in the middle: neither side can change the price or skip the app's fee on its own.</div>
  <div><span class="label">The model</span>Cash first, like ride-hailing: the provider keeps a prepaid wallet and the fee is taken when the job is done.</div>
</div>

<figure class="shot shot--phone"><img src="../../images/projects/housing-service.jpg" alt="Customer home screen of the home-service app: verified providers nearby with ratings and hourly prices" loading="lazy"><figcaption>Customer view in the demo: providers near the customer, with ratings, skills and hourly price.</figcaption></figure>

<div class="facts">
  <div class="fact"><div class="fact__num">31</div><div class="fact__label">business rules, each traced to the code that enforces it</div></div>
  <div class="fact"><div class="fact__num">26</div><div class="fact__label">diagrams drawn from the code, from lifecycle to money flow</div></div>
  <div class="fact"><div class="fact__num">209 / 209</div><div class="fact__label">automated tests passing</div></div>
  <div class="fact"><div class="fact__num">3,321</div><div class="fact__label">wards in 34 provinces, from the official code list</div></div>
</div>

<div class="aside" markdown>
**What the demo is.** It runs in the browser on sample data, with no server behind it, so you can open two tabs and play customer and provider. The database rules described on these pages are written and tested, but the hosted database is paused and the bank connection for wallet top-ups is not built yet.
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it fits together

Everything hangs off one object, the booking. It moves through fixed steps, and each step says who may press what.

<div class="chain">
  <div><span class="chain__n">Customer</span><strong>Requested</strong>Price fixed by the server at this moment.</div>
  <div><span class="chain__n">Provider</span><strong>Accepted</strong>Only if the wallet covers the fee. Address and phone are released now.</div>
  <div><span class="chain__n">Provider</span><strong>On the way</strong>The customer is told.</div>
  <div><span class="chain__n">Provider</span><strong>In progress</strong>Nobody can cancel from here.</div>
  <div class="chain--end"><span class="chain__n">Provider</span><strong>Completed</strong>The fee leaves the wallet, once. The customer may review.</div>
</div>

Either side can cancel before work starts: freely while it is only requested, with a written reason after it is accepted.

### Where the money moves

<div class="chain">
  <div><span class="chain__n">1</span><strong>Provider tops up</strong>The app issues a one-off transfer code. Only the bank's message can credit the wallet.</div>
  <div><span class="chain__n">2</span><strong>Accepts a job</strong>The fee for it is held against the balance.</div>
  <div><span class="chain__n">3</span><strong>Customer pays cash</strong>The fixed price, straight to the provider. The app never holds the customer's money.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Job completed</strong>15% of the fixed price is deducted from the wallet.</div>
</div>

### Two sides, one app

<div class="cols2">
  <div><span class="label">Customer</span><p>Find providers nearby, read reviews, book a slot, follow the job, chat, pay cash, leave a review.</p></div>
  <div><span class="label">Provider</span><p>Receive requests, accept if the wallet allows, move the job along, chat, top up the wallet, answer reviews.</p></div>
</div>

One person can hold both roles. What they may do on a booking comes from their part in that booking, not from which role the screen is showing.

<p class="level"><b>Level 3</b> Detail</p>

## What's inside

Open a card for the detail.

<div class="cards cards--inside">

  <div class="card card--open"><span class="card__title">Find a provider</span><span class="card__text">Browse providers nearby with their profile, track record and reviews.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Who appears.</strong> Providers within 20 km whose own service radius reaches the customer and who offer at least one chosen skill.</p>
      <p><strong>Order.</strong> Nearest, rating, number of reviews or price. Ties go to the nearer one. At most 30 a page.</p>
      <p><strong>What is public.</strong> A shortened name, ward and province, and a position rounded to about a kilometre. No phone, email or street address.</p>
      <p><strong>Not done yet.</strong> The search starts from a fixed point in the city. Using the customer's own address, then GPS, is next.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Book a job</span><span class="card__text">Pick the service, a time slot and the address, and see the quote before confirming.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Slots.</strong> Half-hour starts inside the provider's working hours, at least one hour ahead and at most 90 days out, skipping times already taken by accepted jobs.</p>
      <p><strong>The price.</strong> The higher of the package price and the hourly rate times the duration, rounded to 1,000 đ. The app shows an estimate; the server works it out again when saving, and that figure is fixed.</p>
      <p><strong>The end time.</strong> Start plus the service's duration. The customer does not choose it.</p>
      <p><strong>Refused when.</strong> It is your own service, the time clashes, or the notice is too short.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Track the booking</span><span class="card__text">Follow the job from requested to accepted, on the way, in progress and done.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Buttons come from the rules.</strong> The screen asks the booking which actions are allowed for this person in this state, and draws only those.</p>
      <p><strong>Checked twice.</strong> In the app for an instant answer, and again in the database, which is the one that counts.</p>
      <p><strong>Two people at once.</strong> Each change carries the version it was based on. If the booking moved in the meantime the change is refused and the screen reloads.</p>
      <p><strong>History.</strong> Every step records from, to, who, when and why.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Chat</span><span class="card__text">An inbox and a chat between customer and provider for each booking.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Who can message whom.</strong> Any provider, or a person you already share a booking with.</p>
      <p><strong>Live.</strong> New messages arrive without refreshing, with a "seen" mark and an unread count in the inbox.</p>
      <p><strong>One nudge, not ten.</strong> Each conversation keeps at most one unread message notification per person, and opening the chat clears it.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Provider wallet</span><span class="card__text">Providers top up in advance; the app's fee is taken when a job is completed.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Accepting.</strong> Usable money is the balance minus fees held for other jobs under way. It must cover this job's fee, or the accept button is refused with the reason.</p>
      <p><strong>Top-up.</strong> 50,000 to 5,000,000 đ in whole thousands. The app issues a code of two letters and six characters, valid for 24 hours.</p>
      <p><strong>Nobody credits themselves.</strong> Only the bank's message can add money, for the amount actually received, and the same bank reference cannot be counted twice.</p>
      <p><strong>The balance is not stored.</strong> It is the sum of the wallet's entries, so it cannot drift from its history.</p>
      <p><strong>In the demo.</strong> A button stands in for the bank.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Notifications</span><span class="card__text">Push, email and in-app messages at every step of a booking.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Who is told.</strong> The other party at each step, and whoever did not cancel when a booking is cancelled.</p>
      <p><strong>Channels.</strong> Push for every event by default. Email when a booking is accepted, completed or cancelled. Messages never go by email. A user can choose in-app only.</p>
      <p><strong>Only the server writes them.</strong> A notification is created by a database trigger, never by the app, and carries no personal details.</p>
    </div>
  </div>

</div>

## What each role did

Each page goes from a one-minute answer down to the tables behind it.

<div class="cards cards--roles">
  <a class="card" href="product/"><span class="card__title">Product</span><span class="card__text">A money model that works when customers pay cash.</span><span class="card__more">Read more</span></a>
  <a class="card" href="business-analysis/"><span class="card__title">Business analysis</span><span class="card__text">The booking as a state machine, with a check on every move.</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">Engineering</span><span class="card__text">Made for Vietnam, with access control in the database.</span><span class="card__more">Read more</span></a>
</div>
