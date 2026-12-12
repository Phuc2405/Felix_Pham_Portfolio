---
title: Security · Processville
---

<p class="crumb"><a href="../">Processville</a></p>

# Security

<p class="lede">Can a stranger read the data? Since 12 Dec 2026 there is none to read.</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-checked"><b>Level 2</b><strong>How I checked</strong>Scope, entry points, threat model</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Checks, findings, threats</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

**Update, 12 Dec 2026.** The account, the database, the online scoreboard and the feedback form are gone. The page now connects to nothing but its own site, and nothing personal leaves the device, so most of the surface below no longer exists. What follows is the check of 1 Dec 2026, kept as the record of how the earlier version was tested.

I checked the live site: someone not logged in can read none of the eight tables, there are no secret keys in the code or its history, and the libraries have no known vulnerabilities.

What is left is account hygiene, such as two-factor login. The report's overall status was light yellow: the code and the database are solid; the remaining risk sits with the accounts behind them.

<div class="facts">
  <div class="fact"><div class="fact__num">1</div><div class="fact__label">place the page may connect to since 12 Dec 2026: its own site</div></div>
  <div class="fact"><div class="fact__num">8 / 8</div><div class="fact__label">tables refused to a visitor who is not signed in (1 Dec 2026)</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">secrets in the repository history or in the 40 shipped script files</div></div>
  <div class="fact"><div class="fact__num">0</div><div class="fact__label">known vulnerabilities in the libraries</div></div>
  <div class="fact"><div class="fact__num">9 · 8</div><div class="fact__label">threats modelled, entry points mapped</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I checked

<div class="cols2">
  <div><span class="label">In scope</span><p>The live site, read-only. The repository, read-only. The hosting and repository settings, read through their APIs. Anonymous reads of the database, one row per table and only counting.</p></div>
  <div><span class="label">Out of scope</span><p>Writing to the real database. Sending a real feedback form. The provider dashboards, which only the owner opens. Any flooding.</p><p>No real account was used.</p></div>
</div>

Target: OWASP ASVS level 1, and level 2 for accounts and personal data.

<div class="chain">
  <div><span class="chain__n">1</span><strong>Map the entry points</strong>Eight ways in, from the public pages to the provider dashboards.</div>
  <div><span class="chain__n">2</span><strong>Model the threats</strong>Nine, by the STRIDE categories, each with likelihood and impact.</div>
  <div><span class="chain__n">3</span><strong>Run the exposure check</strong>Secrets, database, headers, repository.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Keep the attacks</strong>The anonymous-read test stays in the project and runs again after each change.</div>
</div>

### Entry points

As mapped on 1 Dec 2026. AS-02 to AS-06 were removed with the account on 10 Dec 2026.

| ID | Entry point | Who can reach it | Protection | Tested |
|---|---|---|---|---|
| AS-01 | The public pages | Everyone | Content policy, transport security, no framing | Yes |
| AS-02 | Sign-in by email or Google | Everyone | Proof key for code exchange; a list of allowed return addresses | Partly: settings are the owner's to confirm |
| AS-03 | Tables for profile, progress and records | A signed-in user, own rows only | Row-level security | Yes: anonymous reads return nothing |
| AS-04 | Database functions: submit a record, scoreboard, delete account, admin | Depends on the function | Each checks its caller; rate limits | By an attack script run against the database |
| AS-05 | Upload of a feedback screenshot | Everyone, insert only | Random file name, size and type limits, hourly limit | Yes: cannot be listed |
| AS-06 | Third-party feedback form | Everyone | Hidden trap field, hourly limit per browser | No: it would send real mail |
| AS-07 | Repository and its automation | The owner | Private; pinned actions; declared permissions | Yes |
| AS-08 | Hosting and database dashboards | The owner | Two-factor sign-in | For the owner to tick |

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>Exposure check on the live site <span class="fold__n">1 Dec 2026</span></summary>

28 passed, 1 failed, 13 are for the owner to tick.

