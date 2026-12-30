---
title: Insurance underwriting
hide:
  - toc
tags:
  - Insurance
  - Business analysis
gist:
  - "Cases passed around by mail"
  - "A system that shares out every task"
  - "First: before the cover starts"
---

<p class="crumb"><a href="../insurance/">Insurance, end to end</a></p>

# Insurance underwriting

<div class="pmeta"><span><b>Domain</b> Insurance</span><span><b>Topic</b> Business process management</span></div>

<p class="lede">An insurance case goes from admin to a doctor to issue. How does it reach the right person at each step, without somebody sharing out the work by hand?</p>

<div class="summary3">
  <div><span class="label">The problem</span>At every step a person mailed the case to the whole team, and somebody took it. A doctor who found a gap in the admin check had to mail the admin and wait. Nobody knew how long a case had waited.</div>
  <div><span class="label">The proposal</span>A system that shares out every task by role and level, to admins, doctors and issue staff. It alerts the person and counts the time. I worked out how it would run.</div>
  <div><span class="label">Where it sits</span>The first part: before the cover starts. After it, <a href="../policy-services/">policy services</a> looks after the policy and <a href="../claims/">claims</a> pays when something happens.</div>
</div>

<div class="aside" markdown>
Based on what I learned working on past projects.

*Note: the insurer here is made up. The flows are drawn from general knowledge and the public sources listed below.*
</div>

## The flows

In BPMN 2.0: a band is one role, a diamond is a decision, each end circle is one way the case ends. Click a diagram to open it over the page, then zoom and drag.

=== "Before"

    **Where it gets stuck:** the red boxes. Before every step one person mails the case to the whole team, and somebody has to take it. A doctor who finds a gap in the admin check has to mail the admin, wait for the fix, then start again.

    <div class="wide" markdown>

    [![Before, in BPMN: one person mails each case to all admins and doctors, then tells the doctors and issue staff by mail; a doctor who finds a gap mails the admin and waits; a case above the doctor's limit is handed back; a decline needs the admin's letter; an unpaid case is reminded until the time limit, then closed](../../images/underwriting-flow-before.svg){ .flow loading=lazy }](../../images/underwriting-flow-before.svg "Open full size")

    </div>

=== "Proposed"

    **What I proposed:** the same steps, but the system puts the case in the right person's box, alerts them and starts the clock. A gap the doctor finds goes back through the system to an admin, with an alert and a new clock. Simple cases skip the doctor.

    <div class="wide" markdown>

    [![Proposed, in BPMN: a system gives the case to an admin, then a doctor, then issue staff, with an alert and a clock each time; a gap the doctor finds goes back through the system to an admin, with an alert and a new clock; simple cases go straight from admin to issue; a decline needs the admin's letter; an unpaid case is reminded until the time limit, then closed](../../images/underwriting-flow-after.svg){ .flow loading=lazy }](../../images/underwriting-flow-after.svg "Open full size")

    </div>

=== "How a task is shared out"

    **What it is:** the "pick, alert, start the clock" box of the Proposed flow, opened up. Same rule for admins, doctors and issue staff.

    <div class="wide" markdown>

    [![How a task is shared out, in BPMN: the step gives the role, the case gives the level, the system picks the person with the least work who is in, alerts them and counts the time](../../images/underwriting-flow-share-task.svg){ .flow loading=lazy }](../../images/underwriting-flow-share-task.svg "Open full size")

    </div>

=== "Month end"

    **When** the last day of the month.
    { .when }

    **Ends** payments matched, ready policies issued, old cases cleared, the report read.
    { .when }

    <div class="wide" markdown>

    [![Month end, in BPMN: finance matches payments, ready policies are issued, old cases are reminded or closed, the system works out productivity and the manager reads the report](../../images/underwriting-flow-month-end.svg){ .flow loading=lazy }](../../images/underwriting-flow-month-end.svg "Open full size")

    </div>

## What to know

<details class="fold" markdown>
<summary>What the proposal changes <span class="fold__n">6 changes</span></summary>

| | Before | Proposed |
|---|---|---|
| Who shares out the work | A person, at every step | The system, by role and level |
| How people find out | A mail to the whole team, somebody takes the case | The case is in their box, with an alert |
| Gap the doctor finds in the admin check | The doctor mails the admin and waits | Back to an admin, with an alert and a new clock |
| Case above a doctor's limit | Handed back, then shared out again | Goes to the right level first |
| Simple case | Waits for a doctor like any other | Goes straight to issue, QA reads a sample |
| Time | Nobody measures it | A clock on every task |

</details>

<details class="fold" markdown>
<summary>Who does what <span class="fold__n">7 roles</span></summary>

| Role | What they do | What they may decide |
|---|---|---|
| Admin level 1 | Checks the papers, writes the decline letter | Send it back for a missing paper |
| Admin level 2 | Sorts out identity (eKYC) or address problems | Correct the details |
| Doctor, level 1 to 3 | Reads the health answers: the doctor is the underwriter | Approve or decline, up to the signing limit of the level |
| QA | Reads a sample of cases | Send a case to a doctor, not approve it |
| Finance | Confirms the premium is paid in full, reminds the customer | Hold the policy until it is; close the case only at the time limit |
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

