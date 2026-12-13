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

The first screen asks what you want: follow a course chapter by chapter, explore one process freely, play a member of staff, or run the whole bank. A declutter review, done as a newcomer would meet the app, then counted what each screen shows before you ask for it.

The learning tab opened with 132 things to press. The plan brings that under 40 without deleting a feature; only the account was retired, for a legal reason, not a design one.

<div class="facts">
  <div class="fact"><div class="fact__num">132 · 165</div><div class="fact__label">buttons visible on first opening the learning tab, desktop and phone</div></div>
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">entries into learning with near-identical names</div></div>
  <div class="fact"><div class="fact__num">24</div><div class="fact__label">elements classified; one retired (the account), none cut for clutter</div></div>
  <div class="fact"><div class="fact__num">8</div><div class="fact__label">backlog items, each with a measure</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I went about it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Who it is for</strong>Someone new to how a bank runs: a student, or a person preparing for a banking interview.</div>
  <div><span class="chain__n">2</span><strong>Walk it fresh</strong>A browser script opens the live site at 1440 and 390 wide, takes each step and counts every visible button.</div>
  <div><span class="chain__n">3</span><strong>Classify</strong>Each element gets a class and an action.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Backlog and measures</strong>Each problem becomes an idea with a priority and a way to tell if it worked.</div>
</div>

### The job and the measure

| Term | Meaning here |
|---|---|
| The job | When I first arrive, I want to learn one real banking process in a few minutes, so I understand where the money goes |
| North Star | Learners who finish at least one chapter a week. Proposed, not measurable yet: with no account, the site counts page views only |
| Guardrail | Experienced users lose nothing: every feature stays within two clicks |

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

### The five places a newcomer gets swamped

1. **The whole bank is running behind the welcome box.** The first impression is "a lot".
2. **"Later" opens more.** Dismissing the welcome box opened the course and a tour on top of it.
3. **Thirteen items in the top bar.** Six of them lead to learning and have names that sound alike.
4. **No "start here" on the bank screen.** A long left panel, four groups of map switches, and a shortcut on every desk.
5. **The phone.** A long banner, a course description squeezed to one word per line, and a tour bubble over the content.

<details class="fold" markdown>
<summary>Feature inventory <span class="fold__n">24 rows</span></summary>

| ID | Element | Class · action | Status |
|---|---|---|---|
| F-01 | Logo and name | Core · keep | Proposed |
| F-02 | Learn and Experience tabs | Core · keep | Proposed |
| F-03 | Academy, 18 chapters | Core · make it the main button | Proposed |
| F-04 | Mode: back to the mode chooser | Supporting · keep | Proposed |
| F-05 | Guide | Supporting · keep | Proposed |
| F-06 | Search for desks, terms, ledger accounts | Supporting · disclose later | Owner kept it in the bar |
| F-07 | Knowledge library | Advanced · move to the menu | Done |
| F-08 | Feedback | Rare · move to the menu | Done |
| F-09 | Sound on or off | Rare · move to the menu | Owner kept it in the bar |
| F-10 | Menu: settings, incidents, offline | Advanced · keep | Done |
| F-11 | Language | Core · keep | Done |
| F-12 | Full bank running behind the welcome box | Supporting · show in context | Proposed |
| F-13 | Welcome box with four equal modes | Core · one main choice | Proposed |
| F-14 | "Later" opens the course and a tour | Supporting · show in context | Proposed |
| F-15 | Long left panel on the bank screen | Supporting · disclose later | Done |
| F-16 | Map toolbar: four groups of switches | Advanced · disclose later | Proposed |
| F-17 | Server lane chips and CPU load on each desk | Advanced · disclose later | Proposed |
| F-18 | "Start chapter n" on each desk | Duplicate · show in context | Proposed |
| F-19 | Basic or full view, new | Core · basic by default | Proposed |
| F-20 | Phone: "best on a computer" banner | Supporting · one line | Proposed |
| F-21 | Phone: description one word a line | Core · fix the layout | Proposed |
| F-22 | Role-play setup and "your records" | Core · keep | Proposed |
| F-23 | Text size A− and A+ | Supporting · keep | Done |
| F-24 | Sign-in, nickname, progress sync, shared scoreboard | Supporting · retire | Done, 12 Dec 2026 |

</details>

<details class="fold" markdown>
<summary>Backlog <span class="fold__n">8 rows</span></summary>

| ID | Problem → idea | Priority | Status |
|---|---|---|---|
| OPP-01 | 127 to 165 buttons and no idea where to start → basic and full view, a slimmer map toolbar | Must | Ready |
| OPP-02 | 13 items in the top bar → bring them down to 8 | Must | Dropped: the owner keeps them |
| OPP-03 | "Later" opens more → one main button "start chapter 1"; "later" really closes | Should | Task test first |
| OPP-04 | Long left panel → collapse the secondary sections | Should | Shipped |
| OPP-05 | Phone: squeezed text, long banner → fix the layout, one-line banner | Must | Ready |
| OPP-06 | No numbers → an event plan | Should | Dropped: page views only, no events |
| OPP-07 | A computer with no email app cannot send feedback → show the address with a copy button | Must | Agreed 13 Dec 2026, being built |
| OPP-08 | Changing device loses progress → export and import a file, no server | Won't now | When three people ask |

</details>

<details class="fold" markdown>
<summary>Measures <span class="fold__n">4 rows</span></summary>

| Measure | Baseline | Target | Status |
|---|---|---|---|
| North Star: learners finishing a chapter a week | Not measurable without accounts or events | Set after a task test | <span class="st st--wait">No data</span> |
| Newcomers reaching step 1 of a chapter | Not measured | Up 20 points, in a five-person task test | <span class="st st--wait">No data</span> |
| Buttons on the first learning screen, desktop and phone | 132 and 165 | 40 and 30 or fewer | <span class="st st--no">Off track</span> |
| Experienced users lose nothing | True | Stays true | <span class="st st--ok">On track</span> |

</details>

<details class="fold" markdown>
<summary>Decisions <span class="fold__n">4 rows</span></summary>

| Date | Decision | Why |
|---|---|---|
| 27 Nov 2026 | This round removes nothing for clutter: reword, group, collapse, change defaults, move | An earlier round cut too much by mistake |
| 1 Dec 2026 | The main user is a newcomer, not someone who already works in a bank | Proposed by the audit; the owner agreed |
| 1 Dec 2026 | Measure with page views only, no custom events | No cookies and no personal data; the free hosting plan has no events |
| 10 Dec 2026 | No account, no database, no feedback form: progress and records stay on the device | A foreign server would make every sign-up a cross-border transfer under Luật 91/2025/QH15 |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
