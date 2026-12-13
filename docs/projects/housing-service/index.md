---
title: Home-service marketplace
hide:
  - toc
tags:
  - Home-service marketplace
---

# Home-service marketplace

<div class="pmeta"><span><b>Role</b> Product owner, BA</span><span><b>When</b> 2026</span><span><b>Domain</b> Home services in Vietnam, a two-sided marketplace</span></div>

<div class="links-row"><a class="btn btn--solid" href="https://housing-service.vercel.app">Open the demo</a></div>

<p class="lede">A marketplace for home services in Vietnam: customers book a repair or cleaning job, providers accept it and do it. My job was to set the money model, write the rules every booking must follow, and build the app on them.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Good providers are found by word of mouth, the price gets renegotiated at the door, and customers pay in cash, so an app has nothing to take its fee from.</div>
  <div><span class="label">What I did</span>Chose a cash-first money model with a prepaid provider wallet, modelled the booking step by step with a check on every move, and wrote 31 business rules, each traced to the code that enforces it.</div>
  <div><span class="label">Outcome</span>A demo in the browser where you can play customer and provider side by side, 93 test cases traced to the 31 rules, and a list of open questions for the next round.</div>
</div>

<figure class="shot shot--phone"><img src="../../images/projects/housing-service.jpg" alt="Customer home screen of the home-service app: verified providers nearby with ratings and hourly prices" loading="lazy"></figure>

<div class="cols2">
  <div><span class="label">Customer</span><p>Find providers nearby, read reviews, book a slot, follow the job, chat, pay cash, leave a review.</p></div>
  <div><span class="label">Provider</span><p>Receive requests, accept if the wallet allows, move the job along, chat, top up the wallet, answer reviews.</p></div>
</div>

<div class="aside" markdown>
**A personal project.** The demo runs in the browser on sample data, with no server behind it: open two tabs and play both sides. The hosted database is paused and the bank connection for wallet top-ups is not built yet.
</div>

## What each role did

<div class="cards cards--roles">
  <a class="card" href="product/"><span class="card__title">Product</span><span class="card__text">How does the app get paid when customers pay in cash?</span><span class="card__more">Read more</span></a>
  <a class="card" href="business-analysis/"><span class="card__title">Business analysis</span><span class="card__text">What can happen to a booking, and who is allowed to make it happen?</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">System development</span><span class="card__text">How is the app built so the rules hold, and so it feels local?</span><span class="card__more">Read more</span></a>
  <a class="card" href="qa/"><span class="card__title">Quality assurance (QA)</span><span class="card__text">How do you know every business rule is covered by a test?</span><span class="card__more">Read more</span></a>
</div>
