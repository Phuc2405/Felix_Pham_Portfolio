---
title: Security · Processville
tags:
  - Processville
  - Security
short: "I reviewed the live site and the code twice. The page may now connect to its own site only, and 1 low risk is left outside the app."
---

<p class="crumb"><a href="../">Processville</a></p>

# Security

<p class="lede">What can a stranger reach, now that no data is held?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

I reviewed the live site and the code twice: once with accounts (1 Dec 2026), and again after the account, database and feedback form were removed (12 Dec 2026). The page may now connect to its own site only, so most of the earlier attack surface no longer exists.

The one risk left sits outside the app: the old database project holds the old users' data. On 13 Dec 2026 the owner turned sign-up off and paused it, so it is now low; deleting it is on the owner's list.

<div class="facts">
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">place the page may connect to: its own site</div></div>
  <div class="fact"><div class="fact__num">13</div><div class="fact__label">entry points mapped, from the public pages to the dashboards</div></div>
  <div class="fact"><div class="fact__num">15</div><div class="fact__label">threats modelled by the STRIDE categories</div></div>
  <div class="fact"><div class="fact__num">2</div><div class="fact__label">reviews: with accounts, and after they were removed</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I checked

<div class="chain">
  <div><span class="chain__n">1</span><strong>Scope</strong>The live site and the repository, read only. No writes to the old database, no flooding.</div>
  <div><span class="chain__n">2</span><strong>Entry points</strong>Every way in, from the public pages to the owner's dashboards.</div>
  <div><span class="chain__n">3</span><strong>Threats</strong>By the STRIDE categories, each with likelihood and impact.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Exposure check</strong>Secrets, headers, shipped code, repository, rerun after each release.</div>
</div>

Target: OWASP ASVS 5.0 level 1, since the app no longer holds personal data.

<details class="fold" id="the-words-i-use" markdown>
<summary>The words I use <span class="fold__n">4 terms</span></summary>

| Term | Meaning |
|---|---|
| Trust boundary | A line data crosses between parties who trust each other differently, such as the user's device and the host |
| Entry point | Anything a stranger can send input to: a page, a URL parameter, stored data, a script |
| Finding | Something wrong or missing, with a severity, a fix and an owner |
| Accepted risk | A finding the owner decided to live with, with the reason written down |

</details>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Trust boundaries

Where the data is, and what crosses each line. Click the diagram to open it over the page, then zoom and drag.

[![Trust boundaries: the user's device holds the data; Vercel holds no user data; the old database and the owner's mailbox are outside the app](../../images/processville-trust-boundary.svg){ .flow loading=lazy }](../../images/processville-trust-boundary.svg "Open full size")

<details class="fold" markdown>
<summary>Threat model <span class="fold__n">15 threats</span></summary>

| ID | Threat | Risk · status |
|---|---|---|
| TM-01 | Take over the repository or hosting account and push code to the live site | Medium · accepted |
| TM-02 to 05 | Sign-in, other people's progress, fake scores, burning the free quota | Removed with the account |
| TM-06 | A foreign script runs in the page | Low · mitigated: strict script policy |
| TM-07 | The page is framed to trick a click | Low · mitigated |
| TM-08 | A secret leaks through history, shipped code or a screenshot | Low · mitigated: the app holds no key |
| TM-09 | An admin action leaves no trace | Removed: no admin |
| TM-10 | Old user data sits on the old database; strangers sign up with the old key | Low · sign-up off, project paused (SEC-07) |
| TM-11 | A learner edits their own records in the browser | Low · accepted: affects only them |
| TM-12 | Someone injects a recipient into the feedback email | Low · mitigated: fixed recipient and subject |
| TM-13 | Page views carry identifying data out | Low · accepted: path only |
| TM-14 | Floods use up the hosting bandwidth | Low · mitigated: the host's firewall challenges |
| TM-15 | A library is poisoned | Low · mitigated: lockfile, audit, connections limited to the site |

</details>

<details class="fold" markdown>
<summary>Entry points <span class="fold__n">13 entry points</span></summary>

| ID | Entry point | Protection |
|---|---|---|
| AS-01 | The public pages and the app | Content policy, transport security, no framing, host firewall |
| AS-02 to 06 | Sign-in, tables, database functions, upload, form service | Removed 10 Dec 2026; none left in the 56 shipped files |
| AS-07 | Repository and its automation | Private; pinned actions; declared permissions |
| AS-08 | Hosting dashboard | Two-factor sign-in, for the owner to tick |
| AS-09 | URL parameters | An allow list; test switches limited to the developer's machine |
| AS-10 | Data in the browser | Read with type checks; old keys removed on start |
| AS-11 | Feedback by email | Fixed recipient and subject; nothing sent by the app |
| AS-12 | Page-view counting | Same domain; query and anchor removed; no cookies |
| AS-13 | The offline service worker | Never cached itself; pages fetched fresh first |

</details>

<details class="fold" markdown>
<summary>What the exposure check covers <span class="fold__n">5 areas</span></summary>

| Area | What it looks for |
|---|---|
| Secrets | Keys in the repository history, environment files and every shipped script |
| Headers | Content policy, no framing, transport security, no content sniffing, referrer and permissions policies |
| Code | Redirect parameters and unsafe HTML insertion |
| Repository | Private, branch rules, collaborators, deploy keys, automation secrets |
| Accounts | Two-factor sign-in, recovery codes and a key register, ticked by the owner |

It runs read only against the live site and is rerun after each release.

</details>

<details class="fold" markdown>
<summary>Open items, and whose they are <span class="fold__n">3 items</span></summary>

1. **The old database project, form service and sign-in client.** Sign-up is off and the project is paused (13 Dec 2026); delete all three. The owner's job.
2. **A static code scan in the automated checks.** A free scanner that blocks on a new high finding. System development.
3. **Leftover URL rules** from the old sign-in, and a test switch that should work on the developer's machine only. System development.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">System development</a><a href="../testing/">Quality assurance</a><a href="../seo/">SEO</a></div>
