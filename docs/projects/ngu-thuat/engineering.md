---
title: System development · Ngũ Thuật
tags:
  - Ngũ Thuật
  - System development
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# System development

<p class="lede">How do you build a chart tool that does not collect birth data?</p>

<div class="links-row"><a class="btn btn--solid" href="https://ngu-thuat.vercel.app">Open the app</a></div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The app does all the maths on the visitor's own device. The calendar, the chart and the hexagrams are worked out in the browser, and the host only sends the files. So there is no account, no database and no call to an AI service.

The rules and lessons are prepared from the classic books ahead of time, then built into those files.

<div class="facts">
  <div class="fact"><div class="fact__num">3</div><div class="fact__label">calculation engines in the browser: calendar, chart, hexagram</div></div>
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">place the page may connect to: its own site</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it is built

<div class="chain">
  <div><span class="chain__n">1</span><strong>Books</strong>Scans turned into text that keeps its page and line.</div>
  <div><span class="chain__n">2</span><strong>Rules and lessons</strong>Each rule notes the line of the book it comes from.</div>
  <div><span class="chain__n">3</span><strong>Build</strong>Static files for the web, with the 64 hexagrams checked against the table in the book.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Browser</strong>Works out every result and keeps the notebook on the device.</div>
</div>

<details class="fold" id="the-stack" markdown>
<summary>The stack <span class="fold__n">5 layers</span></summary>

| Layer | Choice | Why |
|---|---|---|
| Interface | Plain JavaScript and CSS, one page with its screens in the address | Small, with no framework to download |
| Calculation | One module each for calendar, chart and hexagram | No interface code inside, so each one can be tested by itself |
| Data | The browser's own storage | Nothing personal leaves the device |
| Hosting | Vercel: static files, and one read-only function for lesson files | Nothing on it can write |
| Tests | Playwright, driving a real browser | Screens at six widths, the rules behind each result, and every request the page makes |

</details>

### One worked example: a birth date that is never kept

| Step | What it looks like |
|---|---|
| Requirement | `REQ-C5` The birth date typed for good days is not saved and not sent |
| Gap | The app remembers the last chart form a visitor filled in, as a convenience. For this card that habit would break the promise |
| Rule built in | The date lives in the page's memory only. Reloading forgets it, and the card says so |
| Held in place | The content policy lets the page connect only to its own site, so even a mistaken call has nowhere to go |
| Test | After pressing Show: no request outside the site, and no trace of the date in the browser's storage |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Where it runs

What is prepared ahead of time, what the host serves, and what stays with the visitor. Click the diagram to open it over the page, then zoom and drag.

[![Architecture: ahead of time, the classic books feed the calculation rules and the lessons, which are built into static files and checked; Vercel serves static pages, lesson files and security headers; in the visitor's browser the app works out every result and keeps the notebook in local storage, with export to files](../../images/ngu-thuat-architecture.svg){ .flow loading=lazy }](../../images/ngu-thuat-architecture.svg "Open full size")

<details class="fold" markdown>
<summary>Design and safety choices <span class="fold__n">6 rows</span></summary>

| Choice | Why |
|---|---|
| Every result is worked out in the browser | The safest birth date is the one nobody receives |
| Lessons are prepared ahead of time and shipped as files | Nothing is generated while someone reads, so the site is free to run |
| Lesson files go through one function that accepts only known file names | It can read a fixed set of files and nothing else |
| The notebook file carries a marker the app checks on import | A file from somewhere else is refused instead of being half read |
| Saving reports a full or blocked storage | "Saved" must only appear when it is true |
| Fonts and music are served from the site | A visitor's address is not handed to a font or media provider |

</details>

## Download

The diagram on this page, as a PNG picture anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Ngu-Thuat-System-Development-Diagrams.zip" download>Download the diagram (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../testing/">Quality assurance</a><a href="../security/">Security and privacy</a></div>
