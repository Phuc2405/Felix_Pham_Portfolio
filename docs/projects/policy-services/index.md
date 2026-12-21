---
title: Policy services
hide:
  - toc
tags:
  - Insurance
  - Business analysis
---

<p class="crumb"><a href="../insurance/">Insurance, end to end</a></p>

# Policy services

<div class="pmeta"><span><b>Domain</b> Insurance</span><span><b>Also called</b> POS, policy owner services</span></div>

<p class="lede">A policy can last for decades, and people move house, change jobs and need money. How does the insurer change a policy without making a simple request wait behind a difficult one?</p>

<div class="summary3">
  <div><span class="label">The problem</span>A new phone number and a request to cash in a policy come through the same door. One is safe to do at once, the other is not.</div>
  <div><span class="label">The idea</span>Sort by what can go wrong. Simple changes go straight through, money out gets a second person, and a new risk goes back to a doctor.</div>
  <div><span class="label">Where it sits</span>After <a href="../underwriting/">underwriting</a>, before <a href="../claims/">claims</a>, and it can send a policy back to the first.</div>
</div>

<div class="aside" markdown>
Based on what I learned working on past projects.

*Note: the insurer here is made up. The flows are drawn from general knowledge and the public sources listed below.*
</div>

## The flow

In BPMN 2.0: a band is one role, a diamond is a decision, each end circle is one way the request ends. Click the diagram to open it over the page, then zoom and drag.

<div class="wide" markdown>

[![A change to a policy in BPMN: the system checks the owner, simple changes go straight through, money out is checked by a second person and paid by finance, a new risk goes to a doctor](../../images/insurance-policy-services.svg){ .flow loading=lazy }](../../images/insurance-policy-services.svg "Open full size")

</div>

## The requests

| Kind | Examples | Why it goes that way |
|---|---|---|
| Simple change | Address, phone, how often or how to pay | Nothing about the risk or the money changes |
| Money out | Borrow against the policy, cash it in | Money that leaves by mistake is hard to get back |
| New risk | More cover, bring back a policy that stopped | Health may have changed since the first check |
| Simple, with a signature | Change who receives the money | Straight through once the insured person agrees in writing |

## What to know

<details class="fold" markdown>
<summary>Who does what <span class="fold__n">4 roles</span></summary>

| Role | What they do | What they may decide |
|---|---|---|
| System | Checks the owner, sorts, shares out, alerts, counts the time | Simple changes, by rule |
| Policy admin | Fixes unclear requests, works out amounts, checks a colleague's amount | Agree or not with the amount |
| Doctor | Checks the risk again, as in underwriting | Approve or decline the change |
| Finance | Pays the customer | None: the amount is already checked |

</details>

<details class="fold" markdown>
<summary>What the law in Vietnam says <span class="fold__n">4 points</span></summary>

From the Law on Insurance Business 2022:

- **Change of mind:** for a contract longer than 1 year, the customer may refuse it within 21 days of receiving it (Article 35).
- **Late premium:** when a life premium paid in instalments cannot be paid, there are 60 more days to pay (Article 37).
- **Bring it back:** a life policy that was ended can be brought back within 2 years, if both sides agree and the missing premium is paid (Article 37).
- **Who receives the money:** the owner can change it, with the insured person's written agreement and a written notice to the insurer (Article 41).

</details>

<details class="fold" markdown>
<summary>Words used here <span class="fold__n">4 words</span></summary>

| Word | Meaning |
|---|---|
| Policy owner | The person who bought the policy and may change it |
| Surrender | Cash in the policy and end it |
| Policy loan | Borrow against the value the policy has built up |
| Reinstatement | Bring back a policy that stopped |

</details>

<details class="fold" markdown>
<summary>Public sources <span class="fold__n">3 sources</span></summary>

- Changes, surrender and loans: [Symetra, individual life questions](https://www.symetra.com/customer-service/faq-individual-life-insurance)
- Bringing back a policy needs an application and approval: [MetLife, universal life questions](https://www.metlife.com/support-and-manage/current-customers/individual-life-insurance/products/ul-faqs/)
- Time limits and written agreement: [Law on Insurance Business, consolidated text of 2026](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/3/31-vbhn-vpqh.pdf) (Vietnamese)

The sorting into kinds, the second person and the order of the steps are my own outline.

</details>

<div class="links-row"><a class="btn" href="../underwriting/">Back: Underwriting</a><a class="btn btn--solid" href="../claims/">Next: Claims</a></div>
