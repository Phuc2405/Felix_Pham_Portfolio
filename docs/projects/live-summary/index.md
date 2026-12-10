---
title: Offline Study and Meeting Assistant
hide:
  - toc
---

# Offline Study and Meeting Assistant

<div class="pmeta"><span><b>Role</b> Product owner, builder</span><span><b>Status</b> Coming soon, open source</span><span><b>Built with</b> Python, speech-to-text, local language models</span></div>

<p class="lede">Listens, transcribes and summarises, in Vietnamese and English, entirely on a laptop. Use it live in a meeting, or point it at a lecture or a book to study from.</p>

<div class="levels">
  <a href="#overview"><b>Level 1</b><strong>Overview</strong>The problem, the idea, what was measured</a>
  <a href="#how-it-fits-together"><b>Level 2</b><strong>How it fits together</strong>Two modes, one machine, one rule on quotes</a>
  <a href="#whats-inside"><b>Level 3</b><strong>The detail</strong>Each feature, the measurements, the release review</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## Overview

<div class="summary3">
  <div><span class="label">The problem</span>Meeting and study tools usually send your audio to a server and charge a monthly fee.</div>
  <div><span class="label">The idea</span>Run the speech model and the language model on the laptop: private, free, and still fast enough for a live meeting.</div>
  <div><span class="label">Before release</span>Measure transcript accuracy in each language and check that summaries stay true to what was said.</div>
</div>

<div class="facts">
  <div class="fact"><div class="fact__num">11.4%</div><div class="fact__label">word error rate on a mixed Vietnamese and English test meeting; 8.7% with a word list</div></div>
  <div class="fact"><div class="fact__num">about 10 s</div><div class="fact__label">from speech to text on screen</div></div>
  <div class="fact"><div class="fact__num">6.2 GB</div><div class="fact__label">of graphics memory with both models loaded, on an 8 GB card</div></div>
  <div class="fact"><div class="fact__num">56</div><div class="fact__label">automated tests passing</div></div>
</div>

<div class="aside" markdown>
**How far to trust the numbers.** They come from one scripted 85-second test meeting with a known answer sheet, on one laptop. That is enough to choose between models. It is not enough to promise accuracy in a real meeting, and adding real meetings to the test set is on the list.
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it fits together

<div class="cols2">
  <div><span class="label">Meeting mode</span><p>The laptop's speaker output is "Them" and the microphone is "Me". Notes are refreshed every 30 seconds. Minutes are written to a Word file when the meeting stops.</p><p>No audio is saved.</p></div>
  <div><span class="label">Study mode</span><p>Search for a topic by keyword, or load a book. A lecture video or a book becomes a transcript or chapters, then a summary in numbered parts, then questions answered with their sources.</p><p>Everything studied feeds one map of related ideas.</p></div>
</div>

<div class="chain">
  <div><span class="chain__n">1</span><strong>Capture</strong>Two streams: what the laptop plays and what the microphone hears. Echo of the speakers in the microphone is filtered out.</div>
  <div><span class="chain__n">2</span><strong>Transcribe</strong>A speech model on the graphics card. A short word list helps with names and English terms.</div>
  <div><span class="chain__n">3</span><strong>Note</strong>A small language model writes decisions and actions from the new text.</div>
  <div><span class="chain__n">4</span><strong>Check</strong>Every point must quote the transcript. A point whose quote is not there is dropped.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Minutes</strong>A Word file with the notes and anything asked during the meeting.</div>
</div>

### Three decisions the measurements made

| Question | Options | Measured | Decision |
|---|---|---|---|
| Which speech model for meetings that mix two languages? | A Vietnamese-only model; a multilingual one | 21.7% word error against 11.4% | Meetings switch to the multilingual model and back afterwards |
| A bigger language model for better notes? | 4-billion and 9-billion parameter models | The larger one took 7.8 GB, doubled the delay and found nothing more | Keep the smaller one |
| Should it suggest questions by itself? | Always on; only when asked | Unprompted suggestions matched 0 of 3 expected questions in every run | Notes run continuously; questions are answered when I press a button |

<p class="level"><b>Level 3</b> Detail</p>

## What's inside

Open a card for the detail.

