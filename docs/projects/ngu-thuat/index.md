---
title: Ngũ Thuật
hide:
  - toc
---

# Ngũ Thuật

<div class="pmeta pmeta--title"><span><b>Built with</b> JavaScript, Python, Supabase, Vercel</span></div>

<div class="pmeta"><span><b>Role</b> Product owner, BA, QA</span></div>

<p class="lede">A web app for the Eastern classical arts, in Vietnamese and English: a lunar calendar, Zi Wei (Tử Vi) birth charts, Six Lines hexagrams, and a picture-first course in the Mountain art. Every calculation runs in the browser and follows the classic books.</p>

<div class="links-row"><a class="btn btn--solid" href="https://ngu-thuat.vercel.app">Open the app</a></div>

<div class="levels">
  <a href="#overview"><b>Level 1</b><strong>Overview</strong>The problem, the idea, the proof</a>
  <a href="#how-it-fits-together"><b>Level 2</b><strong>How it fits together</strong>Two builds, one rule engine, the timeline</a>
  <a href="#whats-inside"><b>Level 3</b><strong>The detail</strong>Each feature, then each role's work</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## Overview

<div class="summary3">
  <div><span class="label">The problem</span>Most sites for these tools are full of ads, ask for your birth data, and never say which book a reading comes from.</div>
  <div><span class="label">The idea</span>Do the maths on the user's own device, show the source, and keep the first screen to three plain choices.</div>
  <div><span class="label">The proof</span>No account needed to use it; every quote in the course is traced to its line in the book.</div>
</div>

<figure class="shot"><img src="../../images/projects/ngu-thuat.jpg" alt="Ngũ Thuật home screen in English: today's lunar date and buttons for the calendar, a Zi Wei chart and a Six Lines hexagram" loading="lazy"></figure>

<div class="facts">
  <div class="fact"><div class="fact__num">825 / 825</div><div class="fact__label">quotes on the lesson cards found in the source book, down to the line</div></div>
  <div class="fact"><div class="fact__num">8 ms</div><div class="fact__label">median time to change screen, against a 200 ms budget</div></div>
  <div class="fact"><div class="fact__num">0 of 114</div><div class="fact__label">screen and width combinations with a blocking layout fault, 360 to 1920 px</div></div>
  <div class="fact"><div class="fact__num">8 / 8</div><div class="fact__label">attempts to read saved data as a stranger refused by the live database</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it fits together

There are two builds that share one set of calculation rules, and two gates that decide what a visitor sees.

<div class="cols2">
  <div><span class="label">Desktop study app, private</span><p>Runs on my own machine and only answers to that machine. It holds the library of scanned classics, turns them into text, and is where every lesson is prepared and checked.</p><p>Its side tools, such as library search and a chat panel, stay on my machine. They are not part of the product.</p></div>
  <div><span class="label">Public web app</span><p>Static pages on Vercel. The calendar, chart and hexagram are worked out in the visitor's browser, so a birth date goes nowhere unless the visitor chooses to save it.</p><p>No chat assistant and no call to an AI service: every lesson is prepared in advance from the books, so the site is free to run and free to use.</p></div>
</div>

<span class="label">Gate 1: a lesson is published</span>

<div class="chain">
  <div><span class="chain__n">1</span><strong>Classic books</strong>Scans and PDFs in the library.</div>
  <div><span class="chain__n">2</span><strong>Text</strong>OCR and clean-up, keeping page and line.</div>
  <div><span class="chain__n">3</span><strong>Lesson data</strong>Steps, summaries and the quotes each step uses.</div>
  <div class="chain--end"><span class="chain__n">Gate</span><strong>Every quote found?</strong>A script looks for each quote in the book, word for word.</div>
  <div><span class="chain__n">5</span><strong>Lesson card</strong>Shown in both builds.</div>
</div>

<span class="label">Gate 2: a web release goes out</span>

