---
title: Quality assurance (QA) · Ngũ Thuật
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# Quality assurance (QA)

<p class="lede">Does it still work after every change?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-tested"><b>Level 2</b><strong>How I tested</strong>Risk, scenarios, kinds of test</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Traceability, every case, every defect</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Around fifty Playwright files open every learning screen and check it, and a performance test holds screen changes under 200 ms (the median is 8 ms).

Across two rounds I designed 34 test cases from the requirements. 29 passed, 4 wait on a person (a listening test and real phones), and 1 failed on the live site because its fix had not been promoted yet. Eight defects were found and all eight are fixed.

<div class="facts">
  <div class="fact"><div class="fact__num">34</div><div class="fact__label">test cases, each tied to a requirement</div></div>
  <div class="fact"><div class="fact__num">29 · 4 · 1</div><div class="fact__label">passed, not run yet, failed</div></div>
  <div class="fact"><div class="fact__num">8 of 8</div><div class="fact__label">defects fixed, none open</div></div>
  <div class="fact"><div class="fact__num">825 / 825</div><div class="fact__label">quotes found in the book by the source check</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I tested

The test basis is the requirements workbook. I grouped the requirements into five scenarios by what would hurt most if it broke, then chose a kind of test for each.

| Scenario | What is at risk | Requirements | Risk | Kind of test | Cases |
|---|---|---|---|---|---|
| SC-01 | A newcomer opens a lesson and reads the summary first, the book folded | REQ-L1, L2 | High | Browser automation | TC-L1-01, L2-01 |
| SC-02 | Words on a lesson screen that mislead | REQ-L3, L4 | Medium | Browser automation on 6 screens | TC-L3-01, L4-01 |
| SC-03 | Screens change fast; the server answers when busy | REQ-P1, P2 | High | Timing inside the browser | TC-P1-01, P2-01 |
| SC-04 | Quotes are real; the voice is clean | REQ-S1, V1, V2 | Medium | Source-check script, code search, listening | TC-S1-01, V1-01 to 03, V2-01 |
| SC-05 | Every main screen at phone, tablet and desktop width | NFR-R1 to R4 | High | Measuring script plus reading the screenshots | TC-R1-01 to 07 |

A second round added privacy flows on the web app (TC-R2-01 to 14) after the legal review.

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requirement</strong>With its acceptance criteria.</div>
  <div><span class="chain__n">2</span><strong>Scenario</strong>What could go wrong, and how badly.</div>
  <div><span class="chain__n">3</span><strong>Test case</strong>Steps, data, expected result.</div>
  <div><span class="chain__n">4</span><strong>Run</strong>Automated where it can be repeated.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Defect or pass</strong>A defect goes to the role that owns the fix.</div>
</div>

### Where it ran

| Environment | Screen | Suites | Result |
|---|---|---|---|
| Chromium under Playwright, Windows 11 | 1424 by 900 | Lesson and performance suites | <span class="st st--ok">Pass</span> |
| Chromium under Playwright | 360, 390 and 430 px wide | Layout suites for both builds | <span class="st st--ok">Pass</span> |
| Chromium under Playwright | 768, 1280 and 1920 px wide | Layout suites for both builds | <span class="st st--ok">Pass</span> |
| My own Chrome and speakers | Main screen | Listening to the breathing voice | <span class="st st--wait">Not run</span> |
| Safari on iOS, Chrome on Android | Real phones | Web app: sign in, chart, hexagram, rotate | <span class="st st--wait">Not run</span> |

No real personal data was used in any run.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Traceability: story to requirement to test <span class="fold__n">6 rows</span></summary>

