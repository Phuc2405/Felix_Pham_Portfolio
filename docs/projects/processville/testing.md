---
title: Quality assurance (QA) · Processville
tags:
  - Processville
  - Tester
---

<p class="crumb"><a href="../">Processville</a></p>

# Quality assurance (QA)

<p class="lede">How were the test cases derived?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The app already had thousands of the developer's unit tests. My job was to find what a person meets that they do not cover: narrow phones, keyboard access, a question that arrives at random, and, once the account was removed, proof that nothing leaves the device.

Each test case starts from a requirement, goes through a technique chosen for what that requirement looks like, and is traced back to it.

<div class="facts">
  <div class="fact"><div class="fact__num">9</div><div class="fact__label">test scenarios, ranked by what is at risk for a user</div></div>
  <div class="fact"><div class="fact__num">4</div><div class="fact__label">test design techniques, each picked for the requirement</div></div>
  <div class="fact"><div class="fact__num">36</div><div class="fact__label">test cases, each traced to a requirement and a story</div></div>
  <div class="fact"><div class="fact__num">4</div><div class="fact__label">gaps the suite does not cover yet, each with the test to add</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I designed the test cases

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requirement</strong>One rule the app must follow.</div>
  <div><span class="chain__n">2</span><strong>Analysis</strong>What can vary: inputs, screen sizes, states, the order of actions.</div>
  <div><span class="chain__n">3</span><strong>Technique</strong>The way to cut that into a few tests.</div>
  <div><span class="chain__n">4</span><strong>Test conditions</strong>Each thing to check, in one line.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Test cases</strong>Precondition, steps, expected result.</div>
</div>

### The techniques, in plain words

| Technique | What it means | Where I used it here |
|---|---|---|
| Equivalence partitioning (EP) | Split the inputs into groups the app treats the same way; one value stands for its whole group | Feedback images: JPG or PNG accepted, any other type refused |
| Boundary value analysis (BVA) | Test at each limit and just past it, where mistakes hide | Feedback message: 5,000 characters, then 5,001. Screen width: 320, 360 and 412 px |
| Decision table | List every combination of conditions and the outcome each one must give | A record: is it better than the old one, and was it a trial run |
| State transition | Draw every state and the moves allowed between them; test each move, and try the moves that must be refused | The process panel's five stages; a customer from arrival to posted or gone |

### One worked example: feedback limits

Feedback opens the user's own email app, and the dialog first checks what the user typed and attached.

| Step | What it looks like |
|---|---|
| Requirement | `REQ-FB1` Feedback opens the user's email app with the message written; `BR-08` sets the limits: message up to 5,000 characters, up to 3 images, JPG or PNG, 5 MB each |
| Analysis | Four things vary: message length, number of images, image type, image size. Each has an allowed group and a refused group |
| Technique | BVA for length, count and size: the limit, and just past it. EP for the type: one allowed type, one refused |
| Test conditions | 5,000 characters accepted · 5,001 refused · 3 images accepted · a 4th refused · PNG accepted · GIF refused · 5 MB accepted · over 5 MB refused |
| Test cases | `TC-PRV-10` for the refusals; `TC-PRV-07` for a valid message opening the email app |

One written out:

<div class="aside" markdown>
**TC-PRV-10 · Feedback: what is over a limit is refused, with the reason**

**Precondition.** The app is open and the feedback dialog is showing.

1. Type a message of 5,001 characters. *Expected:* it cannot be sent, and the dialog says the message is too long.
2. Attach three PNG images, then a fourth. *Expected:* the fourth is refused, and the dialog says three is the limit.
3. Attach a GIF. *Expected:* refused; only JPG and PNG are allowed.
4. Attach a 6 MB image. *Expected:* refused, with the 5 MB limit named.
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### The test diagrams

Click a diagram to open it over the page, then zoom and drag.

=== "Payment states"

    **When:** a customer walks into the simulated bank. **Ends:** posted and reconciled at night, or nothing posted. A rejected payment and a customer who walks out must post nothing.

    [![Payment states: arrives, queues, at the desk, then approved and posted, rejected, or walks out](../../images/processville-payment-lifecycle.svg){ .flow loading=lazy }](../../images/processville-payment-lifecycle.svg "Open full size")

<details class="fold" markdown>
<summary>Scenarios by risk <span class="fold__n">9 scenarios</span></summary>

| Scenario | Requirements | Test cases |
|---|---|---|
| A newcomer walks all five stages and switches process halfway | REQ-LP1 to LP3 | TC-LP-01 to 03 |
| The map zooms with the step, in 2D and 3D | REQ-LP4 | TC-LP-04 |
| Reading a process on a phone held upright | REQ-MOB1 | TC-MOB-01 to 03 |
| The sudden question at every screen size | REQ-GM2 | TC-GM-01 to 03 |
| Accessibility of the three main screens | REQ-I18N2 | TC-A11Y-01 to 03 |
| Ledger balances, the end-of-day report adds up, load | REQ-SIM2, SIM4, PERF2 | TC-SIM-01 to 04 |
| No server: data stays on the device, no outside calls, old account keys removed | REQ-ACC1, ACC2, SEC1, GM3 | TC-PRV-01 to 06, 11 |
| Feedback opens the user's email; the app sends nothing | REQ-FB1 | TC-PRV-07, 10 |
| The privacy and terms pages describe the app as it is now | REQ-LG1, LG2 | TC-PRV-08, 09, TC-ACC-05 |

</details>

<details class="fold" markdown>
<summary>What the suite does not cover yet <span class="fold__n">4 gaps</span></summary>

| Gap | Risk if untested | Test to add |
|---|---|---|
| The sudden question arrives at random | It could be cut off on a small screen and nobody would see it | A seed, or a switch in the development build, so the test can summon it |
| The map zoom has no automated test | A step's desks drift out of view after a change | A browser test that checks every desk of the step is in view |
| No real iPhone | Safari handles the drag sheet differently from Chromium | One run on a real phone each release |
| A computer with no email app | Feedback opens nothing, and the user does not know why | Once the owner decides (Q-08): the address shows with a copy button |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
