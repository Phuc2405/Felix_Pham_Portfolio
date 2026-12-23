---
title: Home-service marketplace
hide:
  - toc
tags:
  - Home-service marketplace
---

# Home-service marketplace

<div class="pmeta"><span><b>When</b> 2026</span><span><b>Domain</b> Home services in Vietnam, a two-sided marketplace</span></div>

<p class="lede">A phone app for home services in Vietnam: customers book a repair or cleaning job, providers accept it and do it. My job was to set the money model, write the rules every booking must follow, and build the app on them.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Good providers are found by word of mouth. Customers do not know who will come to their home, the price gets renegotiated at the door, and a payment has no protection if the job is not done.</div>
  <div><span class="label">What I did</span>Designed a payment that the app holds until the job is done, with cash still possible. Worked out how providers are checked and what happens when a job is taken outside the app, then built the app for customers, providers and an admin.</div>
  <div><span class="label">Outcome</span>A demo in the browser: open 2 tabs and play the customer and the provider side by side, or sign in as the admin.</div>
</div>

<div class="modes modes--roles">
  <div class="modes__group"><span class="label">Customer</span>
      <figure><a href="../../images/projects/housing-service-customer.jpg"><img src="../../images/projects/housing-service-customer.jpg" alt="The home screen draws a house cut open: the kitchen is lit for plumbing and electrics, 2 providers fit, the other rooms are dark; beside it, the calendar of a provider with the free days tinted and the 24th picked" loading="lazy"></a><figcaption><strong>Find and book.</strong> Tap a room of the house, then pick a provider nearby and a free time. The price is fixed before booking.</figcaption></figure>
      <figure><a href="../../images/projects/housing-service-pay.jpg"><img src="../../images/projects/housing-service-pay.jpg" alt="The customer side of a payment: a QR with 280,000 dong, the code to type and the last time to pay; beside it, after the job, the question whether it is done, with the buttons yes and report a problem" loading="lazy"></a><figcaption><strong>Pay in the app.</strong> The app holds the money until the customer says the job is done. Cash is possible too.</figcaption></figure>
  </div>
  <div class="modes__group"><span class="label">Provider</span>
      <figure><a href="../../images/projects/housing-service-services.jpg"><img src="../../images/projects/housing-service-services.jpg" alt="The services of a provider drawn as a house: the rooms for repairs and for plumbing and electrics are lit, 4 services can be booked; beside it, a new service: change sockets and switches, 2 hours, and the price customers will see, 360,000 dong" loading="lazy"></a><figcaption><strong>Set up own services.</strong> A lit room is work customers can book. Providers set their own prices and hours.</figcaption></figure>
      <figure><a href="../../images/projects/housing-service-earn.jpg"><img src="../../images/projects/housing-service-earn.jpg" alt="The provider side: the request shows your pay, 238,000 dong, with the app fee already taken out, above the Accept button; beside it, the finished job adds the price of 280,000 and the fee of 42,000" loading="lazy"></a><figcaption><strong>Know the pay first.</strong> Providers see what they will earn before they accept, with the fee already taken out.</figcaption></figure>
  </div>
  <div class="modes__group"><span class="label">Admin</span>
      <figure><a href="../../images/projects/housing-service-admin.jpg"><img src="../../images/projects/housing-service-admin.jpg" alt="The admin queue counts 1 complaint, 1 doubtful cancel, 1 pair that keeps cancelling, 1 stuck job and 1 paused provider, then shows the complaint with the buttons pay the provider and refund the customer; beside it, the papers of a new provider: a drawn sample identity card next to a drawn face holding it, with the buttons approve and send back" loading="lazy"></a><figcaption><strong>Check who is coming.</strong> An admin compares the face with the identity card, and settles reported problems.</figcaption></figure>
  </div>
</div>

## Where the money goes

<div class="chain">
  <div><span class="chain__n">1</span><strong>Pay after the accept</strong>The customer transfers the fixed price with a QR and a one-off code.</div>
  <div><span class="chain__n">2</span><strong>The app holds it</strong>Only then can the provider set off and see the address.</div>
  <div><span class="chain__n">3</span><strong>The job is done</strong>The customer confirms, or reports a problem within 24 hours.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Paid out</strong>The price minus the fee goes to the provider: 15%, or 10% when the same customer comes back.</div>
</div>

With cash, the customer pays the provider at the door and the fee leaves a wallet the provider has topped up.

<div class="aside" markdown>
A personal project. The demo runs in the browser on sample data, with no server behind it, and moves no real money: a button stands in for the bank. The app is in Vietnamese; the people and jobs in the pictures are made up, and the identity cards are drawings.
</div>

## What each role did

<div class="cards cards--roles">
  <a class="card" href="product/"><span class="card__title">Product</span><span class="card__text">Who holds the money until the job is done, and how does the app get paid?</span><span class="card__more">Read more</span></a>
  <a class="card" href="business-analysis/"><span class="card__title">Business analysis</span><span class="card__text">What can happen to a booking, and who may make it happen?</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">System development</span><span class="card__text">How is the app built so the rules hold?</span><span class="card__more">Read more</span></a>
</div>

<div class="links-row"><a class="btn btn--solid" href="https://housing-service.vercel.app">Open the demo</a></div>
