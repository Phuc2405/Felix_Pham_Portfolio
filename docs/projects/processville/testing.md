---
title: Testing · Processville
tags:
  - Processville
  - Tester
---

<p class="crumb"><a href="../">Processville</a></p>

# Testing

<p class="lede">Is it ready to share, and what is still not covered?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The app already had thousands of unit tests. My job was to find what they did not cover, and the answer was what a person sees: narrow phones, keyboard access, and one feature that arrives at random. Then, when the account was removed, to prove that nothing leaves the device.

40 test cases, traced to the requirements. 28 pass, and all 11 privacy cases pass on the live site. No open defect touches money, the ledger or personal data.

<div class="facts">
  <div class="fact"><div class="fact__num">28 · 4 · 3 · 1</div><div class="fact__label">passed, failed, not run, blocked. 4 more retired with the account</div></div>
  <div class="fact"><div class="fact__num">11 / 11</div><div class="fact__label">privacy cases passed on the live site, 12 Dec 2026</div></div>
  <div class="fact"><div class="fact__num">4</div><div class="fact__label">open defects: one S2, two S3, one S4. No S1</div></div>
  <div class="fact"><div class="fact__num">6 / 6</div><div class="fact__label">user stories covered by at least one test</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I tested

<div class="chain">
  <div><span class="chain__n">1</span><strong>Scenario</strong>What could go wrong for a user, ranked by risk.</div>
  <div><span class="chain__n">2</span><strong>Requirement</strong>Each scenario points at the requirements it protects.</div>
  <div><span class="chain__n">3</span><strong>Test case</strong>Precondition, steps, expected result; automated where it pays.</div>
  <div><span class="chain__n">4</span><strong>Run</strong>On the live site, at desktop and phone widths.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Defects and gaps</strong>Each failure gets a severity and an owner; each untested case a reason.</div>
</div>

### How I read a result

| Result | Meaning |
|---|---|
| Pass | Ran, and the expected result was seen |
| Fail | Ran, and a defect is logged against it |
| Not run | Not yet run; the reason is written down |
| Blocked | Cannot be run until something changes, such as a way to summon a feature |
| N/A | Retired, because the feature was removed on purpose |

### Severity

| Level | Meaning |
|---|---|
| S1 | The app cannot be used, or money or data is wrong |
| S2 | A main task is hard for some users, such as keyboard users |
| S3 | A task works, but badly on some screens |
| S4 | Cosmetic |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Diagrams

Pick one. Click a diagram to open it over the page, then zoom and drag.

=== "Traceability"

    **Shows:** each requirement, its story, and the test cases with their latest result. Red dashes are links with no result yet.

    [![Traceability: requirements to user stories to test cases, coloured by result](../../images/processville-traceability.svg){ .flow loading=lazy }](../../images/processville-traceability.svg "Open full size")

=== "Payment states"

    **When:** a customer walks into the simulated bank. **Ends:** posted and reconciled at night, or nothing posted.

    [![Payment states: arrives, queues, at the desk, then approved and posted, rejected, or walks out](../../images/processville-payment-lifecycle.svg){ .flow loading=lazy }](../../images/processville-payment-lifecycle.svg "Open full size")

<details class="fold" markdown>
<summary>Test cases <span class="fold__n">40 cases</span></summary>

