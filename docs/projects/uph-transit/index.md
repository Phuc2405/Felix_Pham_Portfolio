---
title: UPH Transit Payments
hide:
  - toc
tags:
  - UPH Transit Payments
---

# UPH Transit Payments

<div class="pmeta"><span><b>When</b> 2024–2025</span><span><b>Domain</b> Fintech</span></div>

<p class="lede">Ho Chi Minh City wanted passengers to tap any contactless bank card at the gate instead of buying a transit card first. My job was to turn card-scheme rulebooks and 6 separate parties into requirements a team could build and test.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Passengers had to buy a card first. Takings were reconciled by hand, and it was hard to know who had paid or how many stations they had travelled.</div>
  <div><span class="label">What I did</span>Mapped who is responsible for what, modelled the journeys, and wrote 7 requirements and the 7 API operations that carry them out. Then traced every requirement to tests.</div>
  <div><span class="label">Outcome</span>Every flow described from the tap to settlement, 40 test cases traced to the requirements, and a simulation that shows the flows step by step.</div>
</div>

<div class="aside" markdown>
Based on what I learned on the project, and written from public API specifications. The simulation is a personal project I built afterwards from these pages.
</div>

## What each role did

<div class="cards cards--roles">
  <a class="card" href="ba/"><span class="card__title">Business analysis</span><span class="card__text">How does a tap at the gate become a payment the bank will accept?</span><span class="card__more">Read more</span></a>
  <a class="card" href="qa/"><span class="card__title">Quality assurance</span><span class="card__text">How do you know the 7 requirements are really covered?</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">System development</span><span class="card__text">Does the case study hold up when it has to run? A browser simulation in English and Vietnamese.</span><span class="card__more">Read more</span></a>
</div>

<div class="links-row"><a class="btn btn--solid" href="https://uph-transit-sim.vercel.app">Open the simulation</a></div>