<div class="chain">
  <div><span class="chain__n">1</span><strong>Calculation rules</strong>Calendar, chart and hexagram, each rule pointing at its line in the book.</div>
  <div><span class="chain__n">2</span><strong>Desktop build</strong>Where a rule is written and first checked.</div>
  <div class="chain--end"><span class="chain__n">Gate</span><strong>Same answers?</strong>300 charts and 300 hexagrams compared between the two builds.</div>
  <div><span class="chain__n">4</span><strong>Preview</strong>A private web address I review on a phone.</div>
  <div><span class="chain__n">5</span><strong>Public web app</strong>Promoted only after my sign-off.</div>
</div>

### How it got here

<div class="timeline">
  <div class="tl-item"><div class="tl-date">30 Nov 2026</div><div><div class="tl-title">Three complaints from the first real user</div><p>Changing screens lagged, lessons only repeated the book, and the breathing voice sounded like a robot. Each became a requirement with a measure.</p></div></div>
  <div class="tl-item"><div class="tl-date">1 Dec 2026</div><div><div class="tl-title">First full pass by every role</div><p>Requirements workbook, the first Playwright suite, 20 attack tests on the desktop build, a product audit.</p></div></div>
  <div class="tl-item"><div class="tl-date">5 Dec 2026</div><div><div class="tl-title">Public web release checked</div><p>Exposure check on the live site: 13 passed, none failed. Strangers could not read any saved chart.</p></div></div>
  <div class="tl-item"><div class="tl-date">7 Dec 2026</div><div><div class="tl-title">Phone and desktop, and the law</div><p>Every main screen measured at six widths, seven layout faults fixed. A legal memo led to a privacy notice, consent at sign-up and account deletion.</p></div></div>
  <div class="tl-item"><div class="tl-date">10 Dec 2026</div><div><div class="tl-title">Solar terms and moon days</div><p>New calendar card. Term dates matched a reference calendar on all 7,200 dates from 1900 to 2199.</p></div></div>
  <div class="tl-item"><div class="tl-date">11 Dec 2026</div><div><div class="tl-title">Decision: hold no personal data at all</div><p>The notebook moves into the visitor's own browser, with export to a file. In preview, waiting for my sign-off.</p></div></div>
</div>

<p class="level"><b>Level 3</b> Detail</p>

## What's inside

Open a card for the detail.

