---
title: Quality assurance · Deposit Book
tags:
  - Deposit Book
  - Quality assurance
---

<p class="crumb"><a href="../">Deposit Book</a></p>

# Quality assurance

<p class="lede">How do you test a page where a wrong number looks exactly like a right one?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

A page about money can fail quietly: a rate from last week, a difference counted over the wrong days, one word that turns a fact into advice. None of these looks broken. So the expected result never comes from the page: it is worked out by hand, or by a second program, from the requirement.

Every requirement of the business analysis has at least one test case, and every case names the technique it comes from.

<div class="facts">
  <div class="fact"><div class="fact__num"><!-- n:reqs -->57<!-- /n --></div><div class="fact__label">requirements, each reached by at least one test case</div></div>
  <div class="fact"><div class="fact__num"><!-- n:cases -->105<!-- /n --></div><div class="fact__label">test cases, traced in the RTM</div></div>
  <div class="fact"><div class="fact__num"><!-- n:techniques -->7<!-- /n --></div><div class="fact__label">techniques, from limits to a second calculation</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I designed the test cases

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requirement</strong>One statement the page must keep.</div>
  <div><span class="chain__n">2</span><strong>Risk</strong>What goes wrong if it fails, and who would notice.</div>
  <div><span class="chain__n">3</span><strong>Technique</strong>The way to cut that into a few tests.</div>
  <div><span class="chain__n">4</span><strong>Expected result</strong>Worked out before the page is opened.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Test the test</strong>Break a copy of the page: the case has to notice.</div>
</div>

A browser runs every case on a fixed day, 22 Dec 2026, with the bank records of that day. The same input gives the same amounts, however often the banks change their rates.

<details class="fold" markdown>
<summary>The techniques, in plain words <span class="fold__n"><!-- n:techniques -->7<!-- /n --> techniques</span></summary>

| Technique | What it means | Where I used it here |
|---|---|---|
| Equivalence partitioning (EP) | One value stands for a group that is treated the same way | Banks that go on by themselves, pay out, keep aside, or are not known |
| State transition | Every allowed move, and the moves that must not happen | New rates arrive while somebody is typing: they wait |
| Second calculation | The amount is worked out again by hand or by another program | The dollars a forgotten day costs |
| Measurement and word check | The drawn page is measured, and its words are read, by a program | No text cut at 320 px; no "should" or "best" in either language |
| Flow walk | One path from start to end, as a person takes it | The whole page with the keyboard only |
| Boundary value analysis (BVA) | On a limit and just past it | 250,000 and 250,001 AUD; 7 days and 1 minute more |
| Error guessing | Mistakes that experience says happen | A bank name that contains code |

</details>

### One worked example: a rate that is too old

| Step | What it looks like |
|---|---|
| Requirement | `R-08.1` a bank last read more than 7 days ago is hidden and counted |
| Risk | An old rate looks exactly like a good one, and a person decides with it |
| Technique | BVA on the 7 days; state transition from shown to hidden |
| Test conditions | Exactly 7 days old · 1 minute more · every bank too old · the person has deposits of their own |
| Test cases | `REC_01` to `REC_03` |

<details class="fold" markdown>
<summary>One of the <!-- n:cases -->105<!-- /n -->, written out <span class="fold__n">END_01</span></summary>

<div class="aside" markdown>
**END_01 · The first screen says what a forgotten day costs**

**Precondition.** The page has just been opened, on 22 Dec 2026. Nothing was typed.

1. Read the first screen. *Expected:* ANZ, 50,000 AUD, 6 months, and no question about a date.
2. Compare the difference with the hand calculation: 50,000 × (5.00% − 3.50%) × 182 ÷ 365. *Expected:* $374.
3. Look for a last day. *Expected:* none, and no days left: they belong to a saved deposit.
</div>

The other <!-- n:others -->104<!-- /n --> follow the same shape. They are all in the download below.

</details>

### Is the test itself any good?

A case that passes on a broken page proves nothing. So a program copies the page, breaks one thing in the copy, and runs the cases written for it: interest counted on 360 days, a plus sign turned into a minus, old rates kept 1 day longer, a sentence that gives advice. A case that does not notice is rewritten.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### The test diagrams

Click a diagram to open it over the page, then zoom and drag.

