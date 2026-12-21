---
title: Insurance underwriting
hide:
  - toc
tags:
  - Insurance
  - Business analysis
---

<p class="crumb"><a href="../insurance/">Insurance, end to end</a></p>

# Insurance underwriting

<div class="pmeta"><span><b>Domain</b> Insurance</span><span><b>Topic</b> Business process management</span></div>

<p class="lede">An insurance case goes from admin to a doctor to issue. How does it reach the right person at each step, without somebody sharing out the work by hand?</p>

<div class="summary3">
  <div><span class="label">The problem</span>At every step a person shared out the cases by mail. Admins and doctors had to look for their own work, with no alert, and nobody knew how long a case had waited.</div>
  <div><span class="label">The idea</span>The system shares out every task by role and level, to admins, doctors and issue staff. It alerts the person and counts the time.</div>
  <div><span class="label">My part</span>I coordinated the project: meetings, risks when the direction changed, ideas for the next meeting, milestones and deliverables.</div>
</div>

<div class="aside" markdown>
Based on what I learned working on past projects.

*Note: the insurer here is made up. The flows are drawn from general knowledge and the public sources listed below.*
</div>

## The flows

In BPMN 2.0: a band is one role, a diamond is a decision, each end circle is one way the case ends. Click a diagram to open it over the page, then zoom and drag.

=== "Before"

    **Where it gets stuck:** the red band. The case goes back there before every step, and waits for a person to pass it on.

    <div class="wide" markdown>

    [![Before, in BPMN: one person picks an admin, then a doctor, then issue staff, each time by mail; a case above the doctor's limit is handed back and shared out again](../../images/underwriting-flow-before.svg){ .flow loading=lazy }](../../images/underwriting-flow-before.svg "Open full size")

    </div>

=== "After"

    **What is new:** the same steps, but the system picks the person, alerts them and starts the clock. Simple cases skip the doctor.

    <div class="wide" markdown>

    [![After, in BPMN: the system gives the case to an admin, then a doctor, then issue staff, with an alert and a clock each time; simple cases go straight from admin to issue](../../images/underwriting-flow-after.svg){ .flow loading=lazy }](../../images/underwriting-flow-after.svg "Open full size")

    </div>

=== "How a task is shared out"

    **What it is:** the "pick, alert, start the clock" box of the After flow, opened up. Same rule for admins, doctors and issue staff.

    <div class="wide" markdown>

    [![How a task is shared out, in BPMN: the step gives the role, the case gives the level, the system picks the person with the least work who is in, alerts them and counts the time](../../images/underwriting-flow-share-task.svg){ .flow loading=lazy }](../../images/underwriting-flow-share-task.svg "Open full size")

    </div>

=== "Month end"

    **When:** the last day of the month. **Ends:** payments matched, ready policies issued, old cases cleared, the report read.

    <div class="wide" markdown>

    [![Month end, in BPMN: finance matches payments, ready policies are issued, old cases are reminded or closed, the system works out productivity and the manager reads the report](../../images/underwriting-flow-month-end.svg){ .flow loading=lazy }](../../images/underwriting-flow-month-end.svg "Open full size")

    </div>

## What changes

| | Before | After |
|---|---|---|
| Who shares out the work | A person, at every step | The system, by role and level |
| How people find out | A mail, they have to look for it | An alert |
| Case above a doctor's limit | Handed back, then shared out again | Goes to the right level first |
| Simple case | Waits for a doctor like any other | Goes straight to issue, QA reads a sample |
| Time | Nobody measures it | A clock on every task |

## What to know

<details class="fold" markdown>
<summary>Who does what <span class="fold__n">7 roles</span></summary>

| Role | What they do | What they may decide |
|---|---|---|
| Admin level 1 | Checks the papers | Send it back for a missing paper |
| Admin level 2 | Sorts out identity (eKYC) or address problems | Correct the details |
| Doctor, level 1 to 3 | Reads the health answers: the doctor is the underwriter | Approve or decline, up to the signing limit of the level |
| QA | Reads a sample of cases | Send a case to a doctor, not approve it |
| Finance | Confirms the premium is paid in full | Hold the policy until it is |
| Issue staff | Issues the policy, prints and sends the health card | None: the case is already approved and paid |
| Manager | Sets the limits, reads the month-end report | Change the limits and the size of the sample |

</details>

<details class="fold" markdown>
<summary>Words used here <span class="fold__n">6 words</span></summary>

| Word | Meaning |
|---|---|
| Underwriting | Deciding whether to insure somebody, and on which terms |
| Sum insured | The amount the policy would pay |
| Signing limit | The largest amount a doctor may approve alone |
| Straight through (STP) | Approved by rule, with no person reviewing it |
| eKYC | Checking identity online: the face is compared with the identity paper |
| Cut-off | The last day a policy can be issued and still count in the month |

</details>

<details class="fold" markdown>
<summary>Public sources <span class="fold__n">4 sources</span></summary>

- Levels and signing limits: [CareerLink, the underwriter's job](https://www.careerlink.vn/cam-nang-viec-lam/dinh-huong-nghe-nghiep/nghe-tham-dinh-bao-hiem-underwriter) (Vietnamese)
- How insurers assign cases: [Society of Actuaries, new business survey, 2011](https://www.soa.org/globalassets/assets/files/research/projects/research-2011-09-improving.pdf)
- Assigning cases by rule: [Appian, Connected Underwriting Life](https://docs.appian.com/suite/help/26.12/cl-24.3.1.2/appian-connected-underwriting-life.html)
- Checking straight-through cases: [Society of Actuaries, accelerated underwriting, 2024](https://soa.org/sections/product-dev/product-dev-newsletter/2024/august/pm-2024-08-seeman)

The order of the month-end flow and of the sharing rule is my own outline.

</details>

<div class="links-row"><a class="btn" href="../insurance/">Back: the whole chain</a><a class="btn btn--solid" href="../policy-services/">Next: Policy services</a></div>
