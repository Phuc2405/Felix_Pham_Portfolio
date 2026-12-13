---
title: Quality assurance (QA) · Processville
tags:
  - Processville
  - Tester
---

<p class="crumb"><a href="../">Processville</a></p>

# Quality assurance (QA)

<p class="lede">How were the test cases derived?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The app already had thousands of the developer's unit tests. My job was to find what a person meets that they do not cover: narrow phones, keyboard access, a question that arrives at random, and, once the account was removed, proof that nothing leaves the device.

Each test case starts from a requirement, goes through a technique chosen for what that requirement looks like, and is traced back to it.

<div class="facts">
  <div class="fact"><div class="fact__num">28</div><div class="fact__label">live requirements, each traced to its test cases</div></div>
  <div class="fact"><div class="fact__num">4</div><div class="fact__label">test design techniques, each picked for what the requirement looks like</div></div>
  <div class="fact"><div class="fact__num">50</div><div class="fact__label">test cases, each naming the technique it comes from</div></div>
  <div class="fact"><div class="fact__num">8</div><div class="fact__label">gaps found while writing them; 7 now settled</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I designed the test cases

<div class="chain">
  <div><span class="chain__n">1</span><strong>Requirement</strong>One rule the app must follow.</div>
  <div><span class="chain__n">2</span><strong>Analysis</strong>What can vary: inputs, screen sizes, states, the order of actions.</div>
  <div><span class="chain__n">3</span><strong>Technique</strong>The way to cut that into a few tests.</div>
  <div><span class="chain__n">4</span><strong>Test conditions</strong>Each thing to check, in one line.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Test cases</strong>Precondition, steps, expected result.</div>
</div>

### The techniques, in plain words

| Technique | What it means | Where I used it here |
|---|---|---|
| Equivalence partitioning (EP) | Split the inputs into groups the app treats the same way; one value stands for its whole group | Feedback images: JPG or PNG accepted, anything else refused. Screens: one phone, one tablet, one laptop width |
| Boundary value analysis (BVA) | Test at each limit and just past it, where mistakes hide | Feedback: 5,000 characters, then 5,001; exactly 5 MB, then one byte more. The bank's last entry: 16:44, 16:45, 16:46; closing: 17:00, 17:14, 17:15 |
| Decision table | List every combination of conditions and the outcome each one must give | A file that breaks two rules at once: which reason the user sees. A record: which board, better or worse, normal play or practice |
| State transition | Draw every state and the moves allowed between them; test each move, and try the moves that must be refused | A customer from arrival to posted or gone; a rejected payment must never be posted |

### One worked example: feedback limits

Feedback opens the user's own email app, and the dialog first checks what the user typed and attached.

| Step | What it looks like |
|---|---|
| Requirement | `REQ-FB1` Feedback opens the user's email app with the message written; `BR-08` sets the limits: up to 5,000 characters, up to 3 images, JPG or PNG, 5 MB each |
| Analysis | Four inputs vary: message length, each file's type, each file's size, images already attached. It ends in an email, or a reason |
| Technique | BVA for length, size and count: the limit, and just past it. EP for the type: JPG and PNG in, GIF out. A decision table for a file that breaks two rules |
| Test conditions | An empty message is not sent · a GIF is refused · over 5 MB is refused · a 4th image is not added · a file that breaks two rules gives the type reason |
| Test cases | `TC-PRV-10` for the limits; `TC-PRV-07` for a valid message opening the email app |

One written out:

<div class="aside" markdown>
**TC-PRV-10 · Feedback form: message and screenshot limits**

**Precondition.** The app is open in English on a desktop browser. Test files: two 1 MB images (a.jpg, b.png) and a third (d.png); five-mb.png of exactly 5,242,880 bytes; over.jpg one byte larger; anim.gif (1 MB) and big.gif (6 MB); a text of 5,001 characters.

1. Open Feedback, leave the message empty and press Send by email. *Expected:* no email opens; the form says "Write a few words first."
2. Paste the 5,001-character text. *Expected:* the field holds exactly 5,000 characters.
3. Replace the text with one character, then choose five-mb.png. *Expected:* it is added, with its name and size.
4. Choose over.jpg. *Expected:* refused: "over.jpg: larger than 5 MB".
5. Drop anim.gif, then big.gif. *Expected:* both refused: "only JPG or PNG images". big.gif gets the type reason, not the size one: type is checked first.
6. Choose a.jpg and b.png, then paste d.png. *Expected:* the first two are added; d.png is refused: "At most 3 images: d.png was not added".
</div>

