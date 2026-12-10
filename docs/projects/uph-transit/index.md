---
title: UPH Transit Payments
hide:
  - toc
tags:
  - Unified Payment Hub
---

# UPH Transit Payments

<div class="pmeta"><span><b>Role</b> IT Business Analyst and Tester</span><span><b>Where</b> ALTTEKGLOBAL, 2024–2025</span><span><b>Domain</b> Card payments, Mastercard Gateway</span></div>

<p class="lede">Ho Chi Minh City wanted passengers to tap any contactless bank card at the gate instead of buying a transit card first. My job was to turn card-scheme rulebooks and four separate parties into requirements a team could build and test.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Pre-bought cards only, takings reconciled by hand, and when a card was declined after the ride, the fare was simply lost.</div>
  <div><span class="label">What I did</span>Mapped who is responsible for what, modelled the journeys, and wrote seven requirements and one payment API.</div>
  <div><span class="label">Outcome</span>Every requirement traced to tests: 40 test cases and a written list of what was still untested.</div>
</div>

<div class="aside" markdown>
Written at a methodology level to respect my non-disclosure agreement: names, payloads and figures are generalised.
</div>

## What's inside

<div class="cards cards--inside">
  <div class="card card--plain"><span class="card__title">Business case</span><span class="card__text">Five pain points, six objectives, and what is in and out of scope.</span></div>
  <div class="card card--plain"><span class="card__title">Who does what</span><span class="card__text">Where the terminal vendor, fare system, payment hub and bank each start and stop.</span></div>
  <div class="card card--plain"><span class="card__title">Six process models</span><span class="card__text">Flat-fare and distance-based journeys, debt recovery, new-card risk, settlement.</span></div>
  <div class="card card--plain"><span class="card__title">Seven requirements and an API</span><span class="card__text">REQ-TRN-01 to 07, from first tap to refund, with the payment API contract.</span></div>
  <div class="card card--plain"><span class="card__title">40 test cases and an RTM</span><span class="card__text">Every requirement linked to the tests that prove it. Downloadable in Excel.</span></div>
  <div class="card card--plain"><span class="card__title">Gap analysis</span><span class="card__text">What the suite still misses: fare limits, duplicate requests, partial refunds.</span></div>
</div>

## What each role did

<div class="cards cards--roles">
  <a class="card" href="ba/"><span class="card__title">Business analysis</span><span class="card__text">How do you charge a fare when you only know the price at the end of the trip?</span><span class="card__more">Read more</span></a>
  <a class="card" href="qa/"><span class="card__title">Testing</span><span class="card__text">How do you know the seven requirements are really covered?</span><span class="card__more">Read more</span></a>
  <div class="card card--plain"><span class="card__title">Next: live sandbox</span><span class="card__text">A demo on a mock gateway with test cards: tap in, tap out, force a decline, and watch it move through the state diagram.</span><span class="card__more card__more--muted">In progress</span></div>
</div>
