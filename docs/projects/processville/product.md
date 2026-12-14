---
title: Product · Processville
tags:
  - Processville
  - Product
---

<p class="crumb"><a href="../">Processville</a></p>

# Product

<p class="lede">One bank, four kinds of learner. Where do they start?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The goal: a newcomer learns one real banking process in a few minutes, without getting lost. I broke that goal into five things that must be true, walked the live app as a newcomer would, and changed the app under each one without cutting anything for clutter.

<div class="facts">
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">goal: the job a newcomer comes to do</div></div>
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">things that must be true for it, none overlapping</div></div>
  <div class="fact"><div class="fact__num">24</div><div class="fact__label">screen elements reviewed on the way</div></div>
  <div class="fact"><div class="fact__num">12</div><div class="fact__label">things done under them, all live in the app</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## From the goal down

Read left to right: the goal, the five things that must be true for it, and each thing I did for them, one per box. Click the diagram to open it over the page, then zoom and drag.

<div class="wide" markdown>

[![From the goal down: a newcomer learns one real banking process in a few minutes. Know where to start: the first screen asks what you want; a guide button on each screen. See less at once, details show when you act: knowledge library in the menu; feedback in the menu; the left panel folds away; the map legend on a click; plain words first, banking codes only in Expert; one process at a time. Read it with ease: text size A− and A+; Vietnamese or English. Start at once: no sign-up needed. Keep what regulars use: search stays in the top bar](../../images/processville-product-goal-tree.svg){ .flow loading=lazy }](../../images/processville-product-goal-tree.svg "Open full size")

</div>

### How I went about it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Set the goal</strong>Who it is for, a student or someone preparing for a banking interview, and the one job they come to do.</div>
  <div><span class="chain__n">2</span><strong>Break it down</strong>The things that must be true for the goal, each separate from the others and together covering it.</div>
  <div><span class="chain__n">3</span><strong>Walk it fresh</strong>A browser script opens the live site at 1440 and 390 wide, takes each step as a newcomer would and notes what is on screen.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Change the app</strong>Each change sits under one thing that must be true, and nothing is cut for clutter: it is moved, folded or shown when asked for.</div>
</div>

<div class="aside" markdown>
**Where I overruled the audit.** It proposed hiding search behind a click. I use it constantly, so it stayed in the top bar. An audit ranks options; the owner still decides, and the decision is written down with its reason.
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Every change, traced up to the goal

One row per action, in the order of the tree. Under "See less at once" nothing is taken away: each thing stays out of sight until you act, with a click, the menu or a switch, and only then shows its information.

| Must be true | What I did | How it works |
|---|---|---|
| Know where to start | First screen asks what you want | Four ways in on one screen: a course of 18 chapters, one process to explore, a desk to play, or the whole bank to run. One click picks |
| Know where to start | Guide button on each screen | The question-mark button starts a short tour of the screen you are on, pointing at each part in turn |
| See less at once | Knowledge library in the menu | Processes, the ledger, payment channels, the law and revision sit behind the menu, and open only when you choose them |
| See less at once | Feedback in the menu | Sending feedback starts from the menu instead of a button that is always on screen |
| See less at once | Left panel folds away | On the bank screen the side panel folds to a thin strip; one click opens it again |
| See less at once | Map legend on a click | What each colour and symbol on the map means opens from one button, instead of covering the map |
| See less at once | Plain words first | Standard describes each step in everyday words. Account numbers, debit and credit lines and message codes appear only after you switch to Expert |
| See less at once | One process at a time | In the sub-process view only the desks of the process you picked stay lit and the rest fades. Full process runs the whole bank when you ask for it |
| Read it with ease | Text size A− and A+ | One step smaller or larger, remembered on this device |
| Read it with ease | Vietnamese or English | One switch in the top bar changes every screen |
| Start at once | No sign-up needed | Every feature works straight away, and progress saves on the device (see Decisions for why) |
| Keep what regulars use | Search stays in the top bar | Finds desks, terms and ledger accounts, also with Ctrl K. The audit suggested hiding it; I kept it |

<details class="fold" markdown>
<summary>Decisions <span class="fold__n">3 rows</span></summary>

| Date | Decision | Why |
|---|---|---|
| 27 Nov 2026 | This round removes nothing for clutter: reword, group, collapse, change defaults, move | An earlier round cut too much by mistake |
| 1 Dec 2026 | The main user is a newcomer, not someone who already works in a bank | Proposed by the audit; the owner agreed |
| 10 Dec 2026 | No sign-up: progress and records stay on the device | A foreign server would make every sign-up a cross-border transfer under Luật 91/2025/QH15 |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
