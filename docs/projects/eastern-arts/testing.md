---
search:
  exclude: true
title: Quality assurance · Ngũ Thuật
tags:
  - Ngũ Thuật
  - Quality assurance
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# Quality assurance

<p class="lede">How were the test cases derived?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Two things must hold here: a chart or a date has to be right, and nothing a visitor types may leave their device. I started from the requirements, asked what would hurt most if it broke, and chose a technique for each.

Cases that repeat after every change are automated in a real browser; the ones that need an ear or a hand, such as the reading voice, are written as steps for a person.

<div class="facts">
  <div class="fact"><div class="fact__num">31</div><div class="fact__label">test cases, each naming what it protects</div></div>
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">screen widths, from a small phone to a wide desktop</div></div>
  <div class="fact"><div class="fact__num">64</div><div class="fact__label">hexagrams, each checked against the table in the book</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I designed the test cases

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requirement</strong>One rule the app must follow.</div>
  <div><span class="chain__n">2</span><strong>Analysis</strong>What can vary, and what would hurt most if it broke.</div>
  <div><span class="chain__n">3</span><strong>Technique</strong>The way to cut that into a few tests.</div>
  <div><span class="chain__n">4</span><strong>Test conditions</strong>Each thing to check, in one line.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Test cases</strong>Precondition, steps, expected result.</div>
</div>

<details class="fold" id="the-techniques-in-plain-words" markdown>
<summary>The techniques, in plain words <span class="fold__n">5 techniques</span></summary>

| Technique | What it means | Where I used it here |
|---|---|---|
| Equivalence partitioning (EP) | One value stands for a group the app treats the same way | Importing a notebook: the app's own file, the same file again, a file from somewhere else |
| Boundary value analysis (BVA) | Test at each limit and just past it | Screen widths: the smallest and largest supported, 360 and 1920 px, and the sizes where the layout changes |
| Decision table | Every combination of conditions, with its outcome | Good days: the points of each reason, or what the book lists for a task, give Good, Fair or Poor; a clash is always Poor |
| State transition | Test each move between states | A saved chart: saved, exported, deleted, imported, opened again |
| Comparison testing | The app's answer is compared with one already known to be right | All 64 hexagrams against the table in the book; charts against the book's rules, and against five charts printed in another book |

</details>

### One worked example: moving a notebook to another device

| Step | What it looks like |
|---|---|
| Requirement | `REQ-W2` Export the notebook to a file and import it elsewhere; importing merges and skips duplicates |
| Analysis | The file can be the app's own, one already imported, or something else. The notebook can be empty or already hold the same items |
| Technique | EP for the kind of file; state transition for the notebook: saved, deleted, imported |
| Test conditions | The export holds every item · importing into an empty notebook brings them back · importing again adds nothing · a foreign file is refused and the notebook stays as it was |
| Test case | `TC-R3-05`, which also checks that nothing is sent outside the site on the way |

<details class="fold" markdown>
<summary>One test case, written out <span class="fold__n">TC-R3-05</span></summary>

<div class="aside" markdown>
**TC-R3-05 · My notebook: save, export, delete, import**

**Precondition.** The web app at phone width, 390 px, with an empty notebook. A made-up birth date: 15 May 1990.

1. Make a Zi Wei chart and press Save to notebook. *Expected:* a message says it is saved.
2. Switch to the print view. *Expected:* only the chart is on the page: no menu, no top bar, no form.
3. Cast a hexagram and save it. *Expected:* My notebook lists two items.
4. Press Export notebook. *Expected:* a file named with today's date, holding one chart and one hexagram.
5. Delete both items. *Expected:* the notebook is empty.
6. Import the file, then import it again. *Expected:* two items after the first import, still two after the second.
7. Import a file that is not a notebook. *Expected:* refused, with the reason.
8. Open the chart from the notebook. *Expected:* the same chart is drawn.

Throughout: no request goes outside the site, and no script error appears.
</div>

</details>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>From requirement to test <span class="fold__n">10 rows</span></summary>

| What is protected | Requirements | Kind of test | Cases |
|---|---|---|---|
| Stars sit where the books put them | REQ-Z1, Z3 | Comparison with one book's rules for every birth year, month and hour, and with five charts printed in another; then the chart on screen | TC-Z1-01 to 03, Z2-01, Z5-01 |
| Every hexagram matches the table in the book | REQ-H1, H3 | Comparison line by line; then coins and reading on screen | TC-H1-01, H2-01, H3-01 |
| Good days follow the book, with and without a task | REQ-C4 to C8 | Browser automation over every one of the 30 days, in both languages | TC-C4-01, C4-02, C7-01 |
| Lessons are for reading, with no quiz | REQ-L4 | Browser automation on the lesson screens | TC-L4-01 |
| Screens change fast | REQ-P1 | Timing inside the browser | TC-P1-01 |
| The breathing voice is clear and never overlaps | | Measuring the sound; listening | TC-V1-01 to 03, V2-01 |
| Every main screen fits every width | NFR-R1 to R3 | Measuring script, then reading the screenshots | TC-R1-02, R1-04 to 06, R2-11 to 13 |
| Nothing a visitor types leaves the device | REQ-LG4, W1 to W4 | Browser automation that watches every request | TC-R3-03 to 05 |
| Notices say what the app does | REQ-LG1, LG2 | Reading the pages in both languages | TC-R3-01, 02, 06 |
| Music plays, changes and stops | | Browser automation | TC-R3-07 |

</details>

<details class="fold" markdown>
<summary>Good days, as a decision table <span class="fold__n">8 rules</span></summary>

Without a task, each reason adds or takes points. With a task, the book's month tables decide.

| Clash with the birth year | Task picked | What decides | Must show |
|---|---|---|---|
| Yes | Any | The clash | Poor |
| No | No | Points below 0 | Poor |
| No | No | Points 0 or 1 | Fair |
| No | No | Points 2 or more | Good |
| No | Yes | The book lists it as suited | Good |
| No | Yes | The book lists it to avoid | Poor |
| No | Yes | The book does not mention it | Fair |
| Invalid birth date | Any | | No table |

For every one of the 30 days, the check compares the label on screen with the points or the book's list, in both languages.

</details>

<details class="fold" markdown>
<summary>Test data and environments <span class="fold__n">4 rows</span></summary>

| What | Choice |
|---|---|
| Birth dates | Made up; never a real person's |
| Browser | Chromium, driven by Playwright |
| Widths | 360, 390, 430, 768, 1280 and 1920 px |
| Languages | Vietnamese and English |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a><a href="../security/">Security and privacy</a></div>
