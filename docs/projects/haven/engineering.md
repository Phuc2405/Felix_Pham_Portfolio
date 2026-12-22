---
title: System development · Haven
tags:
  - Haven
  - System development
---

<p class="crumb"><a href="../">Haven</a></p>

# System development

<p class="lede">How do you build a check-in that cannot pass on what you write?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Haven is one static page. The crisis check, the emotion model, the replies and the journal all run in the browser, and the page's own security policy blocks its scripts from sending anything out. So there is no account and no server that could hold a message.

A small model guesses the feeling behind a message. It was trained ahead of time and shipped only after it passed a gate written before the scoring. It never has a say in a crisis: a list of written rules runs first.

<div class="facts">
  <div class="fact"><div class="fact__num">71</div><div class="fact__label">crisis rules, in Vietnamese and English</div></div>
  <div class="fact"><div class="fact__num">8</div><div class="fact__label">feelings, each with its own pre-written replies</div></div>
  <div class="fact"><div class="fact__num">2</div><div class="fact__label">emotion models in one file: one for each language</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## What happens to one message

<div class="chain">
  <div><span class="chain__n">1</span><strong>Crisis check</strong>The rules read the message. A match shows the help lines and ends the turn.</div>
  <div><span class="chain__n">2</span><strong>Guess</strong>The model marks the closest feeling. The person picks.</div>
  <div><span class="chain__n">3</span><strong>Reply</strong>One pre-written reply for that feeling.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Journal</strong>The feeling and the time are saved on the device. The words are dropped.</div>
</div>

<details class="fold" id="the-stack" markdown>
<summary>The stack <span class="fold__n">5 layers</span></summary>

| Layer | Choice | Why |
|---|---|---|
| Interface | One page in plain JavaScript and CSS, with the 8 characters drawn in code | Opens with a double click, with no framework to download |
| Safety | A versioned list of rules, kept apart from the interface | Each rule can be read, and tested by itself |
| Emotion model | One small model for each language, run in plain JavaScript | Works in the page, so the message stays there |
| Data | The browser's own storage | Only the feeling, the time and the settings are kept |
| Training | Python, on Kaggle's free machines for the English model | The heavy work happens once, ahead of time |

</details>

### One page, every screen

The same files serve a phone and a computer, light and dark, Vietnamese and English.

<div class="modes">
  <div class="modes__group">
      <figure><a href="../../../images/projects/haven-phone.jpg"><img src="../../../images/projects/haven-phone.jpg" alt="Haven on a phone, 3 screens side by side: the 8 feelings in 2 rows, the guess Anxious, and the mood journal, with the menu at the bottom" loading="lazy"></a><figcaption><strong>On a phone.</strong> The feelings fold into 2 rows and the menu moves to the bottom.</figcaption></figure>
      <figure><a href="../../../images/projects/haven-dark.jpg"><img src="../../../images/projects/haven-dark.jpg" alt="The first screen in the dark look: a night sky with a moon, and the shelter in warm brown" loading="lazy"></a><figcaption><strong>Dark look.</strong> Day turns to night. It follows the device, or the choice in settings.</figcaption></figure>
      <figure><a href="../../../images/projects/haven-vietnamese.jpg"><img src="../../../images/projects/haven-vietnamese.jpg" alt="Haven in Vietnamese: a message typed without accents about a presentation tomorrow and not sleeping, and the guess Lo lắng, which means anxious" loading="lazy"></a><figcaption><strong>Vietnamese without accents.</strong> A message typed "ko ngu dc" (cannot sleep) still gets a guess: anxious.</figcaption></figure>
  </div>
</div>

### One worked example: a crisis typed in shorthand

