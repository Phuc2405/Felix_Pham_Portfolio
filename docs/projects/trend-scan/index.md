---
title: Trend scan
hide:
  - toc
tags:
  - Trend scan
  - Product
---

# Trend scan

<div class="pmeta"><span><b>When</b> Dec 2026</span><span><b>Domain</b> Content research on YouTube, TikTok and Google</span><span><b>Code</b> Private GitHub repository</span></div>

<p class="lede">An app that uses AI to work out what video to make next: describe the subject in a chat, choose where to look, and read what people watch and search for.</p>

<div class="summary3">
  <div><span class="label">The problem</span>A small shop or channel has no way to tell which content fits what viewers want right now.</div>
  <div><span class="label">What I did</span>Designed and built an app that first talks with the user to understand the content they want to make, then collects public data and analyses what to make, how to title it and when to post.</div>
  <div><span class="label">Outcome</span>For any topic, one page that says what content draws viewers now, with the figures and how sure each point is. Finished scans can be read by anyone in a public copy.</div>
</div>

<figure class="shot"><img src="../../images/projects/trend-scan.jpg" alt="The result page of a scan about Zi Wei astrology charts: a headline, a summary and a chart of angles" loading="lazy"><figcaption>A finished scan on Zi Wei astrology charts, in the English public copy. It is the example used all the way down this page.</figcaption></figure>

## How a scan is set up

Click a diagram to open it over the page, then zoom and drag.

=== "The 4 areas"

    **Why these 4:** it starts from one question, how do I make a video that rides what people want now? That splits into 4 questions that do not overlap. Content, Titles and Posting time read the videos that already exist; Search reads demand, what people type before a video answers them. Format or length is a finer cut of Content.

    <div class="wide" markdown>

    [![What a scan looks at. The question: how do I make a video that rides what people want now? Content: what should the video be about? It reads angle, audience, when it applies, format and length, against daily views. Titles: how should it be titled? It reads phrases and words that recur in titles, against how often their videos go viral. Posting time: when should it go up? It reads day and hour of posting, in Vietnam time. Search: what are people looking for? It reads search suggestions on Google and YouTube, grouped into plain interests.](../../images/trend-scan-four-areas.svg){ .flow loading=lazy }](../../images/trend-scan-four-areas.svg "Open full size")

    </div>

=== "From the goal down"

    **Read from the top down:** the goal, the 5 things that must be true for it, and each thing I did for them, in the colour of what it serves.

    <div class="wide" markdown>

    [![From the goal down: know what video to make next, and why. Ask a clear question: Claude asks back first; No guess before the data; The brief fills itself. Know the cost first: Pick the search words; Time and price per source; 3 depths and a Start button. Get an answer to act on: What to make; How to title it; When to post; What people look for; In depth, for a known grid; A short list worth doing. Know how far to trust it: Every pattern has a label; Limits next to the advice. Come back and share: Find a past scan; New copy from an old scan; A public copy to read.](../../images/trend-scan-goal-tree.svg){ .flow loading=lazy }](../../images/trend-scan-goal-tree.svg "Open full size")

    </div>

## The user's journey

Read left to right: each column is one stage, and the rows say what the user does, how the app answers, and on which screen. Click the map to open it over the page.

<div class="wide" markdown>

[![The user journey map. 1 Ask: the user says what the videos are for; the app asks one question at a time and does not guess before the data; in the chat. 2 Settle: the user checks the brief and the search words; the app fills the brief and takes the words from real searches; in the brief. 3 Scan: the user picks the sources and the depth and presses Start; the app shows time and cost first and reads nothing before Start; in the brief. 4 Read: the user reads what to make, how to title it and when to post; the app ranks angles, titles, times and searches and lists what to do; on the result page. 5 Check: the user weighs how sure each point is; the app labels every pattern and says what the scan cannot tell; on the result page. 6 Return: the user finds an old scan, starts the next one and shares it; the app opens old scans read only, makes a new copy and keeps a public copy; in the scan list and the public copy.](../../images/trend-scan-journey-map.svg){ .flow loading=lazy }](../../images/trend-scan-journey-map.svg "Open full size")

</div>

### Each stage, screen by screen