The other cases follow the same shape. They are all in the download below.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### The test diagrams

How the tests are designed, how they trace back, and the state model they walk. Click a diagram to open it over the page, then zoom and drag. These diagrams are wide: scroll sideways too.

=== "Test design"

    **Shows:** the path from a requirement to its test cases: the analysis, the technique chosen and the test conditions, with the feedback form worked through.

    <div class="wide" markdown>

    [![Test design: requirement, analysis, the four techniques, test conditions and test cases, with the feedback limits worked through](../../images/processville-qa-test-design.svg){ .flow loading=lazy }](../../images/processville-qa-test-design.svg "Open full size")

    </div>

=== "Test levels"

    **Shows:** the five levels the tests run at, what each covers, and who owns it: unit and property tests are the developer's, the rest are QA's.

    <div class="wide" markdown>

    [![Test levels: unit and property tests by the developer; browser tests, accessibility, exploratory testing and a real iPhone by QA](../../images/processville-qa-test-levels.svg){ .flow loading=lazy }](../../images/processville-qa-test-levels.svg "Open full size")

    </div>

=== "Traceability"

    **Shows:** each requirement, its user story, and the test cases that cover it.

    <div class="wide" markdown>

    [![Traceability: requirements to user stories to test cases](../../images/processville-qa-traceability.svg){ .flow loading=lazy }](../../images/processville-qa-traceability.svg "Open full size")

    </div>

=== "Payment states"

    **When:** a customer walks into the simulated bank. **Ends:** posted and reconciled at night, or nothing posted. Each move carries the test case that walks it; dashed red moves must be refused, and are tested too.

    <div class="wide" markdown>

    [![State-transition test: a customer's payment, with the test case on each move and the refused moves](../../images/processville-qa-payment-lifecycle.svg){ .flow loading=lazy }](../../images/processville-qa-payment-lifecycle.svg "Open full size")

    </div>

<details class="fold" markdown>
<summary>Gaps found while writing the test cases <span class="fold__n">8 gaps</span></summary>

| Gap | Risk if left | How it was settled |
|---|---|---|
| The form stops typing at 5,000 characters without saying so, while the requirement says it warns | A learner who pastes a long text loses its end without knowing | The owner kept the app: the box simply stops, no warning; the criterion was rewritten (CH-08) |
| "5 MB" is not stated in bytes | A file one computer calls under 5 MB is refused | The rule now says 5,242,880 bytes (CH-07) |
| Is a customer arriving at exactly 16:45 let in? | Two readers expect two answers | Let in before 16:45 only; TC-SIM-05 tests 16:44, 16:45, 16:46 (CH-08) |
| Closing time: 17:00 in the rule, 17:15 in the app's report | The lesson and the simulation teach two times | Both are right: the branch closes at 17:00 and ticket holders are served until 17:15; the rule now says so, and TC-SIM-12 tests both edges (CH-08) |
| A sudden question with no answer is still being clarified | TC-GM-03's expected result can change | Still open with the owner (Q-06); the case waits for the answer |
| "No desk hidden" has no measure | Two testers judge the same view differently | Each desk's box must sit inside the visible map, measured once the card has opened (CH-07), so TC-LP-04 can be automated |
| The 3D triangle budget has no number | No test case can check it from outside | The rule now gives the numbers (CH-07). They are counted per 3D model, so the developer's unit checks cover them, not a test from the screen |
| What "Copy message" copies: the message alone, or the whole prepared email | A hand-sent email may lose the type or the screenshot list | The whole prepared email, word for word the same as the email app gets; TC-PRV-14 checks it |

</details>

## Download

The test case pack has the requirements and rules, the RTM, all 50 test cases with the technique each comes from, preconditions, steps and expected results, and the gap list. The diagrams come as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Processville-Test-Case.xlsx" download>Download the test case pack (.xlsx)</a><a class="btn" href="../../../downloads/Processville-QA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a><a href="../security/">Security</a><a href="../seo/">SEO</a></div>
