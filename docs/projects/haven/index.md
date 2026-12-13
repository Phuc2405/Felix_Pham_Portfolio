---
title: Haven
hide:
  - toc
tags:
  - Haven
---

# Haven

<div class="pmeta"><span><b>Role</b> Business Analyst</span><span><b>When</b> 2026</span><span><b>Domain</b> Emotional check-in, not therapy</span></div>

<p class="lede">People want somewhere private to put feelings into words, and stigma stops many of them asking anyone. My job was to write the requirements for that space, including the rules for when a supportive chat must stop and point to real help.</p>

<div class="summary3">
  <div><span class="label">The problem</span>No low-friction, private place just for saying how you feel. And a chat that misses a crisis does real harm.</div>
  <div><span class="label">What I did</span>Framed the problem, drew the scope boundary, wrote the requirements and the crisis rules, and made each rule testable.</div>
  <div><span class="label">Outcome</span>A requirements document. Then an app built from it on my machine: a crisis check reads every message first, and a small emotion model is held to a gate written before scoring.</div>
</div>

<div class="aside" markdown>
A personal project. Haven is not therapy, not a diagnosis tool and not a support service: no crisis team stands behind it. The app runs on my machine and is not released.
</div>

## The emotion model: method and gate

The model reads a message and suggests the closest emotion. The user always picks, and the model never decides anything about a crisis: the keyword crisis check runs before it and stops the turn.

<div class="chain">
  <div><span class="chain__n">1</span><strong>Gate first</strong>Written and committed before any scoring.</div>
  <div><span class="chain__n">2</span><strong>Frozen test set</strong>Committed before training; never used to tune.</div>
  <div><span class="chain__n">3</span><strong>Tune on dev</strong>Each variant is compared on a separate dev split only.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Score once</strong>Ship only if every line of the gate holds.</div>
</div>

| Gate line | What it asks, in plain words |
|---|---|
| Beats simple baselines | Its average score over the emotions (macro-F1) is at least 0.10 above a keyword list, and above always guessing the most common emotion |
| Right when it speaks | When it suggests, it is right at least 60% of the time, and it suggests for at least 30% of emotional messages |
| Weak emotions | Anxious and calm each have a floor for recall (how many it finds) and precision (how often it is right) |
| Typing without accents | Vietnamese typed without accents ("ko", "dc") may lose at most 0.05 of the score |
| Fits the page | One model file of at most 5 MB, running in the browser with no server |

A run that misses any line is not shipped, and users keep picking the emotion themselves. A line is never loosened after the scores are seen. Limit: the Vietnamese test sentences were written for the project, not taken from real messages; real messages, shared with consent, would give a truer measure.

## What each role did

<div class="cards cards--roles">
  <a class="card" href="brd/"><span class="card__title">Business analysis</span><span class="card__text">When must a supportive chat stop listening and point to real help?</span><span class="card__more">Read more</span></a>
</div>