<div class="cards cards--inside">

  <div class="card card--open"><span class="card__title">Lunar calendar</span><span class="card__text">Solar and lunar dates side by side, when the next solar term begins, upcoming new and full moon days, and good and bad days.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>What it shows.</strong> Day and month views with both calendars. A card under the calendar names the solar term we are in, how far through it we are, how many days are left and roughly what hour the next one starts. It also lists the next four new and full moon days with their festivals.</p>
      <p><strong>How I know it is right.</strong> The date each solar term starts was compared with a reference calendar for every term from 1900 to 2199: 7,200 of 7,200 matched. The hour is an estimate and was off by 0 to 18 minutes.</p>
      <p><strong>On a phone.</strong> Previous and next became two small arrows so the date field fits on one row at 360 px, and the screen name no longer gets cut to a single letter.</p>
      <p><strong>Next, in preview.</strong> A card that rates the coming 30 days for a birth year. Its rules come only from the Qing court's almanac manual, linked under the card. It stores nothing and makes no network request.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Zi Wei chart</span><span class="card__text">Enter a birth date and time and get the twelve-palace chart, read from the classic method.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>What it does.</strong> Places the stars in the twelve palaces from a birth date, hour and gender, then lets you open a palace or a star as a card.</p>
      <p><strong>Where the rules live.</strong> Each placement rule in the code points to the line of the book it comes from, so a disputed star can be checked against the source.</p>
      <p><strong>How I know it is right.</strong> Before each web release, 300 charts are generated on the web build and on the desktop build and compared.</p>
      <p><strong>On a phone.</strong> The chart keeps its 12-cell grid, which made the pattern chips 11 to 14 px tall. Below 480 px the patterns now sit under the grid at 32 px or more.</p>
      <p>The chart carries a line saying it is for reference only.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Six Lines hexagram</span><span class="card__text">Cast a hexagram and see its lines and their relations laid out the traditional way.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>What it does.</strong> Cast all six lines at once or one line at a time, then read the hexagram with its changing lines and the relations between them.</p>
      <p><strong>How I know it is right.</strong> 300 hexagrams are compared between the web and desktop builds before each release.</p>
      <p><strong>A defect worth telling.</strong> Leaving the screen while the casting animation was still running caused a script error, because the code went on to touch a button that no longer existed. Testing at six widths found it; the fix checks that the screen is still there first.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Learn the Mountain art</span><span class="card__text">Picture lessons on Daoist classics and health cultivation, step by step, each with its source.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>One order on every step.</strong> A short summary first, then the book's own words folded away under "The book says (N quotes)", then what to look at next. No quizzes.</p>
      <p><strong>Sources.</strong> A quote may appear on a card only if a script finds it word for word in the book. The last run found 825 of 825. Summaries are written ahead of time on my own machine and labelled as machine-written. Nothing is generated while you read.</p>
      <p><strong>Scope.</strong> 17 lesson screens with 285 steps when the card was specified, and more added since: the Five Animals exercises, the arm-swinging set from the Yi Jin Jing, the microcosmic orbit.</p>
      <p><strong>On a phone.</strong> All 48 lesson screens were checked at 320, 375, 500 and 768 px. Below 820 px the picture sits above the lesson and a button brings it back into view.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">My notebook</span><span class="card__text">Save charts and hexagrams to an account, open them on any device, and delete the account with all its data.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Live today.</strong> Sign up, save a chart or a reading, open it on another device. The database only lets an account read its own rows. One button deletes the account and everything saved under it.</p>
      <p><strong>What sign-up asks.</strong> A consent box that starts unticked, a link to the privacy notice and terms, and a statement that the app is for people aged 16 and over.</p>
      <p><strong>Next release, in preview.</strong> Storing data on a server abroad counts as a cross-border transfer under Vietnam's personal data law and needs a filing. I chose to hold no personal data instead: the notebook moves into the browser, with export and import as a file and a print button. Sign-in goes away.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Made to be read</span><span class="card__text">Vietnamese and English, larger or smaller text, several paper themes, and a short guided tour.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Reading comfort.</strong> Body text starts at 20 px and never goes below 16. All 36 colour pairs in the palette pass WCAG AA contrast.</p>
      <p><strong>Motion.</strong> Panels open in 150 to 300 ms and stay still when the device asks for reduced motion.</p>
      <p><strong>Every width.</strong> Six widths from 360 to 1920 px are measured after each round of changes, so a layout fault is found by a test and not by a visitor.</p>
      <p><strong>Fonts.</strong> Served from the site itself, so a visitor's address is not sent to a font provider.</p>
    </div>
  </div>

</div>

## What each role did

Each page goes from a one-minute answer down to the tables behind it.

<div class="cards cards--roles">
  <a class="card" href="product/"><span class="card__title">Product</span><span class="card__text">Cut the first screen down to what a beginner needs.</span><span class="card__more">Read more</span></a>
  <a class="card" href="business-analysis/"><span class="card__title">Business analysis</span><span class="card__text">Documented the app as built, then every change as a request.</span><span class="card__more">Read more</span></a>
  <a class="card" href="ux/"><span class="card__title">UX design</span><span class="card__text">Reviewed every screen on desktop and phone.</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">System development</span><span class="card__text">Kept birth data on the device unless the user saves it.</span><span class="card__more">Read more</span></a>
  <a class="card" href="testing/"><span class="card__title">Quality assurance (QA)</span><span class="card__text">34 test cases traced to requirements, 8 defects found and fixed.</span><span class="card__more">Read more</span></a>
  <a class="card" href="security/"><span class="card__title">Security and privacy</span><span class="card__text">Locked the data down and added what the privacy law asks for.</span><span class="card__more">Read more</span></a>
</div>
