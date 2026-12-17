---
title: Business analysis · Ngũ Thuật
tags:
  - Ngũ Thuật
  - Business analysis
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# Business analysis

<p class="lede">How does a rule in an old almanac become a requirement?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The user wanted one place to look up the lunar calendar, draw a chart and cast a hexagram, with readings based on the classic books, and lessons that make the subject easy to learn. I wrote down each request in the user's own words, then turned it into a requirement with one measure, a source and a test.

Where a book gives the rule, the rule is written out with its points and limits, so anyone can check the app against the page it came from.

<div class="facts">
  <div class="fact"><div class="fact__num">29</div><div class="fact__label">requirements for the app, each with a source</div></div>
  <div class="fact"><div class="fact__num">8</div><div class="fact__label">things a visitor can do, drawn as use cases</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I analysed it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Listen</strong>Write down the request in the user's own words.</div>
  <div><span class="chain__n">2</span><strong>Find the rule</strong>Look it up in the book, with the volume.</div>
  <div><span class="chain__n">3</span><strong>Requirement</strong>One statement, one measure, one priority.</div>
  <div><span class="chain__n">4</span><strong>Story</strong>Who wants it, and how we will know it works.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Trace</strong>Link it to a screen and a test.</div>
</div>

### One worked example: good days for a birth date

| Step | What it looks like |
|---|---|
| Said | One place where people type it in and see it straight away, free, not saved to a database |
| Rule | `BR-03` From the Qing court's almanac manual, *Khâm định Hiệp Kỷ Biện Phương Thư*: each reason adds or takes points. Once a task is picked, the book's month tables decide instead. A clash with the birth year always makes a day Poor |
| Requirements | `REQ-C4` 30 days from the day on screen, each Good, Fair or Poor, with every reason. `REQ-C5` the birth date is never saved or sent. `REQ-C7` for one task, such as moving house, the grade follows what the book lists. `REQ-C6` rules only from the book, with the source on the card and "for reference only" |
| Story | `US-08` As someone choosing a day, I want to enter a birth date and see which of the next 30 days suit me, or suit one task, and why, without saving anything |
| Screen | The card under the lunar calendar: pick a task if there is one, then press a day to open its reasons |

### What the requirements cover

| Group | What it covers | IDs |
|---|---|---|
| Lunar calendar | Solar terms, new and full moons, good days, good days for one task | REQ-C1 to C8 |
| Zi Wei chart | Twelve palaces, stars placed by the books, a reading with its reasons | REQ-Z1 to Z5 |
| Six Lines hexagram | Three coins, the line table, a reading step by step | REQ-H1 to H4 |
| My notebook | Save, export, import, print | REQ-W1 to W4 |
| Lessons | Reading only, with no quiz | REQ-L4 |
| Speed and screens | Quick changes of screen; phone and desktop widths | REQ-P1, NFR-R1 to R3 |
| Legal | Privacy notice and terms, deleting what you saved, nothing sent | REQ-LG1, LG2, LG4 |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### What a visitor can do

One kind of user, and no sign-in. Click the diagram to open it over the page, then zoom and drag.

[![Use case diagram: a visitor can read the lunar calendar, find good days for a birth date, draw a Zi Wei chart, cast a Six Lines hexagram, study a picture lesson, save to My notebook, move the notebook to another device, and print or save as PDF](../../images/ngu-thuat-use-case.svg){ .flow loading=lazy }](../../images/ngu-thuat-use-case.svg "Open full size")

<details class="fold" markdown>
<summary>Requirements <span class="fold__n">29 rows</span></summary>

