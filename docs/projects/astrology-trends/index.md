---
title: Astrology trend radar
hide:
  - toc
---

# Astrology trend radar

<div class="pmeta"><span><b>Role</b> Product owner, analyst</span><span><b>Status</b> Coming soon, open source</span><span><b>Built with</b> Python, YouTube Data API, Excel</span></div>

<p class="lede">A tool that looks at what a content niche publishes on YouTube and TikTok, ranks the topics and videos by views, likes, comments and shares, and points out the topics people want but few creators cover.</p>

<div class="levels">
  <a href="#overview"><b>Level 1</b><strong>Overview</strong>The question, the answer, the first scan</a>
  <a href="#how-it-works"><b>Level 2</b><strong>How it works</strong>Broad first, then deep; five rules</a>
  <a href="#whats-inside"><b>Level 3</b><strong>The detail</strong>Each step, the scores, the limits</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## Overview

<div class="summary3">
  <div><span class="label">The question</span>What should a small channel make next, when every topic already seems taken?</div>
  <div><span class="label">The idea</span>Count what viewers actually watch, compare it with how many videos exist, and look for the gaps.</div>
  <div><span class="label">The output</span>A ranked page and a workbook each month, then a board of ideas with the numbers behind each.</div>
</div>

<p class="q">Why astrology?</p>

Vietnamese astrology (Tử Vi) is a busy niche with clear topics, such as the twelve palaces and the main stars, which makes it a good test: you can count how much attention each topic gets and compare it with how many videos exist.

<div class="facts">
  <div class="fact"><div class="fact__num">380</div><div class="fact__label">YouTube videos read in the first scan, 10 Dec 2026</div></div>
  <div class="fact"><div class="fact__num">11</div><div class="fact__label">angles found on YouTube from the titles alone</div></div>
  <div class="fact"><div class="fact__num">14</div><div class="fact__label">angles once a first TikTok sample was added</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">videos downloaded, accounts logged into, or viewer details kept</div></div>
</div>

<p class="q">What will be public?</p>

The code and the summary numbers. Raw data collected from the platforms stays out of the repository.

<p class="level"><b>Level 2</b> High level</p>

## How it works

<div class="chain">
  <div><span class="chain__n">1</span><strong>Seed words</strong>What anyone types, not the expert's terms.</div>
  <div><span class="chain__n">2</span><strong>Suggestions</strong>What search boxes offer next. A signal of interest, never a volume.</div>
  <div><span class="chain__n">3</span><strong>Collect</strong>Public numbers per video: title, channel, date, views, likes, comments, shares.</div>
  <div><span class="chain__n">4</span><strong>Angles</strong>The pitches that recur across channels, found from the titles.</div>
  <div><span class="chain__n">5</span><strong>Deep dive</strong>A topic grid, such as star by palace, for whoever asks.</div>
  <div class="chain--end"><span class="chain__n">6</span><strong>Ideas</strong>Gaps, title patterns and a short board of proposals.</div>
</div>

### Broad first, deep second

My first version started from a list of topics made in advance. It only saw what was on the list: a new kind of pitch landed in "unclassified" and nobody looked at it. The order is now reversed. The scan first finds the **angles**, the ways a video is pitched, straight from the titles, and only then goes into the topic grid.

<div class="cols2">
  <div><span class="label">An angle</span><p>A pitch a viewer would recognise, used by several channels. For example: a daily reading with the date in the title; a promise of luck and money; a warning for the year ahead; a ranking of the twelve zodiac animals.</p></div>
  <div><span class="label">A topic</span><p>A cell in an expert's grid. For example: one star in one palace of a Zi Wei chart. Precise, but invisible to anyone who does not already know the grid.</p></div>
</div>

### Five rules the tool keeps

| Rule | Why |
|---|---|
| Each platform on its own; numbers are never added across platforms | Viewers reach a video differently on each, so a combined figure describes neither |
| Every number carries its source and date | A count without a date cannot be compared with next month's |
| Public numbers only: no downloads, no logins, no viewer data | The question is about topics, not people |
| Raw lists are never republished | Only angle and topic totals leave the machine |
| One channel's series is not a trend | A phrase counts only when it recurs in at least 3 videos from at least 2 channels |

<p class="level"><b>Level 3</b> Detail</p>

## What's inside

Open a card for the detail.

