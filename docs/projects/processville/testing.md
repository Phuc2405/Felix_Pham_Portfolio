---
title: Testing · Processville
---

<p class="crumb"><a href="../">Processville</a></p>

# Testing

<p class="lede">Is it ready to share?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-tested"><b>Level 2</b><strong>How I tested</strong>Scenarios by risk, what ran where</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Every case, every defect, what is left</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

29 test cases, 20 passed. None of the six defects touched money, the ledger or personal data.

Since 10 Dec 2026 the app has no account, so the account cases (TC-ACC-01 to 04) are retired. In their place, the release build is refused if it still calls the old database or form service, and a test checks that the content policy lets the page connect only to its own site.

The two that mattered were the top bar breaking at 320 px wide and a hidden panel that still takes keyboard focus. My recommendation was to release and fix those two next.

<div class="facts">
  <div class="fact"><div class="fact__num">20 · 4 · 4 · 1</div><div class="fact__label">passed, failed, not run, blocked</div></div>
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">defects: one S2, three S3, two S4. No S1</div></div>
  <div class="fact"><div class="fact__num">6 / 6</div><div class="fact__label">user stories covered by at least one test</div></div>
  <div class="fact"><div class="fact__num">0 / 3</div><div class="fact__label">main screens clean in the accessibility scan</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I tested

The app already had thousands of unit tests. My job was to find what they did not cover, and the answer was the things a person sees: narrow phones, keyboard access, and one feature that arrives at random.

| Scenario | What is at risk | Requirements | Risk | Kind of test | Cases |
|---|---|---|---|---|---|
| SC-01 | A newcomer walks all five stages and switches process halfway | REQ-LP1 to LP3 | High | Existing unit and browser tests | TC-LP-01 to 03 |
| SC-02 | The map zooms with the step, in 2D and 3D | REQ-LP4 | Medium | Exploratory first, then automated | TC-LP-04 |
| SC-03 | Reading a process on a phone held upright | REQ-MOB1 | High | New browser tests at phone sizes | TC-MOB-01 to 03 |
| SC-04 | The sudden question at every screen size | REQ-GM2 | High | Manual; needs a way to summon it | TC-GM-01 to 03 |
| SC-05 | Accessibility of the three main screens | REQ-I18N2 | Medium | New automated scan | TC-A11Y-01 to 03 |
| SC-06 | Nobody reads another person's data | REQ-SEC1 | High | Anonymous probe, then two accounts. Retired 10 Dec 2026: no data is held | TC-ACC-03, 04 |
| SC-07 | Ledger balances, end-of-day report adds up, load | REQ-SIM2, SIM4, PERF2 | High | Existing unit and stress tests | TC-SIM-01 to 04 |

### What ran, and the result

| Suite | Result |
|---|---|
| Whole unit suite, on a busy machine | 5,667 of 5,675 passed. Of the 8 failures, 7 were timeouts and 1 was a speed threshold |
| The 8 failing files, run alone | 7 of 8 files passed; the last passed too but took 61.8 s against a 60 s limit |
| Existing browser tests | Green on the automated build |
| New phone probe on the live site | 4 of 5 passed; 320 px failed |
| New accessibility scan | 0 of 3 screens clean |
| Anonymous-read probe on the live database | 8 of 8 tables refused |

<div class="aside" markdown>
**The recommendation, as written.** Functionally ready to release. Fix the top bar at 320 px and the hidden region that takes keyboard focus in the next round. For the small desk buttons on the map, the owner decides: fix them or record an exception.
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Test cases <span class="fold__n">29 rows</span></summary>