| Story | Requirements | Test cases | Result |
|---|---|---|---|
| US-01 Screens appear at once | REQ-P1, P2 | TC-P1-01, P2-01 | <span class="st st--ok">2 of 2 passed</span> |
| US-02 Main idea first, then the book | REQ-L1 to L4, S1 | TC-L1-01, L2-01, L3-01, L4-01, S1-01 | <span class="st st--ok">5 of 5 passed</span> |
| US-03 A natural breathing voice | REQ-V1, V2 | TC-V1-01 to 03, V2-01 | <span class="st st--wait">2 passed, 2 not run</span> |
| US-04 Why the orbit has options | REQ-T1 | TC-T1-01 | <span class="st st--ok">Passed</span> |
| US-05 Phone and desktop | NFR-R1 to R4 | TC-R1-01 to 07, R2-11 to 14 | <span class="st st--wait">9 passed, 1 not run, 1 failed</span> |
| US-06 Know where data is and delete it | REQ-LG1 to LG3 | TC-R2-01 to 10 | <span class="st st--wait">9 passed, 1 not run</span> |

One more case, TC-SEC-01, runs the attack tests and belongs to no story.

</details>

<details class="fold" markdown>
<summary>Round 1 test cases: lessons, speed, sources <span class="fold__n">13 rows</span></summary>

| ID | Test | Type | Priority | Status |
|---|---|---|---|---|
| TC-L1-01 | A step opens with the summary and a line saying which quotes it was drawn from | Display | High | <span class="st st--ok">Pass</span> |
| TC-L2-01 | The book's words are folded: "The book says N quotes, press to open" | Display | High | <span class="st st--ok">Pass</span> |
| TC-L3-01 | The old "look up more" label is gone; the secondary menu reads "See more (when needed)", on 6 screens | Display | Medium | <span class="st st--ok">Pass</span> |
| TC-L4-01 | No question, quiz or review card on a lesson screen, on 6 screens | Display | Medium | <span class="st st--ok">Pass</span> |
| TC-T1-01 | The orbit lesson no longer says "school"; the comparison table names the path | Display | Medium | <span class="st st--ok">Pass</span> |
| TC-P1-01 | Changing between 6 lesson screens shows the new one within 200 ms | Logic | High | <span class="st st--ok">Pass: median 8 ms, worst 16 ms</span> |
| TC-P2-01 | The library tree request answers within 5 s | Logic | Medium | <span class="st st--ok">Pass: 84 ms</span> |
| TC-S1-01 | Every quote on a card is word for word and found to the line | Logic | High | <span class="st st--ok">Pass: 825 of 825</span> |
| TC-V1-01 | The voice is not stretched or pitch-shifted (the cause of the rough sound) | Logic | Medium | <span class="st st--ok">Pass</span> |
| TC-V1-02 | Listen to the breathing voice | Display | Medium | <span class="st st--ok">Pass after the fix to BUG-001</span> |
| TC-V1-03 | Listen again after the fix | Display | Medium | <span class="st st--wait">Not run</span> |
| TC-V2-01 | Each prompt rests on one quote | Logic | Low | <span class="st st--wait">Not run</span> |
| TC-SEC-01 | Attack tests against the desktop build | Logic | High | <span class="st st--ok">Pass: 20 of 20</span> |

</details>

<details class="fold" markdown>
<summary>Round 2 test cases: every width, then privacy <span class="fold__n">21 rows</span></summary>

