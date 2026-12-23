---
title: System development · Mở Tiệm
tags:
  - Mở Tiệm
  - System development
---

<p class="crumb"><a href="../">Mở Tiệm</a></p>

# System development

<p class="lede">How do you build a business game whose sums always add up?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The business is kept apart from the picture. One part holds the numbers, one holds the rules, and the 3D street only shows what the rules worked out.

So the whole game can run without a screen, and the money book, the break-even line and the cash on top all read the same result.

<div class="facts">
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">file holds every number, each with its source or marked as an estimate</div></div>
  <div class="fact"><div class="fact__num">2</div><div class="fact__label">languages from one list of words</div></div>
  <div class="fact"><div class="fact__num">52</div><div class="fact__label">weeks of trading the rules can play on their own</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it is built

<div class="chain">
  <div><span class="chain__n">1</span><strong>Numbers</strong>Fees, pay rates, prices and crowds in one file. Each is tagged real, with its page, or estimate.</div>
  <div><span class="chain__n">2</span><strong>Rules</strong>What a day of building and a week of trading do. The same start and the same choices always give the same game.</div>
  <div><span class="chain__n">3</span><strong>The lunch</strong>Its own small set of rules: grill, orders, patience, helpers. It hands back one score, and the week uses it.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Screen</strong>A 3D street and bench made with three.js, with ordinary buttons and charts on top.</div>
</div>

## Decisions that shaped it

| Decision | Why |
|---|---|
| The money book is built from the same records as the cash | Each week keeps what came in and each cost. The steps in the chart are those records, so they end at the same amount the player sees |
| Computer players set the difficulty | Because the rules run without a screen, whole games can be played in moments: careful and careless owners, slow and quick hands, both places. Prices, crowds and levels were set from how those games went |
| Shapes are made in code | Rolls, fillings, people and buildings are drawn from simple shapes, so there are no model files to download |
| Plain web files, no build step | The site is a folder of files. It asks nothing from other sites, and a strict page policy blocks any script that is not its own |
| The game is saved in the player's own browser | No account and no tracking. A save from an older version still opens: what is missing is filled in |

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a></div>
