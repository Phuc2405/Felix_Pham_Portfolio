---
title: UPH Transit Payments
hide:
  - toc
tags:
  - UPH Transit Payments
gist:
  - "Passengers had to buy a card first"
  - "7 requirements and 7 API operations"
  - "40 test cases and a simulation"
---

# UPH Transit Payments

<div class="pmeta"><span><b>When</b> 2024–2025</span><span><b>Domain</b> Fintech</span></div>

<p class="lede">Ho Chi Minh City wanted passengers to tap any contactless bank card at the gate instead of buying a transit card first.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Passengers had to buy a card first. Takings were reconciled by hand, and it was hard to know who had paid or how many stations they had travelled.</div>
  <div><span class="label">What I did</span>Mapped who is responsible for what, modelled the journeys, and wrote 7 requirements and the 7 API operations that carry them out. Then traced every requirement to tests.</div>
  <div><span class="label">Outcome</span>Every flow described from the tap to settlement, 40 test cases traced to the requirements, and a simulation that shows the flows step by step.</div>
</div>

<div class="aside" markdown>
Based on what I learned on the project, and written from public API specifications. The simulation is a personal project I built afterwards from these pages.
</div>

<div class="links-row"><a class="btn btn--solid" href="https://uph-transit-sim.vercel.app">Open the simulation</a></div>