| Step | What it looks like |
|---|---|
| Requirement | `BR-01` and `BR-02` A crisis check runs before anything else, and stops the normal chat |
| Gap | People type Vietnamese without accents, in chat shorthand, or with letters stretched and spaced out. A plain word list would miss them |
| Rule built in | Shorthand is spelled out, repeated letters are squeezed, and the message is read in 4 forms: with and without accents, each with and without spaces |
| In the code | The check is the first thing that runs when a message is sent. When it fires, the turn ends there: no guess and no normal reply |
| Test | Every rule has a phrase it must catch, beside everyday messages it must let through |

## The emotion model: method and gate

<div class="chain">
  <div><span class="chain__n">1</span><strong>Gate first</strong>Written and committed before any scoring.</div>
  <div><span class="chain__n">2</span><strong>Frozen test set</strong>Committed before training; never used to tune.</div>
  <div><span class="chain__n">3</span><strong>Tune on dev</strong>Variants are compared on separate sentences.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Score once</strong>Ship only if every line of the gate holds.</div>
</div>

| Gate line | English | Vietnamese |
|---|---|---|
| Better than what it replaces | Average score over the emotions (macro-F1) at least 0.03 above the model before it | At least 0.10 above a keyword list, and above always guessing the most common emotion |
| Right when it speaks | Right at least 70% of the time, and speaks up for at least 30% of emotional messages | Right at least 60% of the time, and speaks up for at least 30% |
| No emotion left behind | No emotion may lose more than 0.05 of its score | Anxious and calm each have a floor for how many it finds and how often it is right |
| Typed without accents | English has no accents to drop | "ko", "dc" and the like may cost at most 0.05 of the score |
| Fits the page | One file of at most 5 MB for both languages | The same file |

A model that misses any line is not shipped, and the app keeps the one it had. A line is never loosened after the scores are seen. Limit: the test sentences were written for this project, not taken from real messages. Real messages, shared with consent, would give a truer measure.

<details class="fold" markdown>
<summary>What each model learned from <span class="fold__n">2 rows</span></summary>

| Language | How it learned |
|---|---|
| English | A language model wrote practice messages, and only those where 2 readings agreed on the feeling were kept. A large model learned from them and from a public data set, then taught a small network that fits in the page |
| Vietnamese | A lighter model that weighs words and word pairs, trained on the same public data set in machine translation and on sentences written for this project |

Credits: GoEmotions (Google Research, Apache 2.0), Qwen3.5-9B (Apache 2.0), multilingual-e5-large (MIT).

</details>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Where it runs

What is prepared ahead of time, what the page is made of, and what happens on the user's device. Click the diagram to open it over the page, then zoom and drag.

<div class="wide" markdown>

[![Architecture: practice messages feed training, and a model that passes its gate becomes one file of the page; the page also holds the crisis rules, help lines and pre-written replies; in the user's browser the crisis check runs first and either shows help lines or goes on to the feeling, the mood journal and the reply](../../images/haven-architecture.svg){ .flow loading=lazy }](../../images/haven-architecture.svg "Open full size")

</div>

<details class="fold" markdown>
<summary>Design and safety choices <span class="fold__n">7 rows</span></summary>

| Choice | Why |
|---|---|
| Everything runs in the page, with no language model behind it | Words about feelings are the most private kind. Nothing is sent, and every reply can be read before anyone sees it |
| The page's security policy blocks its scripts from sending requests | Even a mistaken line of code has nowhere to send a message |
| Written rules decide a crisis, never the model | A rule can be read, tested phrase by phrase and given a version number |
| The model suggests and the person picks | It has no examples of "tired" or "lonely", so it never guesses those two. The person can still choose them |
| The journal keeps the feeling and the time only | The safest diary entry is the one that was never written down |
| The first notice cannot be skipped | A person reads what Haven is not before the first message |
| Each help line carries its official page and the date it was checked | An old number on a crisis screen is worse than none |

</details>

## Download

The diagram on this page, as a PNG picture anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Haven-System-Development-Diagram.zip" download>Download the diagram (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../brd/">Business analysis</a></div>
