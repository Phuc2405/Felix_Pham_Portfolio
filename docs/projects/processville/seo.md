---
title: SEO · Processville
tags:
  - Processville
---

<p class="crumb"><a href="../">Processville</a></p>

# SEO

<p class="lede">Can someone searching for how a bank works find it?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The topic pages, yes. The best content, not yet. Sixteen static landing pages, eight in Vietnamese and eight in English, are complete and correctly linked to each other. But the 18 chapters and the knowledge library live inside the app, appear only after JavaScript runs and have no address of their own, so a search engine sees almost none of them.

Nothing needed an urgent fix. My recommendation was to measure first, then give each chapter a page.

<div class="facts">
  <div class="fact"><div class="fact__num">18</div><div class="fact__label">pages audited on the live site, 28 Nov 2026</div></div>
  <div class="fact"><div class="fact__num">16 / 16</div><div class="fact__label">sitemap addresses answering correctly</div></div>
  <div class="fact"><div class="fact__num">1 · 6 · 3</div><div class="fact__label">findings: high, low, for information</div></div>
  <div class="fact"><div class="fact__num">23</div><div class="fact__label">keywords grouped by intent, with no invented volumes</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How I checked

A script reads the site the way a crawler does: the raw page before any script runs, with a capped number of polite requests. It is a technical self-check; there is no search data yet, and the report says so on its first line.

<div class="chain">
  <div><span class="chain__n">1</span><strong>Crawl and index</strong>Robots file, sitemap, redirects, what an unknown address returns.</div>
  <div><span class="chain__n">2</span><strong>Rendering</strong>How much text exists before JavaScript runs.</div>
  <div><span class="chain__n">3</span><strong>On-page</strong>Title, description, one main heading, canonical address, language pairs.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Sharing</strong>What a search result and a link preview would show.</div>
</div>

### The words I use

| Term | Meaning |
|---|---|
| Canonical address | The one address a page wants to be known by, so copies do not compete |
| Language pair | Each page names its twin in the other language, so each searcher gets their own |
| Cluster | Keywords with one intent, served by one target page |
| Seed keyword | A keyword I expect people to use, with no measured volume yet |

<div class="aside" markdown>
**A rule I keep.** No search volume appears anywhere in the workbook, because none was measured. A keyword is marked as a seed and the note says where a real number would come from.
</div>

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>One landing page per topic <span class="fold__n">8 topics, 2 languages</span></summary>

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

</details>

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
<summary>Findings <span class="fold__n">10 findings</span></summary>

| Severity | Finding | Fix |
|---|---|---|
| High | The app page has almost no text before JavaScript runs, and no address per chapter or desk | Add a static page per chapter, as already done per topic |
| Low | Titles longer than a results page shows, on 17 pages | Main words in the first 50 to 60 characters; the name last |
| Low | Descriptions longer than a snippet shows, on 9 pages | Put the point in the first sentence |
| Low | The privacy page: few internal links, two main headings, no structured data, no preview tags | Fix with the page; it was rewritten on 10 Dec 2026, so check it again |
| Info | Two indexable pages are not in the sitemap | Add them, or mark them not to be indexed |
| Info | The robots file blocks AI crawlers, including some that answer searches | The owner decides: keep, or allow the search kind only |
| Info | A keywords tag that search engines ignore | Harmless; it shows competitors the keyword list |

The four privacy-page items count as four of the six low findings.

</details>

<details class="fold" markdown>
<summary>Keyword map <span class="fold__n">23 keywords, 10 clusters</span></summary>

| Cluster | Target | State |
|---|---|---|
| Core: simulator | Home page and its English twin | Targeted |
| Academy, role-play, ledger, statements, payments, game, how banks work | Their landing pages | Targeted |
| Glossary: 3-D Secure, AML, eKYC, reconciliation | A new page per chapter | Idea |
| New bank staff | A new page, or the role-play page | Idea |

Every keyword has a language, an intent, a cluster, one target page and a status. One page per cluster avoids two pages competing for the same search.

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../engineering/">Engineering</a><a href="../testing/">Testing</a><a href="../security/">Security</a></div>