<div class="cards cards--inside">

  <div class="card card--open"><span class="card__title">Keywords</span><span class="card__text">Seed words expanded with what search boxes suggest, then cleaned by hand.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Sources.</strong> Web and video search suggestions, in Vietnamese, for Vietnam.</p>
      <p><strong>Cleaning.</strong> Off-topic suggestions go: songs, films and people that share a word. Near-duplicates are folded, so there are one or two dates and not ten. Forty to fifty keywords are enough.</p>
      <p><strong>What it is not.</strong> A suggestion shows that people search for something. It is not a search volume, and the tool never prints one.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Collection</span><span class="card__text">Public figures per video, a month at a time, merged into one snapshot.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>YouTube.</strong> The official data API when a key is set, within its free daily quota.</p>
      <p><strong>TikTok.</strong> A third-party collection service reading public pages, within its free monthly allowance, with a spending cap on every run. A first test read 50 videos in under a minute.</p>
      <p><strong>Cost before running.</strong> An estimate mode prints the expected number of results and the cost range and calls nothing.</p>
      <p><strong>Keys.</strong> In environment variables only. Never in a file of the repository, a command line or a log.</p>
      <p><strong>Language.</strong> A search for a Vietnamese phrase also returns foreign horoscopes; a language setting drops them.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Angles</span><span class="card__text">Which pitches draw viewers now, for whom, when and in which form.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Off topic out.</strong> A title needs a word of the niche and none of the excluded words. The channel's own name is removed first, so a channel named after luck does not make every video about luck.</p>
      <p><strong>Templates.</strong> A birth year, a zodiac animal, a date or a number becomes a placeholder, so "Tiger in December" and "Rabbit in January" count as one phrase.</p>
      <p><strong>Phrases.</strong> Two to six words recurring in at least 3 videos from at least 2 channels. Score: views per day added up, weighted by how many channels use it.</p>
      <p><strong>Grouping.</strong> Phrases are grouped into angles by meaning, and the loose ones are reviewed until what is left is noise.</p>
      <p><strong>Layers.</strong> Who it addresses, when it applies, and its form: a list, a promise, a warning, a question, a live stream.</p>
      <p><strong>Fair across ages.</strong> A video is compared with the median of videos of the same age, so an old video is not favoured for having had longer.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Topic grid</span><span class="card__text">The deep dive: every star in every palace, ranked.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>A taxonomy file per niche.</strong> For Zi Wei, the main stars by the twelve palaces. The same tool reads other grids, such as tarot cards or hexagrams.</p>
      <p><strong>Month against month.</strong> Each scan is a snapshot, compared with the previous one to show what is rising.</p>
      <p><strong>Two niches so far.</strong> The twelve zodiac animals, and the Zi Wei chart.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Gaps and title patterns</span><span class="card__text">Where demand is high and supply thin, and what winning titles have in common.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Opportunity score, 0 to 100.</strong> 55% demand (median views per day), 25% few competing videos, 10% growth, and 10 points if search boxes suggest it.</p>
      <p><strong>White space.</strong> Two-part topics with no video in the sample while each part draws viewers. "No video" means none in this sample, so the exact phrase is searched once before a gap is promised.</p>
      <p><strong>Words and viral.</strong> For each title word and feature: how much more often titles with it are in the top fifth by views per day (lift), the same within its own topic group, a correlation, and a significance test.</p>
      <p><strong>Said plainly.</strong> With a few hundred videos most words are "not clear yet", and the workbook labels them so. It is correlation, not cause: a word may simply ride on a large channel.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Page and ask box</span><span class="card__text">A page that shows the rankings with their sources, and answers questions about them.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>For someone non-technical.</strong> A twelve-palace chart per star, the rankings, and for each topic the videos behind it with links and the keyword each was found by.</p>
      <p><strong>Sources on the page.</strong> A section explains where each figure comes from and how it is calculated.</p>
      <p><strong>Ask.</strong> A question box that answers from the scan, always with links and a source line.</p>
      <p><strong>Private for now.</strong> The page holds the collected lists, so it is not part of what will be published.</p>
    </div>
  </div>

</div>

## What is left before release

<details class="fold" markdown>
<summary>Limits I state up front <span class="fold__n">5 items</span></summary>

- **One month of data.** Nothing can be called "rising" until a second snapshot exists.
- **A sample, not a census.** A few hundred videos per platform; rankings describe the sample.
- **TikTok has no official route for an individual.** Collection there stays small, infrequent and private, and the terms of each platform are a decision for the owner before anything is published.
- **Suggestions are not volumes.** A trend line has to be read from the search engine's own trend page by hand, with its date.
- **Ideas are proposals.** Whether an idea worked is checked in the next month's scan.

</details>

<details class="fold" markdown>
<summary>Tests <span class="fold__n">offline</span></summary>

Both parts have their own test file. The parsing of collected results is tested against saved sample answers with no network call, so a change in the collector's field names shows up as a failing test and not as a column of zeros.

</details>
