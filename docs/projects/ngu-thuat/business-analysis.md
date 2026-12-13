---
title: Business analysis · Ngũ Thuật
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# Business analysis

<p class="lede">How do you write requirements for an app that already exists?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-went-about-it"><b>Level 2</b><strong>How I went about it</strong>Baseline, change requests, the trace</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Requirements, stories, rules, questions</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

I documented it as built, then wrote each change as a change request, so nothing slips in without a reason.

Every request can be followed from the sentence the user said, to the requirement, to the screen that implements it and the test that covers it.

<div class="facts">
  <div class="fact"><div class="fact__num">17</div><div class="fact__label">requirements in 7 groups, each with a source</div></div>
  <div class="fact"><div class="fact__num">6</div><div class="fact__label">user stories with Given / When / Then</div></div>
  <div class="fact"><div class="fact__num">5</div><div class="fact__label">change requests, each with reason, impact and decision</div></div>
  <div class="fact"><div class="fact__num">11</div><div class="fact__label">diagrams, kept as editable draw.io files</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I went about it

There was no requirements document. The inputs, in order of weight, were what the user said in conversation, the running app, and the measurements taken the same day.

<div class="chain">
  <div><span class="chain__n">1</span><strong>Listen</strong>Write down the complaint in the user's own words.</div>
  <div><span class="chain__n">2</span><strong>Baseline</strong>Describe what the app does today, marked "existing".</div>
  <div><span class="chain__n">3</span><strong>Requirement</strong>One statement, one measure, one priority.</div>
  <div><span class="chain__n">4</span><strong>Story</strong>Who wants it and how we will know it works.</div>
  <div><span class="chain__n">5</span><strong>Trace</strong>Link it to a screen and a test.</div>
</div>

### One request, followed all the way

<div class="chain">
  <div><span class="chain__n">Said</span><strong>"It only sends the text back. It doesn't summarise."</strong>The user, 30 Nov 2026.</div>
  <div><span class="chain__n">REQ-L1</span><strong>Each step opens with a summary</strong>A few plain sentences, naming the book they come from.</div>
  <div><span class="chain__n">US-02</span><strong>Short idea first, then the book</strong>So a newcomer knows what they are learning.</div>
  <div><span class="chain__n">Screen</span><strong>Lesson step card</strong>Summary open, book folded, "see next" below.</div>
  <div class="chain--end"><span class="chain__n">TC-L1-01</span><strong>Passed</strong>The step opens with the summary and its source line.</div>
</div>

### What the requirements cover

| Area | Group | IDs | Count |
|---|---|---|---|
| Learning | Picture lessons | REQ-L1 to L4 | 4 |
| Learning | Breathing timer voice | REQ-V1, V2 | 2 |
| Learning | Microcosmic orbit lesson | REQ-T1 | 1 |
| Technical | Performance | REQ-P1, P2 | 2 |
| Technical | Sources | REQ-S1 | 1 |
| Phone and desktop | Screens | NFR-R1 to R4 | 4 |
| Phone and desktop | Legal | REQ-LG1 to LG3 | 3 |

Out of scope for this round: the Four Pillars tool, publishing the code, and the Medicine and Physiognomy arts.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Requirements <span class="fold__n">17 rows</span></summary>