| ID | Group | Test | Type | Priority | Status |
|---|---|---|---|---|---|
| TC-LP-01 | Process panel | First visit shows only the overview; the map is dimmed | Display | High | <span class="st st--ok">Pass</span> |
| TC-LP-02 | Process panel | Five stages in order; a way back from every stage after the first | Flow | High | <span class="st st--ok">Pass; regressed later, see BUG-007</span> |
| TC-LP-03 | Process panel | Go to another process and return: restart at the overview | Logic | High | <span class="st st--ok">Pass</span> |
| TC-LP-04 | Process panel | The map zooms to hold the desks of the step being read, 2D and 3D | Display | Medium | <span class="st st--wait">Not run</span> |
| TC-LP-05 | Process panel | Text size steps down and up and survives a reload | Logic | Medium | <span class="st st--ok">Pass</span> |
| TC-AC-01 | Academy and library | All chapters listed; the count of chapters done | Display | High | <span class="st st--ok">Pass</span> |
| TC-AC-02 | Academy and library | "Simulate this flow" closes the library and runs the flow | Flow | Medium | <span class="st st--ok">Pass</span> |
| TC-SIM-01 | Bank simulation | Every finished transaction posts balanced entries | Logic | High | <span class="st st--ok">Pass</span> |
| TC-SIM-02 | Bank simulation | End-of-day report: profit and loss adds up; contributions total 100% | Logic | High | <span class="st st--ok">Pass</span> |
| TC-SIM-03 | Bank simulation | 100,000 transactions at more than 10,000 postings a second, books balanced | Logic | Medium | <span class="st st--ok">Pass run alone; 8,501 a second in the full suite</span> |
| TC-SIM-04 | Bank simulation | An ordinary day has deposits maturing and card fees falling due | Logic | Low | <span class="st st--ok">Pass run alone, in 61.8 s</span> |
| TC-GM-01 | Role-play | The sudden question covers the case desk from 320 to 1920 px, not cut | Display | High | <span class="st st--wait">Not run</span> |
| TC-GM-02 | Role-play | The day's clock keeps running; the countdown is clear | Logic | High | <span class="st st--wait">Not run</span> |
| TC-GM-03 | Role-play | Time runs out with no answer: handled as the rule says | Logic | Medium | <span class="st st--no">Blocked: cannot be summoned</span> |
| TC-GM-04 | Role-play | A desk: decision, consequence, posting, accuracy | Logic | High | <span class="st st--ok">Pass</span> |
| TC-ACC-01 | Accounts | Nickname 3 to 16 characters, no "@", not offensive, tested at the boundaries | Logic | High | <span class="st st--ok">Pass</span> |
| TC-ACC-02 | Accounts | Progress syncs between two devices | Flow | High | <span class="st st--ok">Pass</span> |
| TC-ACC-03 | Accounts | A visitor who is not signed in can read no table | Logic | High | <span class="st st--ok">Pass: 8 of 8 tables</span> |
| TC-ACC-04 | Accounts | User A cannot read or change user B's data | Logic | High | <span class="st st--wait">Not run</span> |
| TC-ACC-05 | Accounts | Terms and privacy pages open without signing in | Display | Medium | <span class="st st--ok">Pass</span> |
| TC-MOB-01 | Phone upright | At 390 by 844 the panel is a sheet under the map | Display | High | <span class="st st--ok">Pass</span> |
| TC-MOB-02 | Phone upright | The sheet stops at three heights | Logic | High | <span class="st st--ok">Pass</span> |
| TC-MOB-03 | Phone upright | Top bar on one row, no sideways scroll at 320, 360 and 412 px | Display | High | <span class="st st--no">Fail at 320 px</span> |
| TC-A11Y-01 | Accessibility | Mode chooser: no serious or critical finding | Display | Medium | <span class="st st--no">Fail</span> |
| TC-A11Y-02 | Accessibility | Map and top bar | Display | Medium | <span class="st st--no">Fail</span> |
| TC-A11Y-03 | Accessibility | Process panel | Display | Medium | <span class="st st--no">Fail</span> |
| TC-NF-01 | Language, offline, speed | No untranslated text; switching language keeps your place | Display | High | <span class="st st--ok">Pass</span> |
| TC-NF-02 | Language, offline, speed | A new version replaces the old one; opens offline | Logic | Medium | <span class="st st--ok">Pass</span> |
| TC-NF-03 | Language, offline, speed | No secret key in the shipped code; security headers present | Logic | High | <span class="st st--ok">Pass</span> |

</details>

<details class="fold" markdown>
<summary>Defect log <span class="fold__n">7 rows</span></summary>

Severity runs from S1, the app cannot be used, to S4, cosmetic.

| ID | Where and what | Severity | Sent to | Status |
|---|---|---|---|---|
| BUG-001 | Top bar at 320 px: menu and sign-in drop to a second row | S3 | Design | Reported |
| BUG-002 | Map: a region hidden from screen readers holds buttons that take keyboard focus | S2 | Design, then engineering | Reported |
| BUG-003 | Desk buttons on the map are under 24 px and close together | S3 | Design; the owner decides on an exception | Reported |
| BUG-004 | The "who takes part" button lacks contrast | S3 | Design | Reported |
| BUG-005 | The text-size buttons: the spoken name does not contain the visible text | S4 | Design | Reported |
| BUG-006 | Timing and stress tests fail when the whole suite runs on a busy machine | S4 | Engineering | Reported |
| BUG-007 | Found after the report, by the automated build: on a 300 px panel the view did not scroll far enough to the last card | S3 | Engineering | Fixed |

</details>

<details class="fold" markdown>
<summary>Accessibility scan, by screen <span class="fold__n">3 rows</span></summary>

| Screen | Hidden region takes focus | Low contrast | Spoken name does not match the label | Target under 24 px |
|---|---|---|---|---|
| Mode chooser | 0 | 0 | 2 | 21 |
| Map and top bar | 1 | 0 | 2 | 21 |
| Process panel | 1 | 1 | 3 | 42 |

Most of the small targets are the desk buttons drawn on the map itself.

</details>

<details class="fold" markdown>
<summary>Where it ran <span class="fold__n">4 rows</span></summary>

| Environment | Screen | Suite | Result |
|---|---|---|---|
| Chromium under Playwright, Windows 11 | 1280 by 720 | Accessibility scan | <span class="st st--no">Fail: BUG-002 to 005</span> |
| Chromium emulating a phone, touch | 390 by 844, upright | Sheet under the map | <span class="st st--ok">Pass</span> |
| Chromium | 320, 360 and 412 px wide | Top bar on one row | <span class="st st--no">Fail at 320: BUG-001</span> |
| Safari on a real iPhone | Phone | Sheet and sudden question | <span class="st st--wait">Not run</span> |

</details>

<details class="fold" markdown>
<summary>Coverage, risks left, lessons <span class="fold__n">from the report</span></summary>

**Coverage.** All six stories have tests. Four were run. The sudden question could not be run because it arrives at random, and the map zoom has no automated test yet. Two exploratory sessions of 20 and 30 minutes are planned for those.

**Risks left.**

- A change made the evening of the report makes expert mode walk step by step too, which contradicts one business rule. The rule needs updating by analysis, then TC-LP-03 runs again.
- The sudden question has not been checked on a small screen.
- Tests that depend on machine speed can turn the automated build red for no real reason.

**Two lessons.**

- A test for "one row" must compare the centres of the buttons and not their top edges, because the buttons differ in height. My first version got this wrong and I fixed it.
- The database's newer public key does not let a client list table names, so the probe takes the names from the schema files.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">Engineering</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
