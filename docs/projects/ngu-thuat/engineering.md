---
title: System development · Ngũ Thuật
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# System development

<p class="lede">How do you build a chart tool that does not collect birth data?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-it-is-built"><b>Level 2</b><strong>How it is built</strong>Two builds, the stack, where rules live</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Performance, review, decisions, debt</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The calendar, the Zi Wei chart and the hexagrams are all calculated in the browser, so nothing is sent anywhere until the user chooses to save. Saved charts go to a database where row-level security lets each account read only its own rows.

The public app has no assistant and calls no AI service. Lessons are generated ahead of time from the books and shipped as static files, which keeps it free to run.

The same rules run in a private desktop build and in the public web app, and a release goes out only when both give the same answers.

<div class="facts">
  <div class="fact"><div class="fact__num">786 to 63 ms</div><div class="fact__label">layout work when opening a lesson, after one fix</div></div>
  <div class="fact"><div class="fact__num">75 to 4.7 s</div><div class="fact__label">worst server answer while indexing runs, before and after</div></div>
  <div class="fact"><div class="fact__num">600</div><div class="fact__label">charts and hexagrams compared between builds per release</div></div>
  <div class="fact"><div class="fact__num">11</div><div class="fact__label">code review findings, 10 fixed</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it is built

| Part | Desktop study app | Public web app |
|---|---|---|
| Pages | Plain JavaScript, about 50 files, routed by the address hash, styled with design tokens | The same screens, built as static files |
| Server | A small Python server that answers only to its own machine | None for the tools: Vercel serves files |
| Data | The library itself: text and JSON files on disk | Saved charts and readings in Postgres, guarded by row-level security |
| Search | SQLite index with multilingual embeddings and a reranker in its own process | Not included |
| Background work | OCR, transcription, indexing | None |
| AI | A model on my own machine writes lesson summaries ahead of time. A chat panel exists for my own study | None. No assistant and no call to an AI service, so nothing to pay per visit |

### Where the rules live

| Rule | Place | How it is kept honest |
|---|---|---|
| Star placement for the Zi Wei chart | One module, each rule pointing at the book line it comes from | 300 charts compared between builds |
| Casting and reading a hexagram | Two modules and a rule file | 300 hexagrams compared between builds |
| Quotes on lesson cards | Lesson data files | A script must find 100% of them in the book |
| Only one indexing process | The server plus a lock file | Code review finding CR-06 |

### The saving path

<div class="chain">
  <div><span class="chain__n">1</span><strong>Type a birth date</strong>It stays in the page.</div>
  <div><span class="chain__n">2</span><strong>Chart is drawn</strong>Worked out in the browser. No request leaves.</div>
  <div><span class="chain__n">3</span><strong>Press Save</strong>The only step that sends anything, and only when signed in.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Stored under the account</strong>The database refuses anyone else, signed in or not.</div>
</div>

<div class="aside" markdown>
**What changes next.** Step 3 and 4 are being removed. In the release now in preview, Save writes to the browser's own storage, and a chart can be exported to a file or printed. The reason is on the [security and privacy page](../security/).
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Performance: budget, before, after <span class="fold__n">7 rows</span></summary>

Measured on 30 Nov 2026, partly while OCR was running on the same machine. The failures are left in.

| ID | Measure | Budget | Before | After | Result |
|---|---|---|---|---|---|
| PF-01 | Layout work when opening the concepts lesson | 100 ms | 786 ms | 63 ms | <span class="st st--ok">Pass</span> |
| PF-02 | Longest task entering the orbit lesson | 200 ms | 1,330 ms | 224 ms | <span class="st st--no">Fail by 24 ms</span> |
| PF-03 | Longest task entering the breathing timer | 200 ms | 785 ms | 75 to 84 ms | <span class="st st--ok">Pass</span> |
| PF-04 | Total long tasks entering the 64 hexagrams | 200 ms | 2,734 ms | 1,187 ms | <span class="st st--no">Fail</span> |
| PF-05 | Library tree request, nothing changed | 0.5 s | 1.3 to 2.4 s | 0.28 s | <span class="st st--ok">Pass</span> |
| PF-06 | Library tree request while indexing, machine busy | 5 s | 68 to 75 s | 0.5 to 4.7 s | <span class="st st--ok">Pass</span> |
| PF-07 | JavaScript loaded at start | 400 KB | 1,048 KB | 1,048 KB | <span class="st st--no">Fail, on the debt list</span> |

