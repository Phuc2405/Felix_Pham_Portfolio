---
title: Home-service marketplace
hide:
  - toc
---

# Home-service marketplace

<div class="pmeta"><span><b>Role</b> Product owner, BA</span><span><b>Status</b> Live demo</span><span><b>Built with</b> React Native, TypeScript, Supabase</span></div>

<p class="lede">A marketplace for home services in Vietnam. Customers book a repair or cleaning job, providers accept and do it, and both sides talk in the app.</p>


<div class="links-row"><a class="btn btn--solid" href="https://housing-service.vercel.app">Open the demo</a></div>

<div class="summary3">
  <div><span class="label">The problem</span>Good providers are found by word of mouth, and prices get renegotiated at the door.</div>
  <div><span class="label">The idea</span>The app sits in the middle: neither side can change the price or skip the app's fee on its own.</div>
  <div><span class="label">The model</span>Cash first, like ride-hailing: the provider keeps a prepaid wallet and the fee is taken when the job is done.</div>
</div>


<figure class="shot shot--phone"><img src="../../images/projects/housing-service.jpg" alt="Customer home screen of the home-service app: verified providers nearby with ratings and hourly prices" loading="lazy"><figcaption>Customer view in the demo: providers near the customer, with ratings, skills and hourly price.</figcaption></figure>

## What's inside

<div class="cards cards--inside">
  <div class="card card--plain"><span class="card__title">Find a provider</span><span class="card__text">Browse providers nearby with their profile, track record and reviews.</span></div>
  <div class="card card--plain"><span class="card__title">Book a job</span><span class="card__text">Pick the service, a time slot and the address, and see the quote before confirming.</span></div>
  <div class="card card--plain"><span class="card__title">Track the booking</span><span class="card__text">Follow the job from requested to accepted, on the way, in progress and done.</span></div>
  <div class="card card--plain"><span class="card__title">Chat</span><span class="card__text">An inbox and a chat between customer and provider for each booking.</span></div>
  <div class="card card--plain"><span class="card__title">Provider wallet</span><span class="card__text">Providers top up in advance; the app's fee is taken when a job is completed.</span></div>
  <div class="card card--plain"><span class="card__title">Notifications</span><span class="card__text">Push, email and in-app messages at every step of a booking.</span></div>
</div>

## What each role did

<div class="cards cards--roles">
  <a class="card" href="product/"><span class="card__title">Product</span><span class="card__text">A money model that works when customers pay cash.</span><span class="card__more">Read more</span></a>
  <a class="card" href="business-analysis/"><span class="card__title">Business analysis</span><span class="card__text">The booking as a state machine, with a check on every move.</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">Engineering</span><span class="card__text">Made for Vietnam, with access control in the database.</span><span class="card__more">Read more</span></a>
</div>
