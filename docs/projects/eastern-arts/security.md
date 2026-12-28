---
search:
  exclude: true
title: Security and privacy · Ngũ Thuật
tags:
  - Ngũ Thuật
  - Security
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# Security and privacy

<p class="lede">What does the law ask of an app that takes birth dates?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

A birth date with a name is personal data. Under Vietnam's 2025 data law, keeping it on a server abroad is a cross-border transfer, with an impact assessment to file. I reviewed the app both ways, whether it can be broken and whether it is allowed, and chose the answer that settles both: hold nothing.

Accounts, sign-in and the database were removed. What a visitor types now stays in their browser, and the page can connect only to its own site.

<div class="facts">
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">place the page may connect to: its own site</div></div>
  <div class="fact"><div class="fact__num">17</div><div class="fact__label">legal items in the register, each with a score and a fix</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I checked

<div class="chain">
  <div><span class="chain__n">1</span><strong>Scope</strong>What is in, what is out, read-only requests only.</div>
  <div><span class="chain__n">2</span><strong>Can it be broken?</strong>An exposure check over a fixed list, and small attack tests that can be run again after each change.</div>
  <div><span class="chain__n">3</span><strong>Is it allowed?</strong>A memo per issue: the law, a conclusion, likelihood times impact, the cheapest fix.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Requirements</strong>Each gap becomes a requirement with a test, built like any other feature.</div>
</div>

The memo is my own structured reading of the law for my own project, not advice from a licensed lawyer.

### One worked example: from a legal issue to a design

| Step | What it looks like |
|---|---|
| Issue | Saved charts held birth dates in a database in another country |
| Law | Luật 91/2025/QH15 and Nghị định 356/2025: storing personal data on a server abroad is a transfer, whichever country it is |
| Options | File the assessment and keep accounts · move the data to a host inside Vietnam · keep nothing |
| Choice | Keep nothing. A tool like this does not need accounts badly enough to justify the other two |
| Built | My notebook in the browser, with export, import and print in place of sign-in |
| Held in place | `REQ-LG4`: a test saves a chart and watches every request; none may leave the site |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Protections on the public app <span class="fold__n">8 rows</span></summary>

| Protection | What it stops |
|---|---|
| Content policy: scripts, fonts, media and connections from its own site only | A foreign script running, or data being sent elsewhere |
| No framing by other sites | A page laid over the app to trick a click |
| Transport security, two years | A downgrade to an unencrypted connection |
| No content-type guessing | A file being run as something it is not |
| No referrer sent | Other sites learning which page a visitor came from |
| Camera, microphone, location and payment switched off | A script asking for them |
| Lesson function: read only, and only file names on its list | Reading any other file, or writing one |
| No cookies, no analytics | Following visitors |

</details>

<details class="fold" markdown>
<summary>What the attack tests try <span class="fold__n">4 tries</span></summary>

- Find a key or a password in the files the site ships.
- Load configuration or source files that should not be served.
- Write to the lesson function, or climb out of its folder.
- Call that function from another site.

Every request only reads, or is meant to be refused before it reaches any code that writes.

</details>

<details class="fold" markdown>
<summary>Legal items, and what was done <span class="fold__n">7 rows</span></summary>

| Issue | What was done |
|---|---|
| Notice and consent for personal data | The app collects none; the privacy page says what stays on the device and who serves the site |
| Storage abroad is a cross-border transfer | Accounts and database removed; birth dates stay in the browser |
| The right to erase | Delete any saved item; clearing the site's data removes everything |
| A font provider would receive each visitor's address | Fonts are served from the site |
| Other people's private matters in a saved question | The question box reminds visitors not to write health, religion or other people's affairs |
| Rules on superstition services | The app is free, and charts and good days say "for reference only" |
| Copyright of the books | Lessons are retold, not copied, and the app names its books. The short lines quoted on the good-days card come from an almanac of 1739 |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance</a></div>
