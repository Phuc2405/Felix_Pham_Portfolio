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

The goal: a newcomer learns one real banking process in a few minutes, without getting lost. I broke that goal into five things that must be true, walked the live app as a newcomer would, and changed the app under each one without removing a feature.

<div class="facts">
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">goal: the job a newcomer comes to do</div></div>
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">things that must be true for it, none overlapping</div></div>
  <div class="fact"><div class="fact__num">24</div><div class="fact__label">screen elements classified on the way</div></div>
  <div class="fact"><div class="fact__num">8</div><div class="fact__label">things done under them, all live in the app</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## From the goal down

Read left to right: the goal, the five things that must be true for it, and what I did for each. Click the diagram to open it over the page, then zoom and drag.

<div class="wide" markdown>

[![From the goal down: a newcomer learns one real banking process in a few minutes. Five things must be true. Know where to start: the first screen asks what you want. See less at once: the library and feedback moved into the menu, and the left panel folds away. Read it with ease: text size A− and A+, Vietnamese or English. Start at once: no sign-up needed. Keep what regulars use: nothing removed for clutter, and search and sound stay in the top bar](../../images/processville-product-goal-tree.svg){ .flow loading=lazy }](../../images/processville-product-goal-tree.svg "Open full size")

</div>

### How I went about it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Set the goal</strong>Who it is for, a student or someone preparing for a banking interview, and the one job they come to do.</div>
  <div><span class="chain__n">2</span><strong>Break it down</strong>The things that must be true for the goal, each separate from the others and together covering it.</div>
  <div><span class="chain__n">3</span><strong>Walk it fresh</strong>A browser script opens the live site at 1440 and 390 wide, takes each step as a newcomer would and counts what is on screen.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Change the app</strong>Each element gets a class and an action, and each change sits under one thing that must be true.</div>
</div>

### Classes and actions

| Class | Meaning | Usual action |
|---|---|---|
| Core | The reason the screen exists | Keep, or make it the main button |
| Supporting | Helps the core job | Keep, or show it in context |
| Advanced | For people who already know the app | Disclose later |
| Rare | Used now and then | Move into a menu |
| Duplicate | A second way to the same place | Show only where it helps |

<div class="aside" markdown>
**Where I overruled the audit.** It proposed moving search and sound into a menu. I use those constantly, so they stayed in the top bar. An audit ranks options; the owner still decides, and the decision is written down with its reason.
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Decisions <span class="fold__n">3 rows</span></summary>

| Date | Decision | Why |
|---|---|---|
| 27 Nov 2026 | This round removes nothing for clutter: reword, group, collapse, change defaults, move | An earlier round cut too much by mistake |
| 1 Dec 2026 | The main user is a newcomer, not someone who already works in a bank | Proposed by the audit; the owner agreed |
| 10 Dec 2026 | No sign-up: progress and records stay on the device | A foreign server would make every sign-up a cross-border transfer under Luật 91/2025/QH15 |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
