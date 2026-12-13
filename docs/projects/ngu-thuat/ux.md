---
title: UX design · Ngũ Thuật
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# UX design

<p class="lede">Is it readable on a phone?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-went-about-it"><b>Level 2</b><strong>How I went about it</strong>Brief, two review rounds, what blocks</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Screens, flows, every finding</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Now it is. A first heuristic review at desktop and near-phone width found eleven issues; eight were fixed the same day, such as a step bar that wrapped into four rows and a side panel in my study build that pushed the lesson aside.

A second round stopped relying on my eyes: every main screen is measured by a script at six widths, and a fault that blocks use fails the run.

<div class="facts">
  <div class="fact"><div class="fact__num">10</div><div class="fact__label">screens and 5 flows in the design spec</div></div>
  <div class="fact"><div class="fact__num">114</div><div class="fact__label">screen and width combinations measured, none blocking after fixes</div></div>
  <div class="fact"><div class="fact__num">7</div><div class="fact__label">layout faults the measuring found and I fixed</div></div>
  <div class="fact"><div class="fact__num">36 / 36</div><div class="fact__label">colour pairs passing WCAG AA contrast</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I went about it

<div class="cols2">
  <div><span class="label">Design brief</span><p><strong>Users.</strong> A self-taught learner on a narrow laptop window who likes large text and no quizzes; and a newcomer who needs to know where to start.</p><p><strong>Goal with a measure.</strong> A newcomer opens a lesson and knows what to do: press start, read the summary, press next. Measured by whether they finish a screen without asking what to press.</p></div>
  <div><span class="label">Look and type</span><p>Cream paper and one vermilion for titles, frames and the main button. Corners nearly square.</p><p>A narrow typeface with full Vietnamese accents, so large text still fits a line. Body 20 px, smallest 16 px.</p><p>Sizes designed for: 1440, 960, 768 and 390 px.</p></div>
</div>

<div class="chain">
  <div><span class="chain__n">Round 1 · 30 Nov</span><strong>Heuristic review</strong>Screenshots at 1424 and 500 px, read against Nielsen's ten heuristics and one house rule: least text first, open more step by step.</div>
  <div><span class="chain__n">Then</span><strong>Design spec</strong>10 screens with their states, 5 flows, tokens, a clickable prototype.</div>
  <div><span class="chain__n">Round 2 · 7 Dec</span><strong>Measured review</strong>A script opens every main screen at six widths and reports faults.</div>
  <div class="chain--end"><span class="chain__n">Now</span><strong>Runs after every change</strong>A layout fault is caught by a test, not by a visitor.</div>
</div>

### What counts as blocking

| Blocks use, fails the run | Noted for a decision |
|---|---|
| The page scrolls sideways | A touch target under 24 px (WCAG 2.5.8) |
| A button or field spills out of its frame, or is cut by it | Text under 12 px |
| A script error | A reading line over 95 characters on a desktop |
| A phone with no way to open the menu | |

Widths measured: 360, 390 and 430 px for phones, 768 for a tablet, 1280 and 1920 for desktops.

<div class="aside" markdown>
**Limits I wrote into the report.** Round 1 was my own review, not a test with users, and it could not go narrower than 500 px. Round 2 fixed the width problem. A run on real phones in real hands is still to do.
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Screens in the spec <span class="fold__n">10 rows</span></summary>

| ID | Screen | Area | Requirements it serves | State |
|---|---|---|---|---|
| SCR-01 | Picture lessons: list of screens | Lessons | REQ-L3 | Hi-fi |
| SCR-02 | Lesson: first open | Lessons | REQ-L1, L3 | Hi-fi |
| SCR-02a | Lesson: one step | Lessons | REQ-L1, L2, L4, S1 | Hi-fi |
| SCR-02b | Lesson: "the book says" opened | Lessons | REQ-L2, S1 | Hi-fi |
| SCR-02c | Lesson: stacked cards ("see next") | Lessons | REQ-L1 | Hi-fi |
| SCR-03 | Microcosmic orbit | Lessons | REQ-T1, L1 | Hi-fi |
| SCR-04 | Breathing timer | Lessons | REQ-V1, V2 | In review |
| SCR-05 | Zi Wei chart: birth date and time | Chart | — | Hi-fi |
| SCR-06 | Zi Wei chart: twelve palaces and star cards | Chart | — | Hi-fi |
| SCR-07 | Hexagram: table and line cards | Hexagram | — | Hi-fi |