<div class="cards cards--inside">

  <div class="card card--open"><span class="card__title">Live transcript</span><span class="card__text">Words appear as people speak, with live measures of delay and accuracy.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Two speakers by source.</strong> What the laptop plays is the other side; the microphone is you. No voice recognition of individuals is needed.</p>
      <p><strong>Delay.</strong> About 10 seconds from speech to text. The first sentences take about 20 seconds while the meeting model loads.</p>
      <p><strong>Word list.</strong> Names and terms given at the start are spelled correctly more often: the error rate fell from 11.4% to 8.7% on the test meeting.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Meeting co-pilot</span><span class="card__text">A running summary of decisions and actions, questions answered on demand, then minutes in Word.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Notes.</strong> One call to the model every 30 seconds, for decisions and actions only. That keeps the load low enough for a live meeting.</p>
      <p><strong>Ask.</strong> A box and three buttons: what should I ask, what is still stuck, what was just said. The answer draws on the notes, the latest transcript and earlier text on the same subject, in 4 to 8 seconds.</p>
      <p><strong>Grounded.</strong> Each point carries a quote from the transcript and is dropped if the quote cannot be found.</p>
      <p><strong>Small window.</strong> It stays on top of the meeting app.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Study from videos</span><span class="card__text">Find a lecture by keyword, then get a timestamped transcript, notes, and a summary in numbered parts.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Find.</strong> Search for a topic by keyword, or search across everything already saved: transcripts and notes.</p>
      <p><strong>Transcript.</strong> The video's own captions where they exist, speech-to-text where they do not.</p>
      <p><strong>Notes.</strong> Highlight a line or write at the moment being played. Notes are searchable and the question box can use them.</p>
      <p><strong>Summary.</strong> An opening line, then numbered parts with timestamps, in its own words. The code removes a point that copies eight words or more in a row, gets a number wrong, or cannot be tied to a line of the transcript.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Study from books</span><span class="card__text">PDF, EPUB or Word split into chapters, with key ideas and points to remember for each.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Chapters.</strong> Taken from the file's table of contents or from heading lines. An overlong chapter is split, e-book markers are removed, and a scanned book is reported as needing OCR first.</p>
      <p><strong>Per chapter.</strong> Concepts, points to remember and a closing line.</p>
      <p><strong>Questions.</strong> Answers quote the book.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Ask and map</span><span class="card__text">Ask follow-up questions with sources, and see related ideas across videos and books on one map.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Follow-ups.</strong> The chat tells a follow-up from a new subject or a return to an old one, rewrites the question to stand alone, and answers with timestamps or page sources.</p>
      <p><strong>Map.</strong> Concepts from every video and book are merged by meaning. A dashed line joins ideas that are close; pressing one opens its source.</p>
    </div>
  </div>

  <div class="card card--open"><span class="card__title">Read aloud</span><span class="card__text">Any summary can be read out, in a built-in Vietnamese voice or one made from a sample.</span><span class="card__more">Open</span>
    <div class="card__detail">
      <p><strong>Where.</strong> A button on summaries, chapter concepts, answers and notes.</p>
      <p><strong>Voices.</strong> Several built-in Vietnamese voices. A reading voice can also be made from a short audio sample. It stays on the machine, for private study only, and the release review asks for a consent reminder before one is made.</p>
      <p><strong>Cost.</strong> About half a gigabyte of graphics memory, and it speaks faster than real time.</p>
    </div>
  </div>

</div>

## Measurements and release review

<details class="fold" markdown>
<summary>Meeting mode, measured on 10 Dec 2026 <span class="fold__n">8 rows</span></summary>

One scripted meeting of 85 seconds, in Vietnamese with English terms, with an answer sheet of 4 issues, 1 decision, 4 actions and 3 questions worth asking. Laptop with an 8 GB graphics card.

| Measure | Result |
|---|---|
| Word error rate, multilingual speech model | 11.4%; 8.7% with a word list |
| Word error rate, Vietnamese-only speech model | 21.7% |
| Speech to text on screen | About 10 s |
| Minutes ready after speech ends | About 4 to 6 s |
| Graphics memory, speech model and small language model | 6.2 GB |
| Graphics memory with the larger language model | 7.8 GB, double the delay, no better result |
| Issues caught, live run | 0 to 1 of 4 before the fix, 3 of 4 after |
| Actions caught | 4 of 4 |

</details>

<details class="fold" markdown>
<summary>What the measuring found <span class="fold__n">5 faults</span></summary>

| Fault | Effect | Fix |
|---|---|---|
| The quote filter was too strict with short answers and with quotes joined by an ellipsis | Correct points were thrown away in a live run | It now also looks at the sentence before and splits joined quotes |
| A background summarising job restarted with the server | The large model flooded the graphics memory mid-meeting | Background work pauses and the large model unloads while a meeting runs |
| A debug setting kept meeting audio on disk | Recordings nobody asked for | Meeting mode no longer saves audio; the old files were deleted |
| The small model spent its whole budget "thinking" and returned nothing | An empty co-pilot | Reasoning switched off for this task |
| Once in two runs, two models loaded at the same moment | A 45-second stall at the start | Known; still to fix |

</details>

<details class="fold" markdown>
<summary>Review before publishing the code <span class="fold__n">10 Dec 2026</span></summary>

A check of the whole app by three roles, engineering, security and legal, before any code goes public. Nothing was changed during the review.

| Area | Finding | Status |
|---|---|---|
| Security | The local server accepted requests from any web page | <span class="st st--wait">Must fix first</span> |
| Security | It listened on every network interface by default, not only the laptop itself | <span class="st st--wait">Must fix first</span> |
| Install | The list of required libraries was incomplete, so a fresh install would not run | <span class="st st--wait">Must fix first</span> |
| Repository | Two lines of the ignore file were merged into one | <span class="st st--wait">Must fix first</span> |
| Secrets | Scan for keys and tokens | <span class="st st--ok">None found</span> |
| Licences | Two dependencies have licences that restrict reuse | <span class="st st--wait">For me to decide: accept the licence or replace the library</span> |
| Consent | Recording a meeting needs the others' agreement | <span class="st st--wait">A reminder on screen before a meeting starts</span> |

The release is planned in four small rounds, starting with putting the folder under version control.

</details>

<details class="fold" markdown>
<summary>Still open <span class="fold__n">4 items</span></summary>

- Names of people are often transcribed wrongly without a word list.
- The automatic scorer under-counts, because one answer-sheet line bundles several ideas. The answer sheet needs splitting.
- Real meetings, transcript only, need adding to the test set.
- Screenshots will be added with the public release.

</details>
