---
title: Processville
hide:
  - toc
tags:
  - Processville
---

# Processville

<div class="pmeta"><span><b>Role</b> Product owner, BA and tester</span><span><b>When</b> 2026</span><span><b>Domain</b> Retail banking operations, for learners</span></div>

<div class="links-row"><a class="btn btn--solid" href="https://processville.vercel.app">Open the live app</a></div>

<p class="lede">A simulated bank in the browser, in Vietnamese and English. Customers queue, staff work their desks, payments travel from desk to desk, and every finished transaction is posted to the ledger.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Banking processes are taught as text and flowcharts. A learner never sees how a payment actually moves through a bank.</div>
  <div><span class="label">What I did</span>Built one simulation engine with four ways in: a course, a process explorer, staff role-play and the whole bank. Then wrote the requirements, tests and security checks back from the working app.</div>
  <div><span class="label">Outcome</span>Live on the web. Since 12 December 2026 it has no account and no server: progress stays on the learner's device.</div>
</div>

<figure class="shot"><img src="../../images/projects/processville.jpg" alt="Processville: the mode chooser over the running bank" loading="lazy"></figure>

<div class="cols2">
  <div><span class="label">Learn</span><p><strong>Banking Academy.</strong> 18 chapters, each following one transaction desk by desk.</p><p><strong>Flow Explorer.</strong> Pick one process and walk it in five stages.</p></div>
  <div><span class="label">Experience</span><p><strong>Staff role-play.</strong> Sit at one of 10 desks, such as AML or card disputes, and decide cases.</p><p><strong>Bank simulation.</strong> Run the whole bank day after day and change its rules.</p></div>
</div>

<div class="aside" markdown>
**Why there is no account.** Vietnam's personal-data law (Luật 91/2025/QH15) treats data held on a foreign server as a cross-border transfer. A free learning app does not need a learner's email to work, so I removed the reason to collect it rather than file for it.
</div>

## What each role did

<div class="cards cards--roles">
  <a class="card" href="product/"><span class="card__title">Product</span><span class="card__text">One bank, four kinds of learner. Where do they start?</span><span class="card__more">Read more</span></a>
  <a class="card" href="business-analysis/"><span class="card__title">Business analysis</span><span class="card__text">How do you make a simulation behave like a real bank?</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">System development</span><span class="card__text">How do you make a simulation you can trust?</span><span class="card__more">Read more</span></a>
  <a class="card" href="testing/"><span class="card__title">Quality assurance (QA)</span><span class="card__text">How were the test cases derived?</span><span class="card__more">Read more</span></a>
  <a class="card" href="security/"><span class="card__title">Security</span><span class="card__text">What can a stranger reach, now that no data is held?</span><span class="card__more">Read more</span></a>
  <a class="card" href="seo/"><span class="card__title">SEO</span><span class="card__text">Can someone searching for how a bank works find it?</span><span class="card__more">Read more</span></a>
</div>
