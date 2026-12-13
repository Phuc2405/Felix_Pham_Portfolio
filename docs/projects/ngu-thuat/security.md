---
title: Security and privacy · Ngũ Thuật
---

<p class="crumb"><a href="../">Ngũ Thuật</a></p>

# Security and privacy

<p class="lede">The app stores birth dates. What does that require before strangers sign up?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-checked"><b>Level 2</b><strong>How I checked</strong>Scope, two surfaces, two questions</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Every check, finding and legal item</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

On the security side, a stranger who is not logged in cannot read any saved data (8 of 8 attempts refused by the live site), and the site sends strict content and transport security headers.

On the legal side, a memo against Vietnam's 2025 personal data law listed what was missing. The live site now has a privacy notice, terms of use, an unticked consent box at sign-up, an age limit, a button that deletes the account and all its data, and fonts served from the site itself so visitors' addresses are not sent to a third party.

Then I went one step further and decided the app should hold no personal data at all.

<div class="facts">
  <div class="fact"><div class="fact__num">13 · 0</div><div class="fact__label">exposure checks passed and failed on the live site</div></div>
  <div class="fact"><div class="fact__num">8 / 8</div><div class="fact__label">anonymous reads of saved data refused</div></div>
  <div class="fact"><div class="fact__num">21 / 21</div><div class="fact__label">attack tests passed against the desktop build</div></div>
  <div class="fact"><div class="fact__num">10</div><div class="fact__label">legal items scored, each with its cheapest fix</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I checked

Nothing was tested before the scope was written down and agreed: what is in, what is out, read-only requests only, and no reading of notes or keys.

<div class="cols2">
  <div><span class="label">Surface 1: the private study build</span><p>A server on my own machine, never published. The questions: can another device on the network reach it, can a web page open in my browser call it behind my back, can it be made to read a file outside its folder.</p><p>Target: ASVS level 1, plus the OWASP list for apps that call a language model.</p></div>
  <div><span class="label">Surface 2: the public web app</span><p>Static files plus a hosted database. No assistant and no AI service behind it. The questions: are there secrets in the code or its history, can a stranger read a table, are the browser security headers right, are the accounts behind it protected.</p></div>
</div>

Two different questions get two different methods.

<div class="chain">
  <div><span class="chain__n">Can it be broken?</span><strong>Exposure check and attack tests</strong>A script goes through a fixed list, and small test files try the attack for real. They are kept and run again after every change.</div>
  <div><span class="chain__n">Is it allowed?</span><strong>Legal memo</strong>Issue, the law, a conclusion, a score of likelihood times impact, and the cheapest fix.</div>
  <div class="chain--end"><span class="chain__n">Then</span><strong>Requirements</strong>Each legal gap became a requirement with a test, so it is built and verified like any other feature.</div>
</div>

<div class="aside" markdown>
**What the memo is.** A structured reading of the law by me, for my own project. It is not advice from a licensed lawyer, and the memo says so in its first line. The item on superstition services is marked for a lawyer before any money is taken.
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Exposure check on the live site <span class="fold__n">7 Dec 2026</span></summary>

13 passed, 0 failed, 10 are for me to tick by hand because only the account owner can see them.

| Area | Check | Result |
|---|---|---|
| Secrets | No secret in the repository or its history | <span class="st st--ok">Pass</span> |
| Secrets | Environment files never committed | <span class="st st--ok">Pass</span> |
| Secrets | The 24 script files a visitor downloads hold no secret key | <span class="st st--ok">Pass</span> |
| Database | Anonymous read of saved charts | <span class="st st--ok">Pass: refused, 0 rows</span> |
| Database | Anonymous read of saved readings | <span class="st st--ok">Pass: refused, 0 rows</span> |
| Database | Anonymous read of the private schema | <span class="st st--ok">Pass: not found</span> |
| Database | File storage cannot be listed by a stranger | <span class="st st--ok">Pass</span> |
| Headers | Content security policy without inline scripts | <span class="st st--ok">Pass</span> |
| Headers | Cannot be embedded in another site's frame | <span class="st st--ok">Pass</span> |
| Headers | Transport security, two years, with subdomains | <span class="st st--ok">Pass</span> |
| Headers | No content-type sniffing | <span class="st st--ok">Pass</span> |
| Headers | No referrer sent | <span class="st st--ok">Pass</span> |
| Headers | Camera, microphone, location and payment switched off | <span class="st st--ok">Pass</span> |
| Accounts | Two test accounts: A cannot read or change B | <span class="st st--wait">For me to do</span> |
| Accounts | Two-factor sign-in on every account behind the site | <span class="st st--wait">For me to tick</span> |
| Accounts | Recovery codes stored offline; key rotation order written down | <span class="st st--wait">For me to tick</span> |

