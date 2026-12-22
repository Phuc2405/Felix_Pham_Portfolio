---
title: Business analysis · Deposit Book
tags:
  - Deposit Book
  - Business analysis
---

<p class="crumb"><a href="../">Deposit Book</a></p>

# Business analysis

<p class="lede">What may a page say about somebody's money without giving advice?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The first idea was a page that names the bank to put money in. In Australia that is financial advice and needs a licence. So the question became: which facts does a saver need, on one screen, to decide alone?

Reading the banks' records gave the answer. Rates jump between lengths that are 1 month apart, and 6 of the 9 banks I read start a new term by themselves when nobody tells them anything. Both facts are public, on different pages. The requirements put them side by side.

<div class="facts">
  <div class="fact"><div class="fact__num"><!-- n:reqs -->57<!-- /n --></div><div class="fact__label">requirements, each with a source and acceptance criteria</div></div>
  <div class="fact"><div class="fact__num"><!-- n:stories -->17<!-- /n --></div><div class="fact__label">user stories, written as Given / When / Then</div></div>
  <div class="fact"><div class="fact__num">3</div><div class="fact__label">processes, drawn in BPMN 2.0</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I analysed it

<div class="chain">
  <div><span class="chain__n">1</span><strong>Read the law first</strong>What a page may say about a deposit, before any screen.</div>
  <div><span class="chain__n">2</span><strong>Read the data</strong>What the banks publish, and what their records leave out.</div>
  <div><span class="chain__n">3</span><strong>Find the gap</strong>The fact a plain table of rates does not show.</div>
  <div><span class="chain__n">4</span><strong>Requirement</strong>One statement, one source, one way to check it.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Trace</strong>Each one reaches a story, a rule and a test case.</div>
</div>

### One worked example: the forgotten day

| Step | What it looks like |
|---|---|
| Fact | A deposit of 6 months at ANZ ends. Nobody says anything. ANZ starts another 6 months at the rate of that day, 3.50% on 22 Dec 2026. Its 7 months pay 5.00% |
| Limit | The page may state both rates and the difference. It may not say "take 7 months" |
| Rules | `BR-01` interest = amount × rate × days ÷ 365. `BR-15` what a bank does when told nothing is taken only from its own page |
| Requirements | `R-16.1` the first screen says what the bank does with the money. `R-16.2` it shows how much less that earns than another length of the same bank over the same days. `R-16.3` for a saved deposit it shows the days left and how long the choice can still be changed |
| Story | `US-END-01` As a saver with a deposit, I want to know what my bank does if I forget the last day, so that I decide before it does |
| Check by hand | 50,000 × (5.00% − 3.50%) × 182 ÷ 365 = 374 AUD, over the days from 22 Dec 2026 to 22 Jun 2027 |

### What the requirements cover

<!-- rows:groups -->

| Area | What it covers | IDs |
|---|---|---|
| Why | What the product is for and the line it must not cross | G |
| When a term ends | What the bank does when nobody tells it anything, and what that means for the money | R-16, R-17 |
| Try a deposit out | An amount, a bank and a length next to a second choice, drawn day by day | R-06, R-12 |
| Compare banks | One length at every bank, from what the banks publish themselves | R-07, R-08, R-09, R-13, R-14, R-15 |
| My deposits | What the person already has, kept on their own device | R-01, R-02, R-03, R-05 |
| Limits and quality | Privacy, the law, languages, screens | R-04, R-10, R-11 |

<!-- /rows:groups -->

### What 9 banks do on the last day

Read on each bank's own site on 22 Dec 2026, like every rate on this page. General facts, not financial advice: a bank may have changed them since.

<!-- rows:rule -->

| Bank | When nobody tells it anything | Can still be changed |
|---|---|---|
| ANZ (5,000 AUD or more) | Starts the same length again | 7 days, the last day of the term counted in |
| Bankwest | Starts the same length again | 7 days |
| Bendigo Bank | Starts the same length again | 7 days |
| National Australia Bank | Starts the same length again | 7 days |
| St.George Bank | Starts the same length again | 14 days |
| Westpac | Starts the same length again | 6 business days |
| CommBank | Keeps the money aside for up to 26 weeks | 7 days |
| ING | Pays it to the linked account | Has to be told before the last day |
| Macquarie | Pays it to the linked account | Has to be told before the last day |