| ID | Priority | Requirement |
|---|---|---|
| REQ-C1 | Must | Under the calendar: the current solar term, how far through it we are, when the next one starts and roughly at what hour |
| REQ-C2 | Must | The next four new and full moon days, with their festival if there is one |
| REQ-C3 | Should | The month view marks the days a solar term begins |
| REQ-C4 | Must | For a birth date with no task picked, 30 days from the day on screen, each Good, Fair or Poor; pressing a day shows every reason |
| REQ-C5 | Must | That birth date and the task stay in the page's memory: not saved, not sent |
| REQ-C6 | Must | The rules come only from the book, whose source is on the card; the card says "for reference only" |
| REQ-C7 | Must | With a task picked, each of the 30 days follows the book's month tables: listed as suited is Good, listed to avoid is Poor, not mentioned is Fair; a clash with the birth year is still Poor |
| REQ-C8 | Should | Each day shows what the book lists as suited and to avoid; notes from folk almanacs stay on a separate line |
| REQ-Z1 | Must | From a solar birth date and time, sex and a year to read, the chart shows twelve palaces with their stars; the name is optional |
| REQ-Z2 | Must | Stars are placed by the rules in the Zi Wei books, and each rule notes the line it comes from |
| REQ-Z3 | Must | The reading covers the whole life, each ten-year period, the year and its months; every verdict lists the stars for and against it |
| REQ-Z4 | Should | Pressing a star shows what it means and which stars act on it |
| REQ-Z5 | Must | An impossible birth date, one in the future or one before 1900 is refused, with the reason |
| REQ-H1 | Must | Three coins are tossed six times, building the hexagram from the bottom line up; lines tossed by hand can be entered instead. The question is optional |
| REQ-H2 | Must | The line table follows *Tăng San Bốc Dịch* and matches the book's table for all 64 hexagrams |
| REQ-H3 | Must | The result shows the hexagram, the one it changes into and the moving lines, then a reading in numbered steps that ends with a summary and likely dates |
| REQ-H4 | Should | The question box reminds visitors not to write about health, religion or other people's private matters |
| REQ-W1 | Must | Save charts and hexagrams to My notebook, kept in the visitor's browser, up to 200 of each |
| REQ-W2 | Must | Export the notebook to a file and import it elsewhere; importing merges and skips duplicates |
| REQ-W3 | Should | Print or save as PDF prints only the result |
| REQ-W4 | Could | Old sign-in links lead to My notebook; old session data is removed |
| REQ-L4 | Must | A lesson screen has no questions, quizzes or review cards |
| REQ-P1 | Must | Changing screen never freezes the browser: the new screen shows within 200 ms on an idle machine |
| NFR-R1 | Must | Every main screen works from 360 to 1920 px wide, with no sideways scroll and nothing cut off |
| NFR-R2 | Must | On a phone, targets are at least 24 by 24 px and text at least 12 px; a closed side panel takes no keyboard focus |
| NFR-R3 | Should | On a desktop, a line of reading text is about 95 characters at most, and a short form sits on one row |
| REQ-LG1 | Must | A privacy notice and terms of use that say exactly what the app does |
| REQ-LG2 | Must | A visitor can delete anything they saved, one by one or all together |
| REQ-LG4 | Must | Nothing a visitor types leaves the browser; the page connects only to its own site |

</details>

<details class="fold" markdown>
<summary>User stories and acceptance criteria <span class="fold__n">8 rows</span></summary>

| ID | Story | Acceptance criteria |
|---|---|---|
| US-01 | As a learner, I want the next screen to appear at once, so my study is not interrupted | Given the machine is idle, when I open a screen, then it shows at once and does not freeze |
| US-05 | As a user, I want the app to work on a phone or a computer, so I can study anywhere | Given a 360 px frame, when I open any main screen, then nothing scrolls sideways and no button is cut. Given 1920 px, then a short form is on one row |
| US-06 | As a visitor, I want my charts kept only on my device, easy to delete and to copy, so I feel safe saving them | Given a chart, when I press Save, then it is in My notebook and nothing is sent. When I export, then import on another device, then the same items are there, once each |
| US-07 | As someone reading the calendar, I want to know the current solar term and the next new or full moon, so I can plan by the lunar calendar | Given I open the calendar, then I see the term, the days left to the next one and four moon days |
| US-08 | As someone choosing a day, I want to see which of the next 30 days suit a birth date, or one task, and why, without saving anything | Given a birth date, when I press Show, then 30 days show Good, Fair or Poor, and pressing one lists its reasons. Given I also pick a task, then the grades follow what the book lists for it. Given an invalid date, then no table is drawn |
| US-09 | As a visitor, I want to print a chart or save it as a PDF, so I can keep it or share it | Given a chart, when I press Print, then only the result is on the page |
| US-12 | As someone curious about my chart, I want it drawn from my birth date with the reasons beside each reading, so I can follow how it was reached | Given a valid birth date and time, when I press Make chart, then twelve palaces and a reading appear. Given a date in the future, then no chart is drawn and the reason is shown |
| US-13 | As someone with a question, I want to toss the coins myself and have the lines read step by step, so I can learn how a hexagram is read | Given six tosses, then the hexagram, its moving lines and the changed one appear. Given the Useful God is chosen, then the reading runs in numbered steps to a summary |

</details>

<details class="fold" markdown>
<summary>Business rules <span class="fold__n">5 rows</span></summary>

| ID | Rule |
|---|---|
| BR-02 | Where a rule comes from a book, the book is named. Where the book is silent, the app does not fill the gap |
| BR-03 | Good days. The birth year is counted by the lunar calendar. Clash with the birth year −2; three harmonies +1; six harmonies +1; an auspicious day +1, an inauspicious one −1; a good day officer +1, a poor one −1. Total 2 or more is Good; below 0, or any clash, is Poor; the rest are Fair. With a task picked, the points are not used: the book's month tables decide, and a clash is still Poor |
| BR-04 | My notebook holds up to 200 charts and 200 hexagrams, newest first. Only a file the app itself exported can be imported; duplicates are skipped |
| BR-06 | Three coins make one line. One heads: yang. Two heads: yin. Three heads: yang, moving. No heads: yin, moving. A moving line turns into its opposite in the changed hexagram |
| BR-07 | A chart needs a solar birth date from 1900 to today, and a time from 00:00 to 23:59 |

</details>

## Download

The use case diagram, as a PNG picture anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Ngu-Thuat-BA-Diagrams.zip" download>Download the diagram (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance</a><a href="../security/">Security and privacy</a></div>