| ID | Type | Priority | Requirement | Where it came from |
|---|---|---|---|---|
| REQ-P1 | Non-functional | Must | Changing screen never freezes the browser: the new screen shows within 200 ms and no task runs longer than 200 ms, when the machine is idle | User: "every time I switch module it lags badly" |
| REQ-P2 | Non-functional | Must | Heavy background work (indexing, OCR, transcription) does not block the app: the server answers within 5 s even when the machine is busy | Measured: one call took 68 to 75 s while indexing ran inside the server |
| REQ-L1 | Functional | Must | Each learning step opens with a summary: a few plain sentences drawn from the step's quotes, naming the book | User: "it only sends the information back, it doesn't summarise" |
| REQ-L2 | Functional | Must | The book's own words are folded under "The book says (N quotes)" and open on click | User: "too much information and they don't know what to press" |
| REQ-L3 | Functional | Must | Buttons and selectors say what they are for: "Lesson" (in order) and "See more (when needed)", with one line of explanation | User: "people don't know what it is saying or why they should press" |
| REQ-L4 | Functional | Must | A learning screen has no questions, quizzes or review cards | User: "No need. Just learning, no asking" |
| REQ-V1 | Functional | Must | The prompting voice sounds natural: slowness comes from pauses between phrases, not from stretching the audio | User: "the voice is rough, like a robot" |
| REQ-V2 | Functional | Should | Each prompt says where the breath goes, following a quote already on the screen | User: "breathe in where, from where to where" |
| REQ-T1 | Functional | Must | The orbit lesson names its choice "circulate following the book" and says where the books differ | User: "what are these schools, what is different between them" |
| REQ-S1 | Non-functional | Must | Every quote on a lesson card is word for word from the library and can be checked to the line; anything written by a model is labelled | Project rule: every idea taken from a text carries a source you can open |
| NFR-R1 | Non-functional | Must | Every main screen works from 360 to 1920 px wide: no sideways scroll; buttons and fields stay inside their frame | User, 7 Dec: "make it for phone and computer screens" |
| NFR-R2 | Non-functional | Must | On a phone, targets are at least 24 by 24 px and text at least 12 px; a closed side panel takes no keyboard focus | WCAG 2.2 AA; defect BUG-003 |
| NFR-R3 | Non-functional | Should | On a desktop 1280 px or wider, a line of reading text is about 95 characters at most; a short form sits on one row | Readability on wide screens |
| NFR-R4 | Non-functional | Must | The web app works on a real phone: number keypad for dates, no breakage when rotated | Phones can only reach the web app |
| REQ-LG1 | Functional | Must | The web app has a privacy notice and an unticked consent box on the sign-up form | Legal memo items L-01, L-02 |
| REQ-LG2 | Functional | Must | A user can delete their own account and every saved chart and reading | Legal memo item L-03 |
| REQ-LG3 | Functional | Should | The sign-up form and terms say "for people aged 16 and over" | Legal memo item L-05 |

</details>

<details class="fold" markdown>
<summary>User stories and acceptance criteria <span class="fold__n">6 rows</span></summary>

| ID | Story | Requirements | Acceptance criteria | Status |
|---|---|---|---|---|
| US-01 | As a learner, I want the next screen to appear at once, so my study is not interrupted | REQ-P1, P2 | Given the machine is idle, when I open a screen, then it shows at once and does not freeze | Done |
| US-02 | As someone who knows nothing yet, I want each step to give the main idea before the book's words, so I know what I am learning | REQ-L1 to L4, S1 | Given I open a step, when I look at the card, then I see the summary first, the book folded, and "see next" below | Done |
| US-03 | As someone practising breathing, I want a soft, natural voice that says where the breath goes, so I can sit and listen for a long time | REQ-V1, V2 | Given the voice is on, when I practise for 5 minutes, then I hear no distortion and each prompt names the path of the breath | Waiting for a listening test |
| US-04 | As a newcomer, I want to understand why the orbit lesson has several options, so I pick the right one | REQ-T1 | Given I open the lesson, when I read the first line, then I know where the books differ | Done |
| US-05 | As a user, I want the app to work on a phone or a computer, so I can study anywhere | NFR-R1 to R4 | Given a 360 px frame, when I open any main screen, then nothing scrolls sideways and no button is cut. Given 1920 px, then a short form is on one row and lines are 95 characters or fewer. Given a phone with the chat panel closed, when I press Tab, then focus never lands on the hidden panel. Negative: given a birth date typed wrongly and submitted, when I come back to the chart screen, then the form shows and nothing breaks | Done |
| US-06 | As a web user, I want to know where my data is kept and be able to delete it all, so I feel safe saving a chart | REQ-LG1 to LG3 | Given the sign-up form, then there is a privacy link and an unticked consent box; when I submit without ticking, then I am told consent is needed. Given I am signed in, when I press Delete account and confirm, then every chart, reading and the account are gone and signing in again fails. Negative: given I do not confirm, then nothing is deleted | Done |

