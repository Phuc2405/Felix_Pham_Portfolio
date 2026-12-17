---
title: Study Assistant
hide:
  - toc
---

# Study Assistant

<div class="pmeta"><span><b>When</b> Dec 2026</span><span><b>Domain</b> Learning tools and local language models</span></div>

<p class="lede">A lecture is an hour long, a book is three hundred pages, and a summary written by a model may say things neither of them said. I built a study app for my own laptop where every summary, answer and quiz question points back to the minute or the page it comes from.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Summaries from AI tools are quick to read and hard to check, and most tools want your files on their server.</div>
  <div><span class="label">What I did</span>Built one library for videos and books, with summaries, questions and spaced review written by local models, and checks in code that drop whatever the source does not support.</div>
  <div><span class="label">Outcome</span>A working app on one laptop, in Vietnamese, used for my own study.</div>
</div>

<figure class="shot"><img src="../../images/projects/study-assistant-summary.jpg" alt="Study Assistant showing a saved lecture: the video on the left, and on the right a summary in numbered parts where each point carries a time" loading="lazy"><figcaption>A saved lecture and its summary. Each point links to its moment in the video. The player is blurred because the lecture belongs to its creator.</figcaption></figure>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Save a lecture or add a book, and the app prepares it in the background: the words, a summary in parts, and questions to test yourself. What you answer wrong comes back days later.

The models are small enough for a laptop, so they make mistakes. That is why the code, not the model, decides what is kept: a point or a question that cannot be tied to the source is thrown away.

<div class="facts">
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">library for videos and books, with categories you name yourself</div></div>
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">checks every quiz question has to pass</div></div>
  <div class="fact"><div class="fact__num">3</div><div class="fact__label">kinds of question: multiple choice, true or false, short answer</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">files of yours sent to a cloud service</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it works

<div class="chain">
  <div><span class="chain__n">1</span><strong>Collect</strong>Search YouTube and save a lecture, or add a PDF, EPUB or Word file.</div>
  <div><span class="chain__n">2</span><strong>Get the words</strong>Captions where they exist, speech-to-text where they do not; a book is split into chapters.</div>
  <div><span class="chain__n">3</span><strong>Write</strong>A local model writes the summary and the questions, naming the lines it used.</div>
  <div><span class="chain__n">4</span><strong>Check</strong>Code compares each point with those lines and drops what does not hold.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Study</strong>Read, ask, take notes, answer, and review again later.</div>
</div>

### One worked example: a question that earns its place

| Step | What it looks like |
|---|---|
| Written | The model writes a multiple-choice question and names the lines of the lecture it rests on |
| Source is real | Those lines exist, at a time inside the video |
| Answer is there | The numbers and names in the answer are in those lines |
| Not copied | It does not repeat eight words or more in a row, so it asks for understanding |
| One right option | No wrong option is as close to the lines as the right one |
| Enough is enough | At most 10 per source: 5 multiple choice, 3 true or false, 2 short answers |

<figure class="shot"><img src="../../images/projects/study-assistant-quiz.jpg" alt="A quiz question answered wrong: the right option is marked, with a short explanation, the time in the video and the words it rests on" loading="lazy"><figcaption>A wrong answer shows the right one, the reason, the moment in the video and the words it rests on. The question comes back the next day.</figcaption></figure>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>What each part does <span class="fold__n">7 parts</span></summary>

| Part | What it does |
|---|---|
| Library | Videos and books together. Search by name, channel or category; books show their cover or first page |
| Video | The player beside the summary, the words, the notes and a chat |
| Book | Split into chapters from its table of contents or headings, each with key ideas and points to remember |
| Notes | Highlight a line, or write at the moment being played. Notes can be searched |
| Ask | Follow-up questions are understood in context; answers carry times or pages |
| Review | Wrong answers come back after 1, 3, 7 and 21 days |
| Read aloud | Summaries, answers and notes, in a Vietnamese voice made on the laptop |

</details>

<details class="fold" markdown>
<summary>What keeps a summary honest <span class="fold__n">3 checks</span></summary>

| Check | What it removes |
|---|---|
| Copying | A point that repeats eight words or more in a row from the source |
| Numbers | A point whose numbers are not in the lines it names |
| Support | A point that cannot be tied to any line. For books, a second pass rereads the source next to each statement |

</details>

<details class="fold" markdown>
<summary>Design and safety choices <span class="fold__n">6 choices</span></summary>

| Choice | Why |
|---|---|
| The model names its lines; the code looks up the time or page | A model asked for a timestamp invents one |
| Multiple choice is graded by code, a short answer by a small model that sees only the source | Quick where it can be exact, careful where it cannot |
| A question can be marked wrong by the learner | The person reading is the last check |
| The app listens on this computer only, and refuses requests from other web pages | What someone studies is their own business |
| Deleting a video or book deletes its words, summary and questions | Nothing is left behind that can no longer be checked |
| A voice made from a sample stays on the laptop, for private study, after a consent reminder | A voice is personal |

</details>