| Area | Check | Result |
|---|---|---|
| Secrets | Repository history and tree | <span class="st st--ok">Pass</span> |
| Secrets | Environment files never committed | <span class="st st--ok">Pass</span> |
| Secrets | The 40 script files a visitor downloads | <span class="st st--ok">Pass</span> |
| Database | Anonymous read of each of 8 tables | <span class="st st--ok">Pass: refused or 0 rows</span> |
| Database | Storage cannot be listed by a stranger | <span class="st st--ok">Pass</span> |
| Database | User A cannot read or change user B, with two test accounts | <span class="st st--wait">Still to run on the live site</span> |
| Headers | Content policy with no inline or evaluated scripts | <span class="st st--ok">Pass</span> |
| Headers | Cannot be framed by another site | <span class="st st--ok">Pass</span> |
| Headers | Transport security, two years, with subdomains | <span class="st st--ok">Pass</span> |
| Headers | No content-type sniffing; referrer and permissions policies | <span class="st st--ok">Pass</span> |
| Code | No redirect parameters; no unsafe HTML insertion | <span class="st st--ok">Pass</span> |
| Repository | Private | <span class="st st--ok">Pass</span> |
| Repository | Release branch protected against overwrite | <span class="st st--no">Fail: not available on the free plan for a private repository</span> |
| Accounts | Two-factor sign-in on every account behind the site | <span class="st st--wait">For the owner to tick</span> |

</details>

<details class="fold" markdown>
<summary>Findings <span class="fold__n">6 rows</span></summary>

| ID | Area | Finding | Severity | Outcome |
|---|---|---|---|---|
| SEC-01 | Accounts | The release branch cannot be locked on the current plan | Medium | Accepted by the owner: the repository is private, and the control relied on is two-factor sign-in on the account |
| SEC-02 | Sign-in | Sign-in settings were looser than they should be | Medium | Fixed the same day, as far as the free plan allows |
| SEC-03 | Secrets | An earlier review asked for four local values to be rotated | Info | Closed: I checked the names, not the values. All four are public by design or issued by the host; none is a secret |
| SEC-04 | Rate limits | Not yet confirmed on the live site that limits count each visitor separately | Low | Closed after checking |
| SEC-05 | Supply chain | No static code scan in the automated checks | Low | Open: add a free scanner that blocks on a new high finding |
| SEC-06 | Headers | The content policy for styles is looser than the one for scripts | Info | Accepted: low risk, revisit later |

</details>

<details class="fold" markdown>
<summary>Threat model <span class="fold__n">9 rows</span></summary>

| ID | Where | Category | Threat | Likelihood | Impact | Risk | Status |
|---|---|---|---|---|---|---|---|
| TM-01 | Repository and hosting accounts | Elevation of privilege | Take over an account and push code to the live site | Low | High | Medium | Accepted |
| TM-02 | User sign-in | Spoofing | Use a leaked password to enter someone's account | Medium | Medium | Medium | Mitigated |
| TM-03 | Progress and records | Information disclosure | Read another person's progress | Low | Medium | Low | Mitigated |
| TM-04 | Scoreboard | Tampering | Submit a fake score with a bot or an edited request | Medium | Low | Low | Mitigated: scores go through one function that checks them against real time |
| TM-05 | Scoreboard and feedback | Denial of service | Call repeatedly to burn the free quota | Medium | Medium | Medium | Mitigated: rate limits and a storage ceiling |
| TM-06 | The page | Tampering | Run a foreign script and steal the session | Low | High | Low | Mitigated: strict script policy, no unsafe insertion |
| TM-07 | The page | Spoofing | Embed the page in a frame to trick a click | Low | Low | Low | Mitigated |
| TM-08 | Secrets | Information disclosure | A secret leaks through history, the shipped code or a screenshot | Low | High | Medium | Mitigated |
| TM-09 | Admin | Repudiation | An admin action leaves no trace | Low | Low | Low | Accepted: the provider's sign-in log only |

</details>

<details class="fold" markdown>
<summary>What was already done well <span class="fold__n">kept as is</span></summary>

- Row-level security on every table, owner only. A score is written only through one function, which checks it is plausible against real time and lets an admin replay the game.
- The admin role sits in a token signed by the server, and every admin function checks its caller.
- No source maps on the live site.
- The upload bucket is insert-only: random names, a size limit, and files removed after 30 days.
- Automation steps are pinned to exact versions, declare their permissions and audit the libraries. Automatic dependency updates are on.

</details>

<details class="fold" markdown>
<summary>Recommended next <span class="fold__n">3 items</span></summary>

- Run the database attack script inside the automated checks, so every database change reruns the attacks.
- Add reporting to the content policy, to learn when a script is blocked.
- Write down the order in which keys would be rotated, and rehearse it once.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">Engineering</a><a href="../testing/">Testing</a><a href="../seo/">SEO</a></div>