A day later, on an idle machine, the test suite measured a median of 8 ms and a worst case of 16 ms to change between six lesson screens.

</details>

<details class="fold" markdown>
<summary>Code review findings <span class="fold__n">11 rows</span></summary>

| ID | Area | Kind | Severity | Finding | Fix | Status |
|---|---|---|---|---|---|---|
| CR-01 | Front end | Performance | Major | Reading an element's width to restart an animation forced the whole page to lay out, on every screen change | Use the Web Animations API; same motion, off under reduced motion | Fixed |
| CR-02 | Server | Performance | Major | The library tree was rebuilt on every request | Cache it against a signature of the files | Fixed |
| CR-03 | Server | Performance | Blocker | Indexing ran inside the server and held it up | Separate low-priority process, one at a time | Fixed |
| CR-04 | Front end | Performance | Minor | The side menu was redrawn when only OCR progress changed | Compare the tree itself and draw only on a real change | Fixed |
| CR-05 | Front end, study build | Performance | Minor | Collapsing the chat panel animated a margin, laying out every frame | No animation when the route changes; a manual click still animates | Fixed |
| CR-06 | Server | Operability | Minor | The background process outlived the server; a restart once started a second copy | Lock file holding the process id | Fixed |
| CR-07 | Front end | Design | Minor | The step card existed in two versions | Merge into one | Open |
| CR-08 | Front end | Correctness | Major | A casting routine carried on after the user left the screen and touched a button that was gone | Check the screen is still there; longer term, give each screen draw a token the routine compares | Fixed |
| CR-09 | Front end | Correctness | Major | An invalid date was stored and redrawn on the next visit, producing a broken chart | Do not redraw from it; only store a valid date | Fixed |
| CR-10 | Front end | Regression | Minor | A header change removed the "how to learn" button | Restore it; run the layout suite after each interface change | Fixed |
| CR-11 | CSS, study build | Accessibility | Major | The closed chat panel only slid off screen and stayed focusable | Hide it once it has slid out | Fixed |

</details>

<details class="fold" markdown>
<summary>Architecture decision ADR-001 <span class="fold__n">accepted</span></summary>

**Decision.** The search index is updated by a separate process, not inside the server.

**Options considered.** Keep it in a server thread (the old way); use a process pool; add a job queue.

**Why.** One slow request of 68 to 75 s made the whole app look frozen while a book was being indexed.

**Consequence I accept.** The server always answers, but search can miss a newly added book until the background process finishes.

</details>

<details class="fold" markdown>
<summary>Technical debt register <span class="fold__n">6 rows</span></summary>

| ID | Item | Cost of leaving it | Fix | When |
|---|---|---|---|---|
| TD-01 | Every screen's code loads at start (1 MB) | Slow first open | Load a screen's code when its route is entered | Next |
| TD-02 | The page asks the server for changes every 8 s | 30 KB and 0.4 s of server time each time | Have the server push a message when a file changes | Next |
| TD-03 | Two versions of the step card | They drift apart | One shared card | Now |
| TD-04 | The desktop build is not under version control | A bad change cannot be rolled back | Start a repository that leaves out the library and data | Next |
| TD-05 | One test file is out of date with the story layout | A test that is always red hides real failures | Rewrite it | Next |
| TD-06 | On a phone the desktop build's top bar pushes buttons out of view | Hard to find chat and settings | A "more" menu | Later: the desktop build is rarely used on a phone |

</details>

<details class="fold" markdown>
<summary>Readiness <span class="fold__n">4 rows</span></summary>

| Area | Check | Status |
|---|---|---|
| Observability | Performance can be measured again the same way | <span class="st st--wait">Partly: scripts exist, not yet scheduled</span> |
| Tests | Automated check of every screen | <span class="st st--ok">Done: 33 of 33 screens open with no script error</span> |
| Tests | Phone and desktop measuring suite | <span class="st st--ok">Done</span> |
| Releases | Roll back a bad change on the desktop build | <span class="st st--no">Missing: see TD-04</span> |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../ux/">UX design</a><a href="../testing/">Quality assurance (QA)</a><a href="../security/">Security and privacy</a></div>