<!-- /rows:rule -->

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### The 3 processes

In BPMN 2.0: a band is one party, a diamond is a decision, each end circle is one way the process ends. Click a diagram to open it over the page, then zoom and drag.

=== "When a term ends"

    **When:** a deposit reaches its last day. **Ends:** the money goes as told, is fixed for a new term, comes out, or waits aside.

    <div class="wide" markdown>

    [![When a term ends, in BPMN: the page shows the bank's rule and the days left; the saver tells the bank, or the bank follows its own rule: a new term, a payment to the linked account, or money kept aside](../../images/deposit-book-flow-end-of-term.svg){ .flow loading=lazy }](../../images/deposit-book-flow-end-of-term.svg "Open full size")

    </div>

=== "Try a deposit out"

    **When:** a saver opens the page. **Ends:** they know how far apart two choices are, or why no rate is shown.

    <div class="wide" markdown>

    [![Try a deposit out, in BPMN: rates younger than 7 days are read, the first choice comes from an own deposit or the first screen, both published rates are looked up and both lines drawn, as often as the saver likes](../../images/deposit-book-flow-try-out.svg){ .flow loading=lazy }](../../images/deposit-book-flow-try-out.svg "Open full size")

    </div>

=== "Read the banks again"

    **When:** the numbers are older than 12 hours. **Ends:** the page has the rates of today; a bank that did not answer keeps its last ones.

    <div class="wide" markdown>

    [![Read the banks again, in BPMN: the register is read, every bank is asked for its term deposits, answers are kept, checked and written to the page's file](../../images/deposit-book-flow-read-rates.svg){ .flow loading=lazy }](../../images/deposit-book-flow-read-rates.svg "Open full size")

    </div>

### Who uses it, and for what

[![Use case diagram: a saver tries a deposit out, compares banks, keeps a deposit, compares staying with moving, moves or deletes their data and checks the last day; the job reads the banks again](../../images/deposit-book-use-case.svg){ .flow loading=lazy }](../../images/deposit-book-use-case.svg "Open full size")

<details class="fold" markdown>
<summary>Requirements <span class="fold__n"><!-- n:reqs -->57<!-- /n --> rows</span></summary>

<div class="tfilter" data-cols="Area,Priority"></div>

<!-- rows:requirements -->

| ID | Area | Priority | Requirement |
|---|---|---|---|
| G-1 | Why | Must | A saver sees in dollars what another length or another bank pays, without typing any bank's rate. |
| G-2 | Why | Must | The page shows something a plain rate table does not: how much one month more or less changes the interest. |
| G-3 | Why | Must | The product gives facts and arithmetic, never a recommendation. |
| G-4 | Why | Must | A saver sees what happens to a deposit when its last day is forgotten, at their own bank. |
| R-16.1 | When a term ends | Must | The first screen says what the bank does with the money when the term ends and nobody tells it anything. |
| R-16.2 | When a term ends | Must | When the bank goes on by itself, the page shows how much less that earns than another length of the same bank over the same days. |
| R-16.3 | When a term ends | Must | For a saved deposit the page shows the days left and how long the choice can still be changed. |
| R-16.4 | When a term ends | Must | A bank's rule is shown only when it was read on the bank's own page. |
| R-16.5 | When a term ends | Must | The lengths of a bank are drawn as steps, as high as their rate; any step can be pressed to compare with it. |
| R-16.6 | When a term ends | Should | What the person set on the first screen is there again next time, on the same device only. |
| R-17.1 | When a term ends | Must | The page says how much the Australian Government covers when a bank fails, with the regulator's list as its source. |
| R-17.2 | When a term ends | Must | Bank names that share one licence are named together. |
| R-17.3 | When a term ends | Should | An amount above 250,000 AUD gets one sentence about the limit. |
| R-06.1 | Try a deposit out | Must | The person sets one amount and two choices, each a bank and a length, and sees the rate each bank publishes for that amount. |
| R-06.2 | Try a deposit out | Must | The interest of both choices is drawn from today to the later end date, with the amount and the date at the end of each line. |
| R-06.3 | Try a deposit out | Should | The person picks any day and sees both amounts on that day. |
| R-06.4 | Try a deposit out | Must | The large number is how far apart the two choices are on the day shown, with a sentence that says what is compared. |
| R-06.5 | Try a deposit out | Must | With a deposit of their own, the person compares from its end date, or from today with an amount taken off. |
| R-06.6 | Try a deposit out | Should | When something is taken off for leaving early, the day on which both choices are level is marked. |
| R-06.7 | Try a deposit out | Should | Any rate in the list can be put into the picture as the second choice. |
| R-06.9 | Try a deposit out | Must | Every bank stays in the choice for every amount; a bank that does not take the amount is named with the smallest or largest deposit it takes. |
| R-06.8 | Try a deposit out | Should | Amounts 2 years or more away are also shown in today's money. |
| R-12.1 | Try a deposit out | Must | The page counts how many banks change their rate by 1 percentage point or more between two lengths exactly one month apart. |
| R-12.2 | Try a deposit out | Should | One press shows the next bank, by name, with the two lengths of its widest jump. |
| R-07.1 | Compare banks | Must | The list shows one length at every bank that publishes a rate for the amount, ordered by bank name, with the chosen bank on top. |
| R-07.2 | Compare banks | Should | One rate of one bank is one line, even when several products have it. |
| R-07.3 | Compare banks | Should | The person chooses how interest is paid: at the end, every 1, 3, 6 or 12 months, or any. |
| R-07.4 | Compare banks | Must | Every line shows its difference in dollars from one fixed line: the own deposit, or the first choice. |
| R-07.5 | Compare banks | Must | An opened line shows amount limits, conditions, the date the bank updated its record, when it was read and a link to the bank's page. |
| R-07.6 | Compare banks | Must | The sentence "Published by the banks themselves, not financial advice…" is always visible above the list. |
| R-08.1 | Compare banks | Must | A bank last read more than 7 days ago is hidden and counted. |
| R-08.2 | Compare banks | Must | Records that cannot be a rate for a person are left out and counted by reason. |
| R-08.3 | Compare banks | Must | A record that contradicts itself is shown with a note that says how. |
| R-08.4 | Compare banks | Must | A bank that does not answer keeps its last records. |
| R-09.1 | Compare banks | Should | A rate that moved shows the old rate and the day the new one was first seen. |
| R-13.1 | Compare banks | Must | A bank is found by the name people use. |
| R-13.2 | Compare banks | Should | A bank that publishes nothing can be typed with its rate and compared. |
| R-13.3 | Compare banks | Must | A bank for a choice is found by typing part of its name and picking it from the banks that fit. |
| R-14.1 | Compare banks | Could | What the bank writes about money whose term has ended is quoted in its own words. |
| R-15.1 | Compare banks | Must | When no rate may be shown, the page says why. |
| R-15.2 | Compare banks | Must | The person's own deposits stay in view when no rate may be shown. |
| R-15.3 | Compare banks | Should | New rates appear while the page is open. |
| R-01.1 | My deposits | Must | The person adds a deposit: amount, bank, rate, start, and a length in months or days or an end date. |
| R-01.2 | My deposits | Must | The person changes or deletes a deposit. |
| R-01.3 | My deposits | Must | Amounts and rates can be typed the Vietnamese or the English way. |
| R-02.1 | My deposits | Must | Each deposit shows interest so far, days left and the end date. |
| R-03.1 | My deposits | Should | Interest can be paid at the end or every 1, 3, 6 or 12 months, paid out or added to the deposit. |
| R-05.1 | My deposits | Could | The person downloads a calendar entry for the end date. |
| R-04.1 | Limits and quality | Must | What the person types stays in the browser and is sent nowhere. |
| R-04.2 | Limits and quality | Must | The person saves the book to a file, reads it back and deletes everything. |
| R-04.3 | Limits and quality | Must | No account number, password, date of birth or bank login is ever asked for. |
| R-10.1 | Limits and quality | Must | All text is in Vietnamese and English, switched with one press. |
| R-10.2 | Limits and quality | Must | The page works from 320 px wide to desktop. |
| R-10.3 | Limits and quality | Must | Text and lines are readable and nothing depends on colour alone. |
| R-11.1 | Limits and quality | Must | A person's own money next to named banks shows only on the person's own computer. |
| R-11.2 | Limits and quality | Must | A visitor of the online copy sees the steps of a bank, its rule at the end of a term and the published list. |
| R-11.3 | Limits and quality | Must | For a visitor the step next to the first one is the next longer length the bank publishes, whatever it pays. |

<!-- /rows:requirements -->

</details>

<details class="fold" markdown>
<summary>User stories and acceptance criteria <span class="fold__n"><!-- n:stories -->17<!-- /n --> rows</span></summary>

<div class="tfilter" data-cols="Area"></div>

<!-- rows:stories -->

| ID | Area | Story | Acceptance criteria |
|---|---|---|---|
| US-END-01 | When a term ends | As a saver with a deposit, I want to know what my bank does if I forget the last day, so that I decide before it does. | Given 50,000 AUD at ANZ for 6 months, when I read the first screen, then it says the money goes on at 3.50% and earns 374 AUD less than 7 months at 5.00% over the same days<br>Given CommBank, then it says the money waits aside, and shows no difference in dollars<br>Given a bank whose rule was not read, then it says "not known here, so ask them"<br>Given a second bank I chose, when I change the amount, then my second bank is still there |
| US-SAF-01 | If a bank fails | As a saver with a large amount, I want to know what is covered if a bank fails, so that I know which names share one limit. | Given I open "If a bank fails", then I read the limit, the groups of names and the date of the list<br>Given 300,000 AUD, then one sentence says it is more than the limit<br>Given Bankwest is opened in the list, then it says it shares the limit with CommBank |
| US-VIS-01 | Online copy | As a visitor, I want to see how the page works without giving it anything, so that I can judge the idea. | Given the online address, when it opens, then I see the steps of one bank, its rule and the list<br>Given the online address, then there is no field for an amount or a date, and no amount worked out for me<br>Given I choose another bank, then the white step is its next longer length, even when that pays less |
| US-TRY-01 | Try a deposit out | As a saver, I want to put an amount at a bank for a length next to a second choice, so that I see in dollars what the other choice changes. | Given the page has just opened, when I do nothing, then I see one bank with two lengths, two lines and the difference<br>Given 50,000 AUD, when I choose CommBank 11 months and CommBank 12 months, then I read 1,767, 2,700 and a difference of 933<br>Given an amount the chosen bank does not take, when I type it, then I read the smallest deposit it takes, every bank can still be chosen, and there is no line for it |
| US-TRY-02 | Try a deposit out | As a saver, I want to move through the days, so that I see what each choice has earned at any moment. | Given two choices, when I drag the day to the middle, then both amounts, the date and the difference follow<br>Given I use only the keyboard, when I press the arrow keys on the day, then the day moves<br>Given my device asks for less motion, when a choice changes, then the end shows at once |
| US-TRY-03 | Try a deposit out | As a saver, I want to see which banks change their rate a lot within one month, so that I check the length before I sign. | Given the records of 2026-12-22 and 50,000 AUD, when the page opens, then it says 33 of 46 banks<br>Given a bank is shown, when I press "Show another bank like this", then the next bank by name appears with the two lengths of its jump |
| US-CMP-01 | Compare banks | As a saver, I want one length at every bank in one list, so that I do not open 60 websites. | Given 12 months, when the list opens, then the banks are in name order and nothing is marked as the best<br>Given I press "Rate", when the list changes order, then the pressed order is shown and a second press turns it round |
| US-CMP-02 | Compare banks | As a saver, I want the details behind a rate, so that I know whether it applies to me. | Given a line in the list, when I open it, then I see limits, conditions, dates and the bank's page<br>Given an opened line, when I press "Show in the picture", then it becomes the second choice |
| US-CMP-03 | Compare banks | As a saver, I want to find my bank by the name I use, and type it when it is missing, so that no bank is a dead end. | Given the field of a choice, when I type "mutual" and press the third bank, then Maitland Mutual is chosen<br>Given I type "nab", then I find National Australia Bank<br>Given a bank that publishes nothing, when I type its name and 5.2, then I can compare with 5.20%<br>Given I type a rate of 30, then I see a message and no line |
| US-DEP-01 | My deposits | As a saver with a deposit, I want to note it once in one sentence, so that I need not search the bank's letter again. | Given "50.000", "CommBank", "5,00", a start and 12 months, when I save, then a card shows it<br>Given the bank is empty, when I save, then I read "Which bank?" and nothing is saved<br>Given I press delete, then I am asked once more |
| US-DEP-02 | My deposits | As a saver with a deposit, I want to see interest so far and the days left, so that the end date does not pass unnoticed. | Given a running deposit, then I see interest up to today, days left and the end date<br>Given I press the calendar button, then I get a file with the end date and a reminder 7 days before |
| US-DEP-03 | My deposits | As a saver with a deposit, I want to see what staying and moving each give, so that I decide myself. | Given a running deposit, when I choose "take it out today" and type 100 taken off, then the second line starts 100 lower and the level day is marked<br>Given nothing is typed as taken off, then the page says nothing is taken off yet<br>Given either case, then the page does not say which to take |
| US-DEP-04 | My deposits | As a saver, I want my numbers to stay with me and to be able to move or delete them, so that nobody else holds them. | Given I use every feature, then nothing leaves the device<br>Given I save the file and delete everything, when I read the file back, then my deposits are there again<br>Given a file of another app, when I open it, then nothing changes and the page says so |
| US-TRU-01 | Trust the numbers | As a careful reader, I want to know what is missing or odd, so that I do not take the list for the whole market. | Given "What is not listed" is open, then I read how many banks did not answer and how many rates were left out, by reason<br>Given a record with two answers, then the line has a note and the opened line says what they are |
| US-TRU-02 | Trust the numbers | As a saver, I want to see when a rate moved, so that I am not surprised at the bank. | Given a rate read as 5.10% and later as 4.90%, then the line shows both and the day |
| US-TRU-03 | Trust the numbers | As a saver who has not opened the page for weeks, I want to be told what is going on, so that I do not think my deposits are lost. | Given all rates are older than 7 days, when I open the page, then I see my deposits and the date of the last read<br>Given the banks are being read again, when it is done, then the rates appear by themselves |
| US-RUN-01 | Run it | As the person who runs the page, I want the banks to be read every day by themselves, so that the online page stays current and I never have to think about it. | Given it is 6:17 in the morning in Brisbane, when the daily job runs, then every bank is read once and the online page has the rates of that day<br>Given the daily job has newer rates than my PC, when I open the app, then the app takes them<br>Given the rates are older than 30 hours and the job has none newer, when I open the app, then my PC reads the banks itself<br>Given a bank does not answer, then its last records stay and it is counted |

<!-- /rows:stories -->

</details>

## Download

The pack adds the use cases with their exceptions, the business rules with an example each, every field with its limits, and a glossary. The diagrams come as PNG pictures anyone can open.

<div class="links-row"><a class="btn btn--solid" href="../../../downloads/Deposit-Book-BA-Pack.xlsx" download>Download the analysis pack (.xlsx)</a><a class="btn btn--solid" href="../../../downloads/Deposit-Book-BA-Diagrams.zip" download>Download the diagrams (.zip)</a></div>

<div class="others"><span class="label">Other views of this project</span><a href="../qa/">Quality assurance</a></div>