| ID | Test | Type | Priority | Status |
|---|---|---|---|---|
| TC-R1-01 | Desktop build: 13 screens at 6 widths, no sideways scroll, nothing spilling or cut, no script error | Responsive | High | <span class="st st--ok">Pass</span> |
| TC-R1-02 | Web app: 6 screens at 6 widths, same checks | Responsive | High | <span class="st st--ok">Pass</span> |
| TC-R1-03 | Study build on a phone: the closed chat panel takes no Tab focus; its button opens it | Accessibility | High | <span class="st st--ok">Pass</span> |
| TC-R1-04 | Every picture lesson at 320, 375, 500 and 768 px | Responsive | High | <span class="st st--ok">Pass</span> |
| TC-R1-05 | Reopen the chart screen after submitting an invalid date | Negative | High | <span class="st st--ok">Pass</span> |
| TC-R1-06 | Hide "how to learn", then bring it back | Functional | Medium | <span class="st st--ok">Pass</span> |
| TC-R1-07 | A real iPhone and Android phone on the web app | Compatibility | High | <span class="st st--wait">Not run</span> |
| TC-R2-01 | Privacy notice has every section, names where data is kept and the age limit, exists in English, linked from the menu | Functional | High | <span class="st st--ok">Pass</span> |
| TC-R2-02 | Sign up without ticking consent | Negative | High | <span class="st st--ok">Pass: refused</span> |
| TC-R2-03 | Sign up with consent writes a consent record | Functional | High | <span class="st st--ok">Pass</span> |
| TC-R2-04 | Delete account: button locked until "I understand" is ticked; afterwards signed out and sent home | Functional | High | <span class="st st--ok">Pass</span> |
| TC-R2-05 | Delete account when the server function is missing | Negative | Medium | <span class="st st--ok">Pass</span> |
| TC-R2-06 | A stranger, or a forged token, calls the delete function on the live server | Security | High | <span class="st st--ok">Pass: refused</span> |
| TC-R2-07 | On the live site: make a test account, save a chart, delete the account, sign in again | Functional | High | <span class="st st--wait">Not run</span> |
| TC-R2-08 | Terms of use has every section and an English version; the consent box links to both documents | Functional | High | <span class="st st--ok">Pass</span> |
| TC-R2-09 | An older account with no consent record presses Save | Functional | High | <span class="st st--ok">Pass: asked first</span> |
| TC-R2-10 | An account that already consented presses Save | Functional | Medium | <span class="st st--ok">Pass</span> |
| TC-R2-11 | Chart on the web at 390 px: patterns sit below the grid | Display | Medium | <span class="st st--ok">Pass</span> |
| TC-R2-12 | Layout suite on the preview build | Display | High | <span class="st st--ok">Pass</span> |
| TC-R2-13 | Layout suite on the live site | Display | High | <span class="st st--no">Fail: BUG-004 fixed in preview, not yet live at the time</span> |
| TC-R2-14 | Story lesson at 1920 px | Display | Low | <span class="st st--ok">Pass</span> |

</details>

<details class="fold" markdown>
<summary>Defect log <span class="fold__n">8 rows</span></summary>

Severity runs from S1, the app cannot be used, to S4, cosmetic.

| ID | Where and what | Severity | Found by | Status |
|---|---|---|---|---|
| BUG-001 | Breathing timer: the voice rushed, and at times two prompts overlapped | S2 | Listening test | Fixed |
| BUG-002 | Model evaluation page on a phone: a card cut at the right edge | S3 | Layout suite | Fixed |
| BUG-003 | Study build, chat panel closed at 1180 px and under: invisible buttons still took Tab focus | S2 | Layout suite | Fixed |
| BUG-004 | Web hexagram: script error when leaving the screen while the cast animation ran | S3 | Layout suite | Fixed |
| BUG-005 | Web chart at 390 px: the birth date field spilled into the hour field | S2 | Layout suite | Fixed |
| BUG-006 | Web at 360 px: the help button cut, the screen name cut off | S3 | Layout suite | Fixed |
| BUG-007 | Chart: reopening the screen after an invalid date gave a script error | S2 | Layout suite | Fixed |
| BUG-008 | Picture lessons: "how to learn" could not be brought back once hidden | S3 | Layout suite | Fixed |

A ninth fault came from a suite written for one day's changes. Its first run passed 3 of 8. Four of the failures were my test not opening a menu first. One was real: a selector marked hidden was still showing because a later style rule overrode it. One line of CSS fixed the app, I fixed the test, and the suite passed 8 of 8.

</details>

<details class="fold" markdown>
<summary>What did not go to plan <span class="fold__n">and what is left</span></summary>

**Three early failures were my tests, not the app.** One forgot to press "start learning". One aimed at the wrong selector on a screen with two similar ones. One read the text of a table that was still folded. I fixed the tests and said so in the report.

**A wording mismatch.** The acceptance criterion said "summarised from N quotes"; the app says "written by the machine from N quotes". Same meaning, but I sent it back to analysis so the criterion and the screen agree.

**Still at risk.**

- Speed was measured on an idle machine. The first open of each screen is not measured on its own.
- The desktop build has no version control, so the suite does not run by itself after each change.
- Nobody has run the web app on a real phone yet.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../ux/">UX design</a><a href="../engineering/">System development</a><a href="../security/">Security and privacy</a></div>
