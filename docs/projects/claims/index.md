---
title: Insurance claims
hide:
  - toc
tags:
  - Insurance
  - Business analysis
---

<p class="crumb"><a href="../insurance/">Insurance, end to end</a></p>

# Insurance claims

<div class="pmeta"><span><b>Domain</b> Insurance</span><span><b>Topic</b> Business process management</span></div>

<p class="lede">Something happened to a customer, and they ask the insurer to pay. How does each claim reach a fair answer, quickly, without anybody passing it around by hand?</p>

<div class="summary3">
  <div><span class="label">The problem</span>Claims are not equal. A small clinic bill and a long hospital stay should not wait in the same queue, and missing papers stop both.</div>
  <div><span class="label">The idea</span>Simple claims go straight to payment, with a check on some of them. The others go to the right assessor. Every task handed to a person, admin, QC or assessor, comes with an alert and a clock.</div>
  <div><span class="label">Where it sits</span>The last part: <a href="../underwriting/">underwriting</a> accepted the customer, <a href="../policy-services/">policy services</a> kept the policy up to date, and now they need it.</div>
</div>

<div class="aside" markdown>
Based on what I learned working on past projects.

*Note: the insurer here is made up. The flows are drawn from general knowledge and the public sources listed below.*
</div>

## The flows

In BPMN 2.0: a band is one role, a diamond is a decision, each end circle is one way the claim ends. Click a diagram to open it over the page, then zoom and drag.

=== "The claim flow"

    **When:** a customer sends a claim. **Ends:** paid, or declined with the reasons in writing.

    <div class="wide" markdown>

    [![The claim flow in BPMN: the system matches the claim to the policy, simple claims go to payment with a QC check on some, the others go to an assessor who may ask for papers, and once the papers are in the claim goes back to the assessor with a new clock, then the assessor approves or declines; each task sent to an admin, QC or an assessor comes with an alert and a clock; on a decline the admin writes and sends the letter from the assessor's reasons](../../images/insurance-claim-flow.svg){ .flow loading=lazy }](../../images/insurance-claim-flow.svg "Open full size")

    </div>

=== "How a claim finds its assessor"

    **What it is:** the "pick an assessor, alert, start the clock" box, opened up. The person who knows the claim comes first.

    <div class="wide" markdown>

    [![How a claim finds its assessor in BPMN: the person who handled it before, or else by type of claim, then level by amount, then least work; the system alerts them and counts the time](../../images/insurance-claim-share.svg){ .flow loading=lazy }](../../images/insurance-claim-share.svg "Open full size")

    </div>

## What to know

<details class="fold" markdown>
<summary>Who does what <span class="fold__n">5 roles</span></summary>

| Role | What they do | What they may decide |
|---|---|---|
| Claim admin | Corrects details that do not match, asks for missing papers, writes the decline letter from the assessor's reasons | None: the assessor decides |
| QC | Checks some of the simple claims before payment | Let it be paid, or send it to an assessor |
| Assessor | Reads the claim against the policy, gives the reasons for a decline | Approve or decline, up to the amount of their level |
| Finance | Pays the customer | None: the claim is already approved |
| System | Matches, sorts, shares out, alerts and counts the time | Only what the rules allow |

</details>

<details class="fold" markdown>
<summary>What the law in Vietnam asks <span class="fold__n">3 points</span></summary>

From the Law on Insurance Business 2022:

- **Time:** pay within the time the contract gives. If it gives none, within 15 days of receiving the complete, valid papers (Article 31).
- **Late:** pay interest on the late amount (Article 31).
- **Declined:** explain the reasons in writing (Article 20).

This is why the flow has a clock, a step for missing papers and a written explanation.

</details>

<details class="fold" markdown>
<summary>Words used here <span class="fold__n">4 words</span></summary>

| Word | Meaning |
|---|---|
| Claim | A request to be paid under a policy |
| Assessor | The person who reads the claim and decides |
| Straight through | Decided by rule, with no person reviewing it |
| QC | Quality control: a second look before the money goes out |

</details>

<details class="fold" markdown>
<summary>Public sources <span class="fold__n">3 sources</span></summary>

- Automatic decisions, and claims held for a person: [Pega Academy, claims adjudication process](https://academy.pega.com/node/13056)
- Rules that hold a claim, such as a high amount or a missing paper: [Oracle, adjudication workflow](https://docs.oracle.com/en/industries/insurance/health-insurance-components/claims-4.23.2/operations/overview/adjudication-workflow.html)
- Time limits and written reasons: [Law on Insurance Business, consolidated text of 2026](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/3/31-vbhn-vpqh.pdf) (Vietnamese)

The order of the steps and the sharing rule are my own outline.

</details>

<div class="links-row"><a class="btn" href="../policy-services/">Back: Policy services</a><a class="btn btn--solid" href="../insurance/">Next: the whole chain</a></div>
