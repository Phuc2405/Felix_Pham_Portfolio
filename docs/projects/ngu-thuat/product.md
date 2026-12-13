---
title: Product · Ngũ Thuật
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# Product

<p class="lede">What does a complete beginner need on the first screen?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-went-about-it"><b>Level 2</b><strong>How I went about it</strong>User, method, main findings</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Audit, backlog, measures, decisions</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Less than I had. A walk-through as a first-time user counted 73 items in the side menu and nine names only an insider would understand.

I cut each learning screen to one main action and one order: summary, then the book, then try it yourself. No quizzes on reading screens. Nothing was deleted: things were renamed, grouped, or moved one click away.

<div class="facts">
  <div class="fact"><div class="fact__num">73</div><div class="fact__label">items visible in the side menu before the audit</div></div>
  <div class="fact"><div class="fact__num">9 of 14</div><div class="fact__label">menu names a newcomer could not guess the meaning of</div></div>
  <div class="fact"><div class="fact__num">16</div><div class="fact__label">opportunities scored with RICE, 8 of them shipped</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">features removed</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I went about it

<div class="cols2">
  <div><span class="label">Who it is for</span><p>Someone teaching themselves the Mountain art and the I Ching from books, new to the vocabulary.</p><p><strong>The job, in their words:</strong> when I open a lesson, I want to look at one picture and understand what the idea is, where it sits in the body and how to do it, so I can keep going without reading a page of text.</p></div>
  <div><span class="label">What counts as success</span><p><strong>North Star:</strong> lesson steps finished per week, target 10 or more.</p><p>It is not measured yet. Until it is, I track things I can count on the screen: how far down the main button sits, and how many controls are visible at once.</p></div>
</div>

The method had four steps.

<div class="chain">
  <div><span class="chain__n">1</span><strong>Walk it as a newcomer</strong>Open the app with no knowledge of the terms and try to start learning.</div>
  <div><span class="chain__n">2</span><strong>Count</strong>A headless browser at 1400 by 900 counts every visible item and names.</div>
  <div><span class="chain__n">3</span><strong>Classify</strong>Core, supporting, advanced, rare, or a duplicate of something else.</div>
  <div><span class="chain__n">4</span><strong>Rank</strong>Reach times impact times confidence, divided by effort.</div>
</div>

Three things stood out.

- **Names.** Nine of fourteen menu entries used poetic Sino-Vietnamese names. Their meaning was only in a small line of text that got cut off.
- **Tools mixed with lessons.** Four menu entries were for whoever maintains the app, such as the model evaluation page.
- **The chat panel of the study build.** Always open, it took about a quarter of the width at 1400 px, so the picture and the lesson had to stack.

The audit was done on my private study build, which carries extra tools. The public app ships without the chat panel and the maintenance pages: it has no assistant and makes no AI call.

<div class="aside" markdown>
**What this is not.** The walk-through was done by me, following Don Norman's principles. No outside user has tested it yet. Trying it with three to five newcomers is on the backlog, and the audit says so on its first page.
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Audit findings and what I proposed <span class="fold__n">6 rows</span></summary>

Reach is the estimated number of times a newcomer opens the app in a week (10). Impact is 1 to 3, confidence 0 to 1, effort in days.

| # | What I saw | Kind | Proposal | RICE |
|---|---|---|---|---|
| P2 | Maintenance pages sit among the lessons | Advanced, rare | Group them under a folded "Tools" heading at the bottom of the menu | 40 |
| P4 | Home opens with a large greeting; the way in is below it | Core | Put the way in first for a newcomer and shorten the greeting | 36 |
| P1 | Names a newcomer cannot read | Core, wrong label | A plain-names mode on by default; the old name stays in the tooltip and can be switched back | 27 |
| P3 | Study build: the chat panel takes space while learning | Supporting | Collapse it on learning screens; one button brings it back | 25.6 |
| P5 | Menu tree open by default, two rows with the same name | Looks duplicated | Fold the tree; add the subject to the repeated name | 12 |
| P6 | An old guided tour runs beside the new way in | Duplicate | The help button opens the new way in; the old tour moves to Tools | 8 |

Order of work: P2, P4, P1, P3, P5, P6. After each one, count again.

</details>

<details class="fold" markdown>
<summary>Backlog <span class="fold__n">16 rows</span></summary>