Each screen is a cut from the app with the part in question ringed; click it to see it full size. The app itself is in Vietnamese: its screens are shown here translated into English, and the results come from the English public copy.

<div class="stackpics" markdown>

=== "1 Ask"

    | The user | The app | Screen |
    |---|---|---|
    | Types one sentence about the channel | Claude (1) asks one question at a time, here which kind of astrology, and (2) offers answers to click | [![A channel owner's first message; Claude's question ringed 1, the quick answers ringed 2](../../images/trend-scan/01-asks-back.jpg){ .ex loading=lazy }](../../images/trend-scan/01-asks-back.jpg "Open full size") |
    | Asks which topic is hottest, before any scan | Claude says it cannot tell until the scan, and points back to the brief | [![Claude's answer that nothing has been scanned yet, ringed](../../images/trend-scan/02-does-not-guess.jpg){ .ex loading=lazy }](../../images/trend-scan/02-does-not-guess.jpg "Open full size") |

=== "2 Settle"

    | The user | The app | Screen |
    |---|---|---|
    | Answers the questions | Each answer is written into a brief beside the chat: who it is for, what they want to know, which words to ask Google. Every field can be edited by hand | [![The brief, with the 2 fields just filled in ringed](../../images/trend-scan/03-brief-fills.jpg){ .ex loading=lazy }](../../images/trend-scan/03-brief-fills.jpg "Open full size") |
    | Presses Settle and picks the search words | The words come from what people type into the search box, not from a list made up in advance. A tick keeps a word, the cross removes it | [![24 search words with tick boxes, ringed](../../images/trend-scan/04-keywords.jpg){ .ex loading=lazy }](../../images/trend-scan/04-keywords.jpg "Open full size") |

=== "3 Scan"

    | The user | The app | Screen |
    |---|---|---|
    | Chooses where to look | Each source states how many videos, how many minutes and how much money before it runs. Here YouTube and Google are free, and TikTok would use $0.64 of a $5 free monthly credit | [![The estimate under YouTube, TikTok and Google, each ringed](../../images/trend-scan/05-time-and-cost.jpg){ .ex loading=lazy }](../../images/trend-scan/05-time-and-cost.jpg "Open full size") |
    | Chooses how deep, then presses Start | Quick, medium or deep (1): 16, 32 or 46 minutes for this brief. No video is read until Start is pressed (2), and the brief is then locked | [![The 3 depths ringed 1, the Start button ringed 2](../../images/trend-scan/06-start.jpg){ .ex loading=lazy }](../../images/trend-scan/06-start.jpg "Open full size") |

=== "4 Read"

    | The user | The app | Screen |
    |---|---|---|
    | Looks for what to make | Angles ranked by daily views. An angle is the pitch of a video, such as lectures on reading your own chart. Here the first 3 bring in 81% of the daily views in the sample | [![A chart of angles with the 3 tallest bars ringed](../../images/trend-scan/08-chart.jpg){ .ex loading=lazy }](../../images/trend-scan/08-chart.jpg "Open full size") |
    | Looks for how to title it | Phrases that recur in titles, ranked by how much more often their videos go viral than the average video. Here a phrase about the yearly moving stars does 3.6 times better | [![Title phrases with their bars, ringed](../../images/trend-scan/15-titles.jpg){ .ex loading=lazy }](../../images/trend-scan/15-titles.jpg "Open full size") |
    | Looks for when to post | Day and hour of posting, in Vietnam time, against how often videos went viral. It says when the data is thin: here only 195 of 388 videos had a posting time, so it is a rough guide | [![The posting time summary, ringed, over a day by hour grid](../../images/trend-scan/16-posting-time.jpg){ .ex loading=lazy }](../../images/trend-scan/16-posting-time.jpg "Open full size") |
    | Looks for what people want | 1,069 Google suggestions grouped into plain interests. The share counts suggestions, not searches, and partly follows the words the app asked with | [![The list of interests and their shares, ringed](../../images/trend-scan/09-what-people-ask.jpg){ .ex loading=lazy }](../../images/trend-scan/09-what-people-ask.jpg "Open full size") |
    | Goes deeper into the niche | For a niche with a known grid. Here each of the 12 palaces of a Zi Wei chart shows the daily views of videos about the star chosen in the centre | [![The 12 palaces around a star picker, the most watched palace ringed](../../images/trend-scan/17-in-depth.jpg){ .ex loading=lazy }](../../images/trend-scan/17-in-depth.jpg "Open full size") |
    | Takes away what to do | The figures end in a short list of things to do, each tied to a platform: here 2 TikTok ideas built on reading one chart | [![The first 2 proposals, ringed](../../images/trend-scan/07-worth-doing.jpg){ .ex loading=lazy }](../../images/trend-scan/07-worth-doing.jpg "Open full size") |

=== "5 Check"

    | The user | The app | Screen |
    |---|---|---|
    | Weighs each pattern | Every pattern carries a label: confident, likely or not sure. The same jump in views means little when only a few videos share it, so weak patterns are drawn paler | [![The confidence label under each title phrase, each ringed](../../images/trend-scan/10-confidence.jpg){ .ex loading=lazy }](../../images/trend-scan/10-confidence.jpg "Open full size") |
    | Reads the limits | Beside the list of what to do sits what this scan cannot say: here the sample is 28 keywords in a small niche, and there were too few posting times for a verdict | [![The first 2 limits, ringed](../../images/trend-scan/11-keep-in-mind.jpg){ .ex loading=lazy }](../../images/trend-scan/11-keep-in-mind.jpg "Open full size") |

=== "6 Return"

    | The user | The app | Screen |
    |---|---|---|
    | Finds a past scan | Search by name, or narrow by month and source. Opening a past scan only reads it: nothing runs again | [![The search box, month and source filters, ringed](../../images/trend-scan/12-history.jpg){ .ex loading=lazy }](../../images/trend-scan/12-history.jpg "Open full size") |
    | Starts next month's scan | A new copy starts from the old brief, ready to change. The old scan stays as it was | [![The button that makes a new copy, ringed](../../images/trend-scan/13-new-copy.jpg){ .ex loading=lazy }](../../images/trend-scan/13-new-copy.jpg "Open full size") |
    | Shares the result | The public copy shows the same results in Vietnamese or English (1) to anyone with the link, as totals only (2) | [![The language switch ringed 1, the totals-only note ringed 2](../../images/trend-scan/14-public-copy.jpg){ .ex loading=lazy }](../../images/trend-scan/14-public-copy.jpg "Open full size") |

</div>

## What to know

<details class="fold" markdown>
<summary>What the app's code does, and what AI does <span class="fold__n">2 parts</span></summary>

| Done by | Features related to |
|---|---|
| Code | **Collecting the data:** YouTube figures from public pages, one video at a time; TikTok figures through a collection service, within its free monthly credit; search suggestions from Google and YouTube, with the brief's words.<br><br>**Counting it:** ranking, and labelling how sure each figure is, so the figures are the same every time |
| AI (Claude) | **Talking with the user:** asking the questions and writing the brief.<br><br>**Writing the result:** grouping videos into angles, the summary and the advice, from the code's figures only |

</details>

<details class="fold" markdown>
<summary>What the public copy leaves out <span class="fold__n">3 points</span></summary>

- **No chat and no new scan:** it only shows finished results.
- **Totals only:** no video list and no channel names.
- **Each platform on its own:** YouTube, TikTok and Google are never added up.

</details>

<details class="fold" markdown>
<summary>Words used here <span class="fold__n">5 words</span></summary>

| Word | What it means |
|---|---|
| Angle | A kind of video, grouped from phrases that repeat in titles. A video can belong to several angles |
| Views per day | Views divided by the days since posting, so new and old videos can be compared |
| Viral | In the top 20% of the platform by views per day |
| Confidence | Could this number be luck? Confident: under 5%. Likely: 5 to 20%. Not sure: do not rely on it |
| Search suggestion | What the Google or YouTube box offers as you type: people do search it, but not how many |

</details>

<div class="links-row"><a class="btn btn--solid" href="https://quet-trend.vercel.app/en.html#trend-dau-so">Read this scan in English</a><a class="btn" href="https://quet-trend.vercel.app/en.html">See all scans</a></div>
