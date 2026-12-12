---
title: Security · Processville
tags:
  - Processville
---

<p class="crumb"><a href="../">Processville</a></p>

# Security

<p class="lede">What can a stranger reach, now that no data is held?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

I checked the live site twice. On 1 Dec 2026 it still had accounts: a visitor who was not signed in could read none of the eight tables, and there were no secrets in the code. On 12 Dec 2026 the account, database and feedback form were gone, and the page may now connect to its own site only.

The app itself is in good shape. The one medium risk left sits outside it: the old database project still runs, holds the old users' data and still accepts sign-ups. Deleting it is the owner's job, and it is first on the owner's list.

<div class="facts">
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">place the page may connect to: its own site</div></div>
  <div class="fact"><div class="fact__num">19 · 0</div><div class="fact__label">checks passed and failed on the live site, 12 Dec 2026</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">secrets in the repository history or the 56 shipped script files</div></div>
  <div class="fact"><div class="fact__num">9 · 15</div><div class="fact__label">findings logged, threats modelled</div></div>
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

### The words I use

| Term | Meaning |
|---|---|
| Trust boundary | A line data crosses between parties who trust each other differently, such as the user's device and the host |
| Entry point | Anything a stranger can send input to: a page, a URL parameter, stored data, a script |
| Finding | Something wrong or missing, with a severity, a fix and an owner |
| Accepted risk | A finding the owner decided to live with, with the reason written down |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

### Trust boundaries

Where the data is, and what crosses each line. Click the diagram to open it over the page, then zoom and drag.

[![Trust boundaries: the user's device holds the data; Vercel holds no user data; the old database and the owner's mailbox are outside the app](../../images/processville-trust-boundary.svg){ .flow loading=lazy }](../../images/processville-trust-boundary.svg "Open full size")

<details class="fold" markdown>
<summary>Findings <span class="fold__n">9 rows</span></summary>

| ID | Finding | Severity | Outcome |
|---|---|---|---|
| SEC-01 | The release branch cannot be locked on the free plan for a private repository | Medium | Accepted: private repository and two-factor sign-in |
| SEC-02 | Sign-in settings were looser than they should be | Medium | Closed: tightened, then sign-in removed |
| SEC-03 | Four local values flagged for rotation | Info | Closed: none is a secret |
| SEC-04 | Rate limits not confirmed per visitor | Low | Closed after checking |
| SEC-05 | No static code scan in the automated checks | Low | Open: add a free scanner |
| SEC-06 | The style policy is looser than the script policy | Info | Accepted: low risk |
| SEC-07 | The old database project still runs, keeps old user data and accepts sign-ups | Medium | Open: the owner deletes it, or turns sign-up off first |
| SEC-08 | Page-view counting is the only flow that leaves the device | Info | Accepted: path only, no cookies, stated on the privacy page |
| SEC-09 | Leftover URL rules from the old sign-in, and a test switch that also works on the live site | Info | Open: engineering removes them |

</details>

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
| TM-10 | Old user data sits on the old database; strangers sign up with the old key | Medium · open (SEC-07) |
| TM-11 | A player edits their own records in the browser | Low · accepted: affects only them |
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
<summary>Exposure check on the live site <span class="fold__n">12 Dec 2026</span></summary>

19 passed, 0 failed, 11 are for the owner to tick, 1 does not apply.

| Area | Check | Result |
|---|---|---|
| Secrets | Repository history, environment files, shipped scripts | <span class="st st--ok">Pass</span> |
| Headers | Content policy, no framing, transport security, no sniffing, referrer and permissions policies | <span class="st st--ok">Pass</span> |
| Code | No redirect parameters | <span class="st st--ok">Pass</span> |
| Repository | Private | <span class="st st--ok">Pass</span> |
| Repository | Release branch locked | N/A on the free plan (SEC-01) |
| Accounts | Two-factor sign-in, recovery codes, key register, collaborators, domain | <span class="st st--wait">For the owner to tick</span> |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">Engineering</a><a href="../testing/">Testing</a><a href="../seo/">SEO</a></div>
