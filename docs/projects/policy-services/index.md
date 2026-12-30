---
title: Policy services
hide:
  - toc
tags:
  - Insurance
  - Business analysis
gist:
  - "Easy and risky requests at 1 door"
  - "Sort by what can go wrong"
  - "Second: while the policy is in force"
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

## The flows

In BPMN 2.0: a band is one role, a diamond is a decision, each end circle is one way the request ends. Click a diagram to open it over the page, then zoom and drag.

=== "Before"

    **Where it gets stuck:** the red box. A person passes each request on by mail, the policy admin has to find it, and nobody knows how long a request has waited. A new risk and a decline also travel by mail.

    <div class="wide" markdown>

    [![Before, in BPMN: a person mails each request to the policy admins, who check the owner; simple changes are done at once, money out is checked by a colleague and paid by finance, a new risk is mailed to a doctor, and a decline is mailed back to the admin, who writes the letter](../../images/insurance-policy-services.svg){ .flow loading=lazy }](../../images/insurance-policy-services.svg "Open full size")

    </div>

=== "Proposed"

    **What is new:** the system checks the owner and does a simple change by itself. Any other request goes first to a policy admin, who reads and sorts it. Then money out goes to a second person and a new risk to a doctor. Every hand-over comes with an alert and a clock, including the admin who writes a decline letter.

    <div class="wide" markdown>

    [![Proposed, in BPMN: the system checks the owner and updates simple changes itself; other requests go to a policy admin with an alert and a clock, who reads and sorts them; money out then goes to a second person and finance pays; a new risk goes to a doctor, also with an alert and a clock; on a decline the system sends it to an admin, who writes the letter](../../images/insurance-policy-services-after.svg){ .flow loading=lazy }](../../images/insurance-policy-services-after.svg "Open full size")

    </div>

## What to know

<details class="fold" markdown>
<summary>The requests <span class="fold__n">4 kinds</span></summary>

| Kind | Examples | Why it goes that way |
|---|---|---|
| Simple change | Address, phone, how often or how to pay | Nothing about the risk or the money changes |
| Money out | Borrow against the policy, cash it in | Money that leaves by mistake is hard to get back |
| New risk | More cover, bring back a policy that stopped | Health may have changed since the first check |
| Simple, with a signature | Change who receives the money | Straight through once the insured person agrees in writing |

</details>

<details class="fold" markdown>
<summary>Who does what <span class="fold__n">5 roles</span></summary>

| Role | What they do | What they may decide |
|---|---|---|
| Person who shares out the work | Before: mails each new request to the policy admins | None: only passes it on |
| System | Proposed: checks the owner, does simple changes, hands every other task to a person with an alert and a clock | Simple changes, by rule |
| Policy admin | Checks the owner, sorts the request, fixes unclear ones, works out amounts, checks a colleague's amount, updates the policy, writes the decline letter | Simple changes; agree or not with the amount |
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

