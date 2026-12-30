---
title: Insurance, end to end
hide:
  - toc
tags:
  - Insurance
  - Business analysis
---

# Insurance, end to end

<div class="pmeta"><span><b>Domain</b> Insurance</span><span><b>Topic</b> Business process management</span></div>

<p class="lede">One policy passes through 3 teams in its life: the one that accepts it, the one that looks after it, and the one that pays. What happens at each, and how does the work move between them?</p>

<div class="aside" markdown>
Based on what I learned working on past projects.

*Note: the insurer here is made up. The flows are drawn from general knowledge and the public sources listed on each page.*
</div>

## The life of a policy

In BPMN 2.0: a band is one team, a diamond is a decision, each end circle is one way the policy ends. Click the diagram to open it over the page, then zoom and drag.

<div class="wide" markdown>

[![The life of a policy in BPMN: underwriting decides whether to insure, the policy is in force, policy services handles changes, claims handles what happened, and the cover goes on or ends](../../images/insurance-life.svg){ .flow loading=lazy }](../../images/insurance-life.svg "Open full size")

</div>

## Side by side

| | Underwriting | Policy services | Claims |
|---|---|---|---|
| When | Before the cover starts | While the policy is in force | After something happened |
| The question | Should we insure this person? | May this policy change? | Does the policy pay for this? |
| Who decides | A doctor, up to a signing limit | A policy admin, a second person, or a doctor | An assessor, up to a level |
| What goes straight through | Small amount, nothing declared | Address, contact, how to pay | Simple claim that matches the policy |
| What slows it down | The wrong level, missing papers | A request that is not from the owner | Missing papers, details that do not match |

**How the work is shared out:** in claims, a system picks the assessor and starts the clock. In underwriting and policy services, a person passes the work on by mail; the underwriting and policy services pages propose a system for it.