</details>

<details class="fold" markdown>
<summary>Use case: learn with pictures <span class="fold__n">UC-01</span></summary>

**Actor:** learner. **Trigger:** opens a picture lesson. **Result:** the step is marked as done.

1. The learner opens a lesson and stays on **Lesson**, the default.
2. The app shows "Step N of total", the step's name, and the picture playing that part.
3. The **summary** is open at the top of the card: a few sentences and the line "summarised from N quotes (book)".
4. To compare, the learner opens **The book says (N quotes)**. Each quote links to its page.
5. To go further, the learner picks an item under **See next**. Its card is added below; the old one can be hidden.
6. The learner presses **Done**, then **Next**.

Exceptions:

- **3a.** The step has no written summary yet: the app picks two or three central quotes by a ranking method, with no AI, and says the machine chose them.
- **3b.** The step has no quotes: it says "no quote for this item yet".
- **5a.** Nothing is related: "See next" is not shown.

</details>

<details class="fold" markdown>
<summary>Business rules <span class="fold__n">2 rows</span></summary>

| ID | Rule | Source |
|---|---|---|
| BR-01 | Only one indexing process runs at a time, enforced with a lock file | Architecture decision ADR-001 |
| BR-02 | A quote is word for word, with its line and page. Text written by a model is labelled. Where the book is silent, the card says "no source yet" | Project rules on sources |

</details>

<details class="fold" markdown>
<summary>Change requests <span class="fold__n">5 rows</span></summary>

| ID | Date | Change | Reason | Decision |
|---|---|---|---|---|
| CR-01 | 30 Nov 2026 | Picture lessons and the study path: less text, picture first, with sound. Selectors with more than three options become drop-downs | Product audit; the user: "too much text", "why is there no sound" | Approved, its step card later replaced by CR-02 |
| CR-02 | 30 Nov 2026 | The six-part lesson card becomes three parts: summary, the book (folded), see next | The user found it confusing and did not know what to press | Approved |
| CR-03 | 30 Nov 2026 | Summaries are written by a model that runs on the machine and must pass a quality gate, instead of being written by hand | The user wanted it handled as a machine-learning task with a test set and a measure | Approved |
| CR-04 | 7 Dec 2026 | Web app: privacy notice, consent box with a consent log, delete account, fonts served from the site | Legal memo; the user asked for the legal items | Approved |
| CR-05 | 7 Dec 2026 | Web app: terms of use; ask for consent before saving on older accounts; a reminder not to type sensitive details; two layout fixes | The user's follow-up decisions | Approved |

</details>

<details class="fold" markdown>
<summary>Open questions log <span class="fold__n">6 rows</span></summary>

Questions are part of the record. An answer often changes a requirement.

| ID | Question | Answer | Status |
|---|---|---|---|
| Q-01 | If the re-recorded voice is still not good enough: a human recording, bell only, or another reader? | — | Open |
| Q-02 | Is a 200 ms budget for changing screen acceptable when the machine is idle? | Yes, and smaller is better: 200 ms is a ceiling, not a target | Answered |
| Q-03 | May summaries written in advance be the default? Until now the default had no AI text | Make it a machine-learning task: a local model, a test set, a measure, a gate. The user only does the final check | Answered, became CR-03 |
| Q-04 | The desktop build only answers to its own machine. Phones use the web app only, or open the desktop build to the home network? | Web on the phone first; the desktop build on a phone later | Answered |
| Q-05 | Saved charts on the web: keep the birth date on a server, or only in the browser? | Decided on 11 Dec: only in the browser | Answered |
| Q-06 | Should the contact box on the chart be filled in? If it leads to a paid reading, ask a lawyer first | Later | Open |

</details>

<details class="fold" markdown>
<summary>Diagrams produced <span class="fold__n">11</span></summary>

Architecture, architecture change, data flow, web data, entity model, flowchart, sequence for changing screen, lifecycle of a learning step, story map, traceability, use case. Each exists as a draw.io file so I can edit it by hand.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../ux/">UX design</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance (QA)</a><a href="../security/">Security and privacy</a></div>