| ID | Test | Status |
|---|---|---|
| TC-LP-01 | First visit shows only the overview; the map is dimmed | <span class="st st--ok">Pass</span> |
| TC-LP-02 | Five stages in order; a way back from every stage after the first | <span class="st st--ok">Pass</span> |
| TC-LP-03 | Go to another process and return: restart at the overview | <span class="st st--ok">Pass</span> |
| TC-LP-04 | The map zooms to hold the desks of the step being read, 2D and 3D | <span class="st st--wait">Not run</span> |
| TC-LP-05 | Text size steps down and up and survives a reload | <span class="st st--ok">Pass</span> |
| TC-AC-01 | All chapters listed, with the count done | <span class="st st--ok">Pass</span> |
| TC-AC-02 | "Simulate this flow" closes the library and runs the flow | <span class="st st--ok">Pass</span> |
| TC-SIM-01 | Every finished transaction posts balanced entries | <span class="st st--ok">Pass</span> |
| TC-SIM-02 | End-of-day report adds up; contributions total 100% | <span class="st st--ok">Pass</span> |
| TC-SIM-03 | 100,000 transactions at more than 10,000 postings a second, books balanced | <span class="st st--ok">Pass</span> |
| TC-SIM-04 | An ordinary day has deposits maturing and card fees falling due | <span class="st st--ok">Pass</span> |
| TC-GM-01 | The sudden question covers the case desk from 320 to 1920 px | <span class="st st--wait">Not run</span> |
| TC-GM-02 | The day's clock keeps running; the countdown is clear | <span class="st st--wait">Not run</span> |
| TC-GM-03 | Time runs out with no answer: handled as the rule says | <span class="st st--no">Blocked: cannot be summoned</span> |
| TC-GM-04 | A desk: decision, consequence, posting, accuracy | <span class="st st--ok">Pass</span> |
| TC-ACC-01 to 04 | Nickname, sync, anonymous read, one user reading another | N/A: retired 10 Dec 2026 |
| TC-ACC-05 | Terms and privacy pages open without signing in | <span class="st st--ok">Pass</span> |
| TC-PRV-01 | The content policy lets the browser call only the site itself | <span class="st st--ok">Pass</span> |
| TC-PRV-02 | Learning and playing: 0 requests to other sites, 0 console errors | <span class="st st--ok">Pass</span> |
| TC-PRV-03 | The shipped code has no database, form service or Google sign-in | <span class="st st--ok">Pass</span> |
| TC-PRV-04 | No sign-in, account or nickname on any screen | <span class="st st--ok">Pass</span> |
| TC-PRV-05 | Start removes the old sign-in keys and scoreboard copy, keeps progress and records | <span class="st st--ok">Pass</span> |
| TC-PRV-06 | "Your records" survive a reload | <span class="st st--ok">Pass</span> |
| TC-PRV-07 | Feedback opens the user's email with the message written; the app sends nothing | <span class="st st--ok">Pass</span> |
| TC-PRV-08 | The privacy page says no personal data is collected | <span class="st st--ok">Pass</span> |
| TC-PRV-09 | Terms are public, with the under-13 line and "not advice" | <span class="st st--ok">Pass</span> |
| TC-PRV-10 | Feedback over 5,000 characters, a fourth image, a GIF or a 6 MB image is refused with the reason | <span class="st st--ok">Pass</span> |
| TC-PRV-11 | "Start over", once confirmed, clears every day run, the ledger and progress | <span class="st st--ok">Pass</span> |
| TC-MOB-01 | At 390 by 844 the panel is a sheet under the map | <span class="st st--ok">Pass</span> |
| TC-MOB-02 | The sheet stops at three heights | <span class="st st--ok">Pass</span> |
| TC-MOB-03 | Top bar on one row at 320, 360 and 412 px | <span class="st st--no">Fail at 320 px</span> |
| TC-A11Y-01 to 03 | Mode chooser, map and top bar, process panel: no serious finding | <span class="st st--no">Fail</span> |
| TC-NF-01 | No untranslated text; switching language keeps your place | <span class="st st--ok">Pass</span> |
| TC-NF-02 | A new version replaces the old one; opens offline | <span class="st st--ok">Pass</span> |
| TC-NF-03 | No secret key in the shipped code; security headers present | <span class="st st--ok">Pass</span> |

</details>

<details class="fold" markdown>
<summary>Defect log <span class="fold__n">7 rows</span></summary>

| ID | Where and what | Status |
|---|---|---|
| BUG-001 · S3 | Top bar at 320 px: the menu drops to a second row | Open |
| BUG-002 · S2 | Map: a region hidden from screen readers holds buttons that take keyboard focus | Open, fix first |
| BUG-003 · S3 | Desk buttons on the map are under 24 px and close together | Open: the owner decides fix or exception |
| BUG-004 · S3 | The "who takes part" button lacked contrast | Closed |
| BUG-005 · S4 | Text-size buttons: the spoken name does not contain the visible text | Open |
| BUG-006 · S4 | Timing tests failed when the whole suite ran on a busy machine | Closed |
| BUG-007 · S3 | On a 300 px panel the view did not scroll to the last card | Closed |

</details>

<details class="fold" markdown>
<summary>Where it ran <span class="fold__n">6 rows</span></summary>

| Environment | Suite | Result |
|---|---|---|
| Chromium, 1280 by 720, live site, 12 Dec 2026 | Privacy cases TC-PRV | <span class="st st--ok">Pass</span> |
| Chromium, 1280, 390 and 320 to 412 px, 12 Dec 2026 | Phone, accessibility and privacy rerun | <span class="st st--no">Fail: BUG-001, 002, 003, 005 still open</span> |
| Chromium as an iPhone, 390 by 844, touch | Sheet under the map | <span class="st st--ok">Pass</span> |
| Chromium, 320, 360 and 412 px | Top bar on one row | <span class="st st--no">Fail at 320</span> |
| Chromium, 1280 by 720 | Accessibility scan | <span class="st st--no">Fail</span> |
| Safari on a real iPhone | Sheet and sudden question | <span class="st st--wait">Not run</span> |

</details>

<details class="fold" markdown>
<summary>Risks left and lessons <span class="fold__n">3 and 2</span></summary>

**Risks left.**

- The sudden question has not been checked on a small screen, because it cannot be summoned.
- After many automated visits, the host shows a security check to the test browser. I did not try to bypass it.
- Nothing yet tells the owner when the app fails on a user's machine.

**Lessons.**

- A test for "one row" must compare the centres of the buttons, not their top edges, because the buttons differ in height. My first version got this wrong.
- Removing a feature needs tests too: the privacy cases prove the account is really gone, not just hidden.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">Engineering</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
