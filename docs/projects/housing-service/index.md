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
  <div><span class="label">The problem</span>Good providers are found by word of mouth and the price gets renegotiated at the door. Customers pay in cash, so an app has nothing to take its fee from.</div>
  <div><span class="label">What I did</span>Chose a cash-first money model with a prepaid provider wallet, wrote 42 business rules, including what happens when a job is taken outside the app, and built the app for customers, providers and an admin.</div>
  <div><span class="label">Outcome</span>A demo in the browser: open 2 tabs and play the customer and the provider side by side, or sign in as the admin.</div>
</div>

<div class="modes modes--roles">
  <div class="modes__group"><span class="label">Customer</span>
      <figure><a href="../../images/projects/housing-service-customer.jpg"><img src="../../images/projects/housing-service-customer.jpg" alt="The home screen draws a house cut open: the kitchen is lit for plumbing and electrics, 2 providers fit, the other rooms are dark; beside it, the calendar of a provider with the free days tinted and the 24th picked" loading="lazy"></a><figcaption><strong>Find and book.</strong> Tap a room of the house, then pick a provider nearby and a free time. The price is fixed before booking.</figcaption></figure>
  </div>
  <div class="modes__group"><span class="label">Provider</span>
      <figure><a href="../../images/projects/housing-service-accept.jpg"><img src="../../images/projects/housing-service-accept.jpg" alt="A new request, top and bottom of the same screen: 4 closed shutters for the steps to come, the 24th at 09:00, only the ward of the address; below, 280,000 dong in cash, a fee of 42,000 and the Accept button" loading="lazy"></a><figcaption><strong>See the money first.</strong> The cash to collect and the fee are shown before accepting. The street address is still locked.</figcaption></figure>
      <figure><a href="../../images/projects/housing-service-wallet.jpg"><img src="../../images/projects/housing-service-wallet.jpg" alt="The wallet right after an accept: 523,000 dong usable, 42,000 of the 565,000 on hold; beside it, the history with fees going out and top-ups coming in" loading="lazy"></a><figcaption><strong>Pay the fee from a wallet.</strong> Accepting puts the fee on hold. It leaves when the job is done.</figcaption></figure>
  </div>
  <div class="modes__group"><span class="label">Admin</span>
      <figure><a href="../../images/projects/housing-service-admin.jpg"><img src="../../images/projects/housing-service-admin.jpg" alt="The admin queue: a suspicious cancel with a fee of 39,000 dong, 2nd time for the same pair, with the buttons take the fee and give it back; beside it, 3 transfers with a wrong or expired code to credit or send back" loading="lazy"></a><figcaption><strong>Settle the odd cases.</strong> Late cancels that repeat, jobs nobody closed, top-ups with a wrong code.</figcaption></figure>
  </div>
</div>

## Where the money goes

<div class="chain">
  <div><span class="chain__n">1</span><strong>Top up</strong>The provider pays into a wallet by bank transfer, with a one-off code.</div>
  <div><span class="chain__n">2</span><strong>Accept</strong>The 15% fee goes on hold. With too little in the wallet, the job cannot be accepted.</div>
  <div><span class="chain__n">3</span><strong>Cash at the door</strong>The customer pays the provider the fixed price when the job is done.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Complete</strong>The fee leaves the wallet, once. After a late cancel it waits for the answer of the customer.</div>
</div>

<div class="aside" markdown>
A personal project. The demo runs in the browser on sample data, with no server behind it. The app is in Vietnamese; the people and jobs in the pictures are made up.
</div>

## What each role did

<div class="cards cards--roles">
  <a class="card" href="product/"><span class="card__title">Product</span><span class="card__text">How does the app get paid when customers pay in cash?</span><span class="card__more">Read more</span></a>
  <a class="card" href="business-analysis/"><span class="card__title">Business analysis</span><span class="card__text">What can happen to a booking, and who may make it happen?</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">System development</span><span class="card__text">How is the app built so the rules hold?</span><span class="card__more">Read more</span></a>
</div>

<div class="links-row"><a class="btn btn--solid" href="https://housing-service.vercel.app">Open the demo</a></div>
