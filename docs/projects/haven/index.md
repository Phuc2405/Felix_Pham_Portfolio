---
title: Haven
hide:
  - toc
tags:
  - Haven
---

# Haven

<div class="pmeta"><span><b>When</b> 2026</span><span><b>Domain</b> Emotional check-in, not therapy</span></div>

<p class="lede">A private check-in for Vietnamese adults living abroad, written the way they really type: Vietnamese, English, or both in the same sentence. Pick 1 of 8 feelings or write a few lines, and read a short reply. What is written stays on the device, and a message that sounds like a crisis brings up real help lines first.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Vietnamese people abroad often put a feeling into words in 2 languages at once, and do not want anyone else to read it. A chat that follows only 1 language can miss what they mean, even when they are not safe.</div>
  <div><span class="label">What I did</span>Wrote the requirements and the crisis rules, then built the app from them: the check-in with 8 feelings, a small model for each language that guesses the feeling, pre-written replies, the crisis check with help lines, a mood journal and privacy controls.</div>
  <div><span class="label">Outcome</span>A working demo online, on a computer or a phone, in Vietnamese and English. A crisis check reads every message first, mixed languages, shorthand and typing mistakes included, and what a person writes in a check-in is never saved or sent.</div>
</div>

<div class="modes">
  <div class="modes__group"><span class="label">Check in</span>
    <figure><a href="../../images/projects/haven-check-in.jpg"><img src="../../images/projects/haven-check-in.jpg" alt="First screen: the question How are you feeling today above 8 drawn characters, from Sad and Anxious to Calm and Happy, and a box to write in" loading="lazy"></a><figcaption><strong>8 feelings.</strong> One tap on a feeling starts a check-in, with no account and nothing to write first.</figcaption></figure>
    <figure><a href="../../images/projects/haven-guess.jpg"><img src="../../images/projects/haven-guess.jpg" alt="A message that mixes Vietnamese and English: presenting tomorrow, not ready, so worried, can't sleep. Haven guesses Anxious and marks it with a bold border among the 8 feelings" loading="lazy"></a><figcaption><strong>Or write it your way.</strong> Vietnamese, English or both in 1 sentence: a small model in the page guesses the closest feeling. The person makes the pick.</figcaption></figure>
    <figure><a href="../../images/projects/haven-reply.jpg"><img src="../../images/projects/haven-reply.jpg" alt="After picking Anxious: the reply says it sounds like a lot is going on at once and asks what is worrying you the most. A line above the text box gives a help line to contact" loading="lazy"></a><figcaption><strong>A reply that listens.</strong> It reflects and asks an open question. Every sentence was written ahead of time, so it never gives advice or a diagnosis.</figcaption></figure>
  </div>
  <div class="modes__group"><span class="label">Stay safe and in control</span>
    <figure><a href="../../images/projects/haven-crisis.jpg"><img src="../../images/projects/haven-crisis.jpg" alt="The crisis card: Let us pause here for a moment, call 000 if life is in danger, and Lifeline Australia 13 11 14 to call or text" loading="lazy"></a><figcaption><strong>Crisis check.</strong> When a message sounds like a crisis, the chat stops and help lines come up for Australia or Viet Nam, each checked on its official page. The same list opens from the button at the top at any time.</figcaption></figure>
    <figure><a href="../../images/projects/haven-journal.jpg"><img src="../../images/projects/haven-journal.jpg" alt="Mood journal with made-up check-ins: a bar for each feeling, then the recent ones. The latest, Anxious, carries its reason: Study, results come out tomorrow" loading="lazy"></a><figcaption><strong>Mood journal.</strong> Look back at the feelings of the week, and at what was behind one when the person chose to save a short reason.</figcaption></figure>
    <figure><a href="../../images/projects/haven-privacy.jpg"><img src="../../images/projects/haven-privacy.jpg" alt="Privacy settings: a switch for the journal, a list of what is on this device right now, and a button to delete everything" loading="lazy"></a><figcaption><strong>Privacy controls.</strong> Switch the journal off, see exactly what is on the device, or delete everything. Language and light or dark are set here too.</figcaption></figure>
  </div>
</div>

<div class="aside" markdown>
A personal project. Haven is not therapy or counselling, not a diagnosis tool and not a support service: no crisis team stands behind it. It is a demo for adults, kept out of search engines so that nobody looking for help lands on it by mistake. The check-ins in the pictures are made up.
</div>

## What each role did

<div class="cards cards--roles">
  <a class="card" href="brd/"><span class="card__title">Business analysis</span><span class="card__text">When must a supportive chat stop listening and point to real help?</span><span class="card__more">Read more</span></a>
  <a class="card" href="engineering/"><span class="card__title">System development</span><span class="card__text">How do you build a check-in that cannot pass on what you write?</span><span class="card__more">Read more</span></a>
</div>

<div class="links-row"><a class="btn btn--solid" href="https://haven-checkin.vercel.app">Open the demo</a></div>
