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
  <div><span class="label">What I did</span>Chose a cash-first money model with a prepaid provider wallet, wrote 41 business rules, including what happens when a job is taken outside the app, and built the app for customers, providers and an admin.</div>
  <div><span class="label">Outcome</span>A demo in the browser: open 2 tabs and play the customer and the provider side by side, or sign in as the admin.</div>
</div>

<div class="modes modes--pair">
  <div class="modes__group"><span class="label">Customer</span>
      <figure><a href="../../images/projects/housing-service-find.jpg"><img src="../../images/projects/housing-service-find.jpg" alt="The home screen with 7 providers near Ben Thanh ward, each with stars, distance and hourly price, beside the profile of Le V. Long: 4.8 stars, 11 reviews, 14 jobs done" loading="lazy"></a><figcaption><strong>Find someone nearby.</strong> Providers with stars, distance and price, and a profile with their work history.</figcaption></figure>
      <figure><a href="../../images/projects/housing-service-book.jpg"><img src="../../images/projects/housing-service-book.jpg" alt="A calendar with the free days in green and the 24th picked, beside the start time set to 10:30 on a slider and the address" loading="lazy"></a><figcaption><strong>Book a free slot.</strong> Pick a day, a start time and an address. Only free times can be picked.</figcaption></figure>
  </div>
  <div class="modes__group"><span class="label">Provider</span>
      <figure><a href="../../images/projects/housing-service-accept.jpg"><img src="../../images/projects/housing-service-accept.jpg" alt="The job list with 1 request waiting, beside the request: 280,000 dong in cash, a fee of 42,000, the street address still locked, and the buttons Accept and Cancel" loading="lazy"></a><figcaption><strong>Accept a job.</strong> The cash to collect and the fee are shown before the provider says yes.</figcaption></figure>
      <figure><a href="../../images/projects/housing-service-wallet.jpg"><img src="../../images/projects/housing-service-wallet.jpg" alt="The wallet with 523,000 dong usable, beside its history: fees of 15% going out and top-ups coming in, each with the balance after it" loading="lazy"></a><figcaption><strong>Pay the fee from a wallet.</strong> The balance, top-ups, and every fee as a line in the history.</figcaption></figure>
  </div>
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
