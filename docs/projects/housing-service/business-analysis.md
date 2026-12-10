---
title: Business analysis · Home-service marketplace
hide:
  - toc
---

<p class="crumb"><a href="../">Home-service marketplace</a></p>

# Business analysis

<p class="lede">What can happen to a booking, and who is allowed to make it happen?</p>

I modelled the booking as a state machine: requested, accepted, on the way, in progress, completed or cancelled, with a named check on every move. That made the business rules and the tests line up one to one.

A customer's phone number and address go to the provider only at the step that needs them.

## What I produced

- 18 diagrams traced from the code: booking lifecycle, transition checks, use cases, sequences, ER model
- Requirement notes from the owner's decisions


<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../engineering/">Engineering</a></div>
