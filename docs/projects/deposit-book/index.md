---
title: Deposit Book
hide:
  - toc
tags:
  - Deposit Book
  - Business analysis
  - Quality assurance
---

# Deposit Book

<div class="pmeta"><span><b>When</b> Dec 2026</span><span><b>Domain</b> Term deposits, Australia</span><span><b>Data</b> The banks' own product data, open under the Consumer Data Right</span></div>

<p class="lede">A term deposit has a last day. Tell the bank nothing, and at 6 of the 9 banks I read it starts a new term by itself, at the rate of that day. This page shows that step before it happens, next to the rates 75 banks publish.</p>

<div class="summary3">
  <div><span class="label">The problem</span>The rates of one bank go up and down like stairs: at ANZ, 6 months pays 3.50% and 7 months 5.00%. What happens on the last day is written somewhere else, in the small print. A saver who forgets the day lands on whichever step comes next.</div>
  <div><span class="label">What I did</span>Read the term deposit records of every bank that publishes them, read the rule for the last day on the sites of 9 banks, checked the law before drawing a screen, wrote the requirements and the test cases, and built the page.</div>
  <div><span class="label">Outcome</span>A live page with facts only: the stairs of any bank, its rule for the last day and a list of 75 banks. On a person's own computer it does more: they type an amount, see the difference in dollars, keep the deposits they have, and nothing they type leaves that computer.</div>
</div>

## What it shows

<div class="modes">
  <div class="modes__group"><span class="label">On the live page</span>
      <figure><a href="../../images/projects/deposit-book-steps.jpg"><img src="../../images/projects/deposit-book-steps.jpg" alt="The first screen for ANZ, 6 months: if you tell the bank nothing, a new term starts, today at 3.50%. Below, every length of the bank as a stair: a person asleep on the red one at 3.50%, the next one white at 5.00%" loading="lazy"></a><figcaption><strong>The step after this one.</strong> Every length of one bank as a stair, as high as its rate, with the bank's own rule for the last day and a link to it.</figcaption></figure>
      <figure><a href="../../images/projects/deposit-book-list.jpg"><img src="../../images/projects/deposit-book-list.jpg" alt="6 months at every bank, in name order: AMP Bank GO 5.50%, ANZ 3.50% and 0.10%, Arab Bank Australia 5.45%, each with a dot on a scale from 3% to 6%" loading="lazy"></a><figcaption><strong>One length at every bank.</strong> In name order, with no winner. A line opens to its conditions, its date and the bank's own page.</figcaption></figure>
      <figure><a href="../../images/projects/deposit-book-fails.jpg"><img src="../../images/projects/deposit-book-fails.jpg" alt="If a bank fails: up to $250,000 for each person and each licence, with 9 groups of bank names that share a licence and a link to the regulator's list of 21 Dec 2026" loading="lazy"></a><figcaption><strong>If a bank fails.</strong> What the government covers, and which bank names share one limit because they share one licence.</figcaption></figure>
  </div>
  <div class="modes__group"><span class="label">On a person's own computer (pictures with 2 made-up banks)</span>
      <figure><a href="../../images/projects/deposit-book-forgotten.jpg"><img src="../../images/projects/deposit-book-forgotten.jpg" alt="The same screen on a person's own computer: Example Bank, 6 months, 50,000 AUD. If you tell the bank nothing, you earn less: $374. The money goes on at 3.40%, and 7 months pays 4.90%" loading="lazy"></a><figcaption><strong>What a forgotten day costs.</strong> An amount, a bank and a length: the difference in dollars over the same days. For a deposit that is kept here, also the days left and until when the choice can be changed.</figcaption></figure>
      <figure><a href="../../images/projects/deposit-book-lines.jpg"><img src="../../images/projects/deposit-book-lines.jpg" alt="2 lines growing from today: Example Bank 6 months at 3.40% ends at $848, Sample Bank 12 months at 5.10% stands at $2,040 on 10 Oct 2027, $1,192 apart" loading="lazy"></a><figcaption><strong>Two choices, day by day.</strong> Two lines grow from today to the last day. Drag the day to see what each has earned by then.</figcaption></figure>
      <figure><a href="../../images/projects/deposit-book-own.jpg"><img src="../../images/projects/deposit-book-own.jpg" alt="An own deposit at Example Bank at 4.20% next to Sample Bank at 5.10%, taken out today with $150 taken off: the lines cross after 4 months and end $124 apart" loading="lazy"></a><figcaption><strong>A deposit of their own.</strong> Written once as a sentence, then compared: stay to the end, or take it out today.</figcaption></figure>
  </div>
</div>

## How it works

<div class="chain">
  <div><span class="chain__n">1</span><strong>Read</strong>Every day a job goes through the public register of banks and asks each one for its term deposits.</div>
  <div><span class="chain__n">2</span><strong>Check</strong>Records that are not a rate for a person are left out and counted. A record that contradicts itself gets a note.</div>
  <div><span class="chain__n">3</span><strong>Keep</strong>One row for each rate, with the day it was read. A rate that moves keeps its old value beside it.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Show</strong>The page reads one small file. After 7 days without an answer a bank is hidden.</div>
</div>

## Decisions that shaped it

| Decision | Why |
|---|---|
| Facts and arithmetic, never "take this one" | In Australia, telling a person which deposit to take is financial advice and needs a licence. So no ranking, no stars, no winner colour, and the list opens in name order |
| Own amounts only on a person's own computer | A person's money next to named banks is the closest this page gets to advice, and it is nobody else's business. On the live page every rate is for the same 50,000 AUD and there is no field for an amount |
| On the live page the second stair is the next length, whatever it pays | Picking the better one for a visitor would be a recommendation. At some banks the next length pays less |
| A bank's rule is shown only when it was read on its own site | For the other banks the page says "not known here, so ask them" |
| Both choices are compared over the same days | 6 months and 7 months do not earn over the same time. The dollars count only the days both have |
| A bank that does not take the amount stays in the list | Its smallest deposit is shown instead of a rate. A bank that disappears without a word looks like a fault |
| A rate older than 7 days is hidden | An old rate looks exactly like a good one |

<div class="aside" markdown>
Data: product data the banks publish about themselves under the Consumer Data Right, and the terms on their own sites. An independent project: no bank and no regulator is involved in it. General facts, not financial advice.
</div>

<div class="links-row"><a class="btn" href="ba/">Business analysis</a><a class="btn" href="qa/">Quality assurance</a><a class="btn btn--solid" href="https://deposit-book-au.vercel.app">Open the live page</a></div>