=== "Test design"

    **Shows:** the path from a requirement to its test cases: the analysis, the technique and the test conditions, with the 7 days worked through.

    <div class="wide" markdown>

    [![Test design: a requirement analysed for what can go wrong, states, days and limits, then the technique that fits, the test conditions and the test cases, with the rule of 7 days worked through](../../images/deposit-book-qa-test-design.svg){ .flow loading=lazy }](../../images/deposit-book-qa-test-design.svg "Open full size")

    </div>

=== "Traceability"

    **Shows:** each group of requirements, and the test cases that cover it.

    <div class="wide" markdown>

    [![Traceability: each group of requirements with its number of test cases and their ids](../../images/deposit-book-qa-traceability.svg){ .flow loading=lazy }](../../images/deposit-book-qa-traceability.svg "Open full size")

    </div>

=== "States of a deposit"

    **Shows:** waiting, running or ended. The day decides, never the person, and what can be compared follows from it.

    <div class="wide" markdown>

    [![States of a deposit: waiting, running and ended, with what can be compared in each and the test cases on each move](../../images/deposit-book-qa-deposit-states.svg){ .flow loading=lazy }](../../images/deposit-book-qa-deposit-states.svg "Open full size")

    </div>

=== "States of a bank's rates"

    **Shows:** shown, read again, kept or hidden, with the test cases on each move.

    <div class="wide" markdown>

    [![States of the rates of one bank: shown for 7 days, read again, last records kept when the bank does not answer, hidden and counted after 7 days](../../images/deposit-book-qa-rate-states.svg){ .flow loading=lazy }](../../images/deposit-book-qa-rate-states.svg "Open full size")

    </div>

<details class="fold" markdown>
<summary>The RTM by group of requirements <span class="fold__n"><!-- n:groups -->18<!-- /n --> rows</span></summary>

<!-- rows:rtm -->

| Requirements | What they cover | Test cases |
|---|---|---|
| G | Goals | END_01, TRY_01, JMP_01, JMP_02, LST_01, MOV_07 |
| R-16 | The forgotten day | END_01, END_02, END_03, END_04, END_05, END_06, END_07, END_13, END_08, END_09, END_10, END_11, END_14 |
| R-17 | If a bank fails | SAF_01, SAF_02, SAF_03, SAF_04 |
| R-06 | Two choices, day by day | END_10, TRY_01, TRY_02, TRY_03, TRY_04, TRY_05, TRY_06, TRY_07, TRY_08, TRY_09, TRY_10, TRY_11, DAY_01, DAY_02, DAY_03, DAY_04, DAY_05, LST_07, LST_10, MOV_01, MOV_02, MOV_03, MOV_04, MOV_05, MOV_06 |
| R-12 | One month apart | JMP_01, JMP_02, JMP_03, JMP_04 |
| R-07 | List of published rates | LST_01, LST_02, LST_03, LST_04, LST_05, LST_06, LST_08 |
| R-08 | Rates that can be trusted | LST_10, LST_11, REC_01, REC_06, REC_07, RUN_03, RUN_01, RUN_02 |
| R-09 | Rates that moved | REC_08 |
| R-13 | Find a bank | FND_01, FND_02, FND_03, FND_04, FND_05, FND_06 |
| R-14 | End of a term | LST_09 |
| R-15 | No rates to show | REC_02, REC_03, REC_04, REC_05 |
| R-01 | Deposit record | END_11, END_14, BOK_01, BOK_02, BOK_03, BOK_04, BOK_05, BOK_11 |
| R-02 | Interest and dates | BOK_06, BOK_07, BOK_09 |
| R-03 | Payment of interest | BOK_08 |
| R-05 | Calendar | END_09, BOK_10 |
| R-04 | Data stays on the device | END_08, PRV_01, PRV_02, PRV_03, PRV_04, PRV_05, OWN_03 |
| R-10 | Languages and screens | END_12, DAY_02, FND_06, SCR_01, SCR_02, SCR_03, SCR_04, SCR_05, SCR_06, SCR_07, SCR_08, SCR_09, SCR_10 |
| R-11 | Own PC and online copy | OWN_01, OWN_02, OWN_03, OWN_04, OWN_05, OWN_06 |

<!-- /rows:rtm -->

</details>

## Download

The test case pack has the requirements, the complete RTM and every test case with its technique, precondition, steps, data and expected result. The diagrams come as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Deposit-Book-Test-Case.xlsx" download>Download the test case pack (.xlsx)</a><a class="btn btn--solid" href="../../../downloads/Deposit-Book-QA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../ba/">Business analysis</a></div>