</details>

<details class="fold" markdown>
<summary>Flows <span class="fold__n">5 rows</span></summary>

| Flow | Screens | Path |
|---|---|---|
| A newcomer learns one screen | SCR-01, 02, 02a, 02b, 02c | How to learn, start, summary, then optionally the book and "see next" |
| Microcosmic orbit | SCR-01, 03 | Pick how the book circulates, compare the books |
| Breathe in the book's rhythm | SCR-01, 04 | Pick a pattern, follow the voice phase by phase |
| Zi Wei chart | SCR-05, 06 | Enter the date, open star and palace cards as a stack |
| Hexagram | SCR-07 | Cast, press a line to open its card |

</details>

<details class="fold" markdown>
<summary>Round 1: heuristic review findings <span class="fold__n">selected</span></summary>

The first three rows come from the review report, the rest from the design workbook, which is why the severity words differ.

| ID | Screen | Problem | Severity | Status |
|---|---|---|---|---|
| UX-01 | Zi Wei chart | In step-by-step reading the step bar did not stay at the top, and the back bar stuck halfway down a card, over the text | High | Fixed |
| UX-02 | Zi Wei chart, phone | 13 step buttons wrapped into four rows and took nearly half the screen | High | Fixed: one row, swipe sideways |
| UX-03 | Every lesson, study build | After the tour the chat panel sprang open and squeezed the lesson | Medium | Fixed |
| DR-01 | Lesson, first open | A newcomer could not tell where to begin: picture and view switches on top, the lesson far below | Major | Fixed |
| DR-02 | Lesson, one step | Many summaries were instructions for the picture ("press Day / Night") and not the main idea | Major | Fixed |
| DR-03 | Lesson, one step | When picture and lesson stack, the picture is out of view while reading | Minor | Fixed: a button brings it back |
| DR-04 | Lesson | A 56 px title took three lines | Minor | Fixed |
| DR-07 | Lesson, first open | Two main buttons on first open | Minor | Fixed |
| DR-05 | Breathing timer | The prompting voice sounded rough | Major | Open: waiting for a listening test |
| DR-06 | Classic with 81 chapters | Chapters already read are not marked | Minor | Open |

</details>

<details class="fold" markdown>
<summary>Round 2: measured at six widths <span class="fold__n">7 rows</span></summary>

Coverage: 13 screens of the desktop build and 6 of the web app at six widths (114 measurements), plus all 48 lesson screens at 320, 375, 500 and 768 px.

| ID | Where | Width | Fault | Fix |
|---|---|---|---|---|
| UX-12 | Web, chart form | 390 px | The birth date field spilled into the hour field | At 480 px and under the date takes a full row |
| UX-13 | Web, top bar | 360 px | The help button was cut and the screen name was cut off mid-word | Under 560 px only the open screen's name is kept; under 400 px it is dropped, since the page title is right below |
| UX-14 | Model evaluation | 390 px | A card was cut at the right edge | Five cards wrap |
| UX-15 | Chat panel, study build | 1180 px and under | Closed, it still took keyboard focus through invisible buttons | Hidden completely after it slides out; opening it still works |
| UX-16 | Picture lessons | all | Hide "how to learn" and it could not be brought back | The button now sits beside the lesson selector |
| UX-17 | Web, chart | phone | Pattern chips inside the grid were 11 to 14 px tall | At 480 px and under the patterns sit below the grid at 32 px or more |
| UX-18 | Story-style lesson | 1920 px | About 120 characters to a line | Text without a picture is capped at about 80 characters; the frame and pictures stay wide |

Two more were code faults found by the same run and are on the [testing page](../testing/).

</details>

<details class="fold" markdown>
<summary>Responsive and accessibility rules <span class="fold__n">in the spec</span></summary>

- Under 820 px of container width the picture and the lesson stack. The picture is at most 44% of the screen height and a button scrolls back to it.
- Panels open in 150 to 300 ms and do not move when the device asks for reduced motion.
- Terms are underlined and explain themselves on hover; the small information buttons carry a readable label.
- No screen gets its own styling: a new lesson uses the shared step card and "how to learn" block.
- A 16 px tick box is acceptable when it sits inside a label that is itself the target.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance (QA)</a><a href="../security/">Security and privacy</a></div>