| ID | Problem | Idea | Priority | Status |
|---|---|---|---|---|
| OPP-01 | Lesson screens carry too much text; the main action is pushed down | Large picture, one play button, a short step card; long text one click away | Must | Done |
| OPP-02 | Breathing practice has no sound and does not say where the breath goes | Recorded Vietnamese voice, a soft bell, a small figure showing the path | Must | Done |
| OPP-03 | The study path is hard to picture | A map of stages at the top and a large "next lesson" | Must | Done |
| OPP-04 | Internal words on screen | Labels that follow the user's question; one-line explanations | Should | Done |
| OPP-05 | Not clear which screen to start with | List screens in study order with a thumbnail and "start here" | Should | Done |
| OPP-06 | Poetic names a newcomer cannot read | Plain-names mode by default | Must | Ready |
| OPP-07 | Maintenance pages among lessons | Folded Tools group | Must | Ready |
| OPP-08 | Study build: the chat panel takes a quarter of the width | Collapsed by default on learning screens | Should | Ready |
| OPP-09 | Greeting above the way in | Way in first for a newcomer | Must | Ready |
| OPP-10 | Open tree, repeated row name | Folded tree, clearer name | Could | Ready |
| OPP-11 | Two tours | One way in; old tour under Tools | Could | Ready |
| OPP-12 | Phone layout faults were only found when I happened to see them | A measuring suite at six widths after every round of changes | Must | Done |
| OPP-13 | The web app saved birth dates with no notice, consent or delete button | Privacy notice, consent box, delete account | Must | Done |
| OPP-14 | Nobody has tried it on a real phone | Three to five people try the web app on their own phone | Should | Idea |
| OPP-15 | Cannot be installed on a phone; needs a connection | Installable web app that works offline | Could | Idea |
| OPP-16 | Fonts loaded from a third party: slow on mobile data, shares the visitor's address | Serve fonts from the site | Should | Done |

</details>

<details class="fold" markdown>
<summary>Measures <span class="fold__n">5 rows</span></summary>

| ID | Type | Measure | Baseline | Target | Now |
|---|---|---|---|---|---|
| M-01 | North Star | Lesson steps finished per week | not measured | 10 or more | <span class="st st--wait">no data yet</span> |
| M-02 | Input | Main button position and controls on the first screen | Orbit lesson: button at 2,132 px, 16 controls. Glossary: 37 controls. Study path: 521 controls | Button above 1,100 px; controls down 40% | <span class="st st--ok">1,052 px, 11 controls; 16; 108</span> |
| M-03 | Guardrail | Quotes with a source | 100% | 100% | <span class="st st--ok">100%</span> |
| M-04 | Guardrail | Time to open a screen | 1.7 s | under 0.3 s | <span class="st st--ok">under 0.15 s</span> |
| M-05 | Guardrail | Blocking layout faults, phone and desktop | 7 | 0 | <span class="st st--ok">0</span> |

</details>

<details class="fold" markdown>
<summary>Decision log <span class="fold__n">4 rows</span></summary>

| Date | Decision | Instead of | Why |
|---|---|---|---|
| 30 Nov 2026 | Remove nothing in this round: rename, group, hide behind one click, change the default | Deleting screens | The user wanted it simpler, not smaller |
| 30 Nov 2026 | More than three options become a drop-down; the book's text is folded; controls sit right under the picture | Rows of buttons | Feedback: confusing, too much text, options should be a drop-down |
| 7 Dec 2026 | Phones use the web app; the desktop build stays on the desktop | Opening the desktop build to the home network | The desktop build answers only to its own machine, which is what keeps it safe |
| 11 Dec 2026 | Hold no personal data: the notebook lives in the browser | Filing for a cross-border data transfer | A study tool does not need accounts enough to justify the filing |

</details>

<details class="fold" markdown>
<summary>Roadmap <span class="fold__n">now and next</span></summary>

| Horizon | Theme | Item | Measure |
|---|---|---|---|
| Now | Less text, picture first | One shared layout for picture lessons | 60 words or fewer visible at once |
| Now | Guided breathing | Voice and a breath path in the breathing timer | Minutes practised per day |
| Now | See the way | Stage map on the study path | Time to reach the next lesson |
| Now | Phone | Privacy notice and account deletion | Done |
| Next | Easy start | Screens listed in study order | — |
| Next | Phone | Real people on real phones; installable app | — |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../business-analysis/">Business analysis</a><a href="../ux/">UX design</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance (QA)</a><a href="../security/">Security and privacy</a></div>
