---
title: SEO · Processville
---

<p class="crumb"><a href="../">Processville</a></p>

# SEO

<p class="lede">Can someone searching for how a bank works find it?</p>

<div class="levels">
  <a href="#in-short"><b>Level 1</b><strong>In short</strong>The answer in a minute</a>
  <a href="#how-i-checked"><b>Level 2</b><strong>How I checked</strong>What a crawler sees, topic by topic</a>
  <a href="#the-detail"><b>Level 3</b><strong>The detail</strong>Checks, findings, keywords</a>
</div>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The topic pages, yes. The best content, not yet. Sixteen static landing pages, eight in Vietnamese and eight in English, are complete and correctly linked to each other. But the 18 chapters and the knowledge library live inside the app, appear only after JavaScript runs and have no address of their own, so a search engine sees almost none of them.

Nothing needed an urgent fix. My recommendation was to measure first, then give each chapter a page.

<div class="facts">
  <div class="fact"><div class="fact__num">18</div><div class="fact__label">pages audited on the live site</div></div>
  <div class="fact"><div class="fact__num">16 / 16</div><div class="fact__label">sitemap addresses answering correctly</div></div>
  <div class="fact"><div class="fact__num">1 · 6 · 3</div><div class="fact__label">findings: high, low, for information</div></div>
  <div class="fact"><div class="fact__num">23</div><div class="fact__label">keywords grouped by intent, with no invented volumes</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I checked

A script reads the site the way a crawler does: the raw page before any script runs, with a capped number of polite requests. It is a technical self-check. There is no search data yet and no real users, and the report says so on its first line.

<div class="chain">
  <div><span class="chain__n">1</span><strong>Crawl and index</strong>Robots file, sitemap, redirects, what an unknown address returns.</div>
  <div><span class="chain__n">2</span><strong>Rendering</strong>How much text exists before JavaScript runs.</div>
  <div><span class="chain__n">3</span><strong>On-page</strong>Title, description, one main heading, canonical address, language pairs.</div>
  <div><span class="chain__n">4</span><strong>Structured data and sharing</strong>What a search result and a link preview would show.</div>
  <div class="chain--end"><span class="chain__n">5</span><strong>Five fixes first</strong>A Word report that leads with the five things worth doing.</div>
</div>

### One landing page per topic, in two languages

| Topic | What a searcher wants |
|---|---|
| Bank simulator | To see a bank's operations run |
| Banking academy | To learn banking operations online, chapter by chapter |
| Staff role-play | To practise handling transactions as a bank employee |
| Core banking ledger | To see the debit and credit lines of each transaction |
| Financial statements | To learn to read a bank's statements |
| Payment flows | To follow how a payment travels |
| Bank management game | To play at running a bank |
| How banks work | A plain explanation of bank operations |

Each page names its twin in the other language, so a Vietnamese searcher gets the Vietnamese page and an English searcher the English one.

<div class="aside" markdown>
**A rule I keep.** No search volume appears anywhere in the workbook, because none was measured. A keyword is marked as a seed and the note says where a real number would come from.
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>What was already right <span class="fold__n">7 checks</span></summary>

| Check | Result |
|---|---|
| Robots file present and pointing at the sitemap | <span class="st st--ok">Pass</span> |
| Every address in the sitemap answers | <span class="st st--ok">Pass: 16 of 16</span> |
| The insecure address redirects permanently to the secure one | <span class="st st--ok">Pass</span> |
| An unknown address returns a real "not found" | <span class="st st--ok">Pass</span> |
| Title, description and canonical address on every landing page | <span class="st st--ok">Pass</span> |
| Language pairs point at each other in both directions | <span class="st st--ok">Pass</span> |
| Structured data and link-preview tags on the landing pages | <span class="st st--ok">Pass</span> |

</details>

<details class="fold" markdown>
<summary>Findings <span class="fold__n">10 rows</span></summary>

| Severity | Area | Finding | Pages | Fix |
|---|---|---|---|---|
| High | Rendering | The app page has almost no text before JavaScript runs, and no address per chapter or desk | 1 | No change to the app's architecture: add a static page per chapter, as already done per topic |
| Low | On-page | Titles longer than a results page shows | 17 | Main words in the first 50 to 60 characters; the name last |
| Low | On-page | Descriptions longer than a snippet shows | 9 | Put the point in the first sentence |
| Low | Links | The privacy page has fewer than three internal links | 1 | Link to related pages with descriptive text |
| Low | On-page | Two main headings on the privacy page | 1 | Keep one |
| Low | Structured data | No structured data on the privacy page | 1 | Add only a type that truly fits |
| Low | Sharing | Link-preview tags missing on the privacy page | 1 | Add title, description, image and address |
| Info | Crawl and index | Two indexable pages are not in the sitemap | 2 | Add them, or mark them not to be indexed |
| Info | AI search | The robots file blocks AI crawlers, including some that answer searches | 1 | Owner's decision: keep, or allow the search kind and keep the training kind blocked |
| Info | On-page | A keywords tag that search engines ignore | 1 | Harmless; it shows competitors the keyword list |

Two more items came from reading the result and not from the script: there is no measuring beyond the search console, so nobody knows how many visitors search brings; and the content plan should grow by chapter.

</details>

<details class="fold" markdown>
<summary>Keyword map <span class="fold__n">23 keywords, 10 clusters</span></summary>

| Cluster | Target | State |
|---|---|---|
| Core: simulator | Home page and its English twin | Targeted |
| Academy | Banking academy pages | Targeted |
| Role-play | Staff role-play pages | Targeted, one more as an idea |
| Ledger | Core banking ledger pages | Targeted |
| Financial statements | Financial statements pages | Targeted |
| Payments | Payment flow pages | Targeted |
| Game | Bank management game pages | Targeted |
| How banks work | Operations pages | Targeted |
| Glossary: 3-D Secure, AML, eKYC, reconciliation | A new page per chapter | Idea |
| New bank staff | A new page, or the role-play page | Idea |

Every keyword has a language, an intent (informational or transactional), a cluster, one target page and a status. One page per cluster avoids two pages competing for the same search.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">Engineering</a><a href="../testing/">Testing</a><a href="../security/">Security</a></div>