Configuration files that should never be served, such as the environment file and the database schema, all return "not found".

</details>

<details class="fold" markdown>
<summary>Attack tests kept in the project <span class="fold__n">3 suites</span></summary>

| Suite | What it tries | Result |
|---|---|---|
| Anonymous read, live site | Read saved charts, readings and the private tables without signing in; list the storage buckets | 8 of 8 refused |
| Delete account, live site | Call the delete function as a stranger, and with a forged token | 2 of 2 refused with "permission denied" |
| Desktop build | Reach the server from another host name, call it from a foreign web page, read a file outside the app folder, read the bot token through the API | 21 of 21 blocked |

Every request in these suites either only reads, or is rejected before it reaches the code that would write.

</details>

<details class="fold" markdown>
<summary>Findings on the private study build <span class="fold__n">4 rows</span></summary>

| ID | Finding | Severity | Decision |
|---|---|---|---|
| SEC-01 | The assistant inside the study build may fetch any web page. A document carrying hidden instructions could try to make it send notes out | Medium | Limit it to a list of allowed sites |
| SEC-04 | The study folder has no version control and no backup was found | Low | Mine to fix |
| SEC-02 | A bot token sits in plain text in a local settings file | Low | Keep that folder out of any shared backup |
| SEC-03 | No sign-in; another program on the same machine can call the server | Info | Accepted: single user, single machine |

What the review found already done well: the server checks the host, the origin and the fetch site on every request; a content policy runs only the app's own scripts and blocks outside images, which closes a common way to leak data; instructions and data are kept in separate tags; the assistant has no shell and cannot edit the app's own code.

</details>

<details class="fold" markdown>
<summary>Legal items for the web app <span class="fold__n">10 rows</span></summary>

Score is likelihood times impact, each 1 to 3. Main law: Vietnam's Personal Data Protection Law 91/2025 and its decree 356/2025.

| ID | Issue | Finding | Score | Cheapest fix | Now |
|---|---|---|---|---|---|
| L-01 | Notice and consent at sign-up and when saving a chart | Missing | 4 | Privacy page and an unticked consent box | <span class="st st--ok">Live</span> |
| L-02 | Data kept on a server abroad is a cross-border transfer | No filing | 4 | Say so in the notice; file the impact assessment, or stop keeping the data | <span class="st st--ok">Notice live; data removal in preview</span> |
| L-03 | Right to erase and to withdraw consent | Missing | 4 | A button that deletes the account and all its data | <span class="st st--ok">Live</span> |
| L-04 | Is a birth date sensitive data? | Unclear | 2 | Treat as basic data, record the reasoning, remind users not to type sensitive details in free text | <span class="st st--ok">Reminder live</span> |
| L-05 | Children under 16 | No age limit | 2 | "For people aged 16 and over" on the form and in the terms | <span class="st st--ok">Live</span> |
| L-06 | Rules against superstition services | Low risk for a free reference tool that says "for reference only"; higher if it leads to paid readings | 3 to 6 | Keep the contact box empty; ask a lawyer before filling it | <span class="st st--wait">Box left empty</span> |
| L-07 | Copyright of quotes in the lessons | Unclear | 2 | Short quotes, with source, not sold; quote modern translations least | <span class="st st--ok">Followed</span> |
| L-08 | Terms of use | Missing | 1 | A short page: who runs it, for reference, age limit, contact | <span class="st st--ok">Live</span> |
| L-09 | Hosting plan is for non-commercial use | Fine while free | 2 | Move plan before taking any payment | <span class="st st--wait">Noted for later</span> |
| L-10 | A font provider receives each visitor's address | Small | 1 | Serve the fonts from the site | <span class="st st--ok">Live</span> |

</details>

<details class="fold" markdown>
<summary>The decision to hold no personal data <span class="fold__n">11 Dec 2026</span></summary>

**The problem that stayed.** Item L-02. Moving the database to a nearer country would not remove the duty: any server outside Vietnam is a transfer abroad and needs an impact assessment filed with the authority.

**Options.**

1. File the assessment and keep accounts.
2. Keep accounts and move the data to a host inside Vietnam.
3. Keep nothing: the notebook lives in the visitor's browser.

**Chosen: 3.** A study tool does not need accounts badly enough to justify 1 or 2. The cost is that a notebook no longer follows the user between devices, so export and import as a file were added, along with printing a chart.

**What goes away with it.** Sign-up, sign-in, the consent box, account deletion, and the server-side limit on how many charts can be drawn. The content policy now lets the page talk only to itself.

**Tested in preview.** Save, export, import, delete, print; the lessons open with no session; no request leaves the page. Waiting for my sign-off to go live, after which the old database is deleted.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../ux/">UX design</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance (QA)</a></div>
