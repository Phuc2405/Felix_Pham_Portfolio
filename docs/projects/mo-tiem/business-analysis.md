---
title: Business analysis · Mở Tiệm
tags:
  - Mở Tiệm
  - Business analysis
---

<p class="crumb"><a href="../">Mở Tiệm</a></p>

# Business analysis

<p class="lede">What has to happen before the first sale, and how many rolls a day pay the bills?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

Opening a food shop means dealing with several bodies, and some steps wait for others: the licence needs an address, and Council has to see a fitted kitchen before it decides.

I read what each body asks for, put the steps in order, and wrote the money side as rules: what each sale leaves, what each week costs, and what the law adds on top.

<div class="facts">
  <div class="fact"><div class="fact__num">$1,005.90</div><div class="fact__label">to apply for a food licence in Brisbane, for a shop under 250 m²</div></div>
  <div class="fact"><div class="fact__num">30 days</div><div class="fact__label">the longest Council may take to decide</div></div>
  <div class="fact"><div class="fact__num">102</div><div class="fact__label">rolls a day to break even, in the example below</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## From savings to an open shop

In BPMN 2.0: a band is one party, a plus means the steps run side by side, a dashed line is something sent to the other party. It is drawn as the game plays it. Click the diagram to open it over the page, then zoom and drag.

<div class="wide" markdown>

[![Opening the shop, in BPMN: the owner gets an ABN, signs the lease and pays the bond, then does 3 things side by side: name, sign and insurance; fit and tidy the kitchen; apply for the food licence. Council reads the application, inspects the kitchen, takes 3 more days if it is not good enough, and issues the licence. The owner then opens the shop](../../images/mo-tiem-open-shop.svg){ .flow loading=lazy }](../../images/mo-tiem-open-shop.svg "Open full size")

</div>

**What the order teaches:** rent starts the day the lease is signed. Applying for the licence and fitting the kitchen at the same time saves weeks of rent with nothing to sell.

## How many rolls pay the bills

Break-even is what the week costs, divided by what one sale leaves. The example is a suburban shop, $10 a roll, 1 helper, open 6 days, registered for GST.

| Step | How it is worked out | Result |
|---|---|---|
| What one roll leaves | $10.00, less $3.60 ingredients, $0.11 card fee and $0.91 GST | $5.38 |
| What a week costs | Rent $800, helper $1,469, bills $540, the owner's living $600, less $122 of GST claimed back | $3,287 |
| Rolls in a week | $3,287 divided by $5.38 | 611 |
| Rolls in a day | 611 over 6 days, rounded up | 102 |

Without the helper it falls to 57 rolls a day, but one pair of hands makes fewer. Charging 50 cents more brings it from 102 to 94, but some customers leave. The game lets the player try both.

<p class="level"><b>Level 3</b> Detail</p>

## The detail

<details class="fold" markdown>
<summary>What it costs to open <span class="fold__n">10 rows</span></summary>

<div class="tfilter" data-cols="Figure"></div>

| Step | Cost in the game | Time in the game | Figure |
|---|---|---|---|
| Get an ABN | Free | At once | [Real](https://www.abr.gov.au/business-super-funds-charities/applying-abn) |
| Register the business name, 1 year | $47 | At once | [Real](https://www.asic.gov.au/for-business-and-companies/forms-and-fees/all-fees/schedules-of-business-names-fees) |
| Apply for the food licence | $1,005.90 | 21 days, Council may take 30 | [Real](https://www.brisbane.qld.gov.au/laws-and-permits/laws-and-permits-for-businesses/food-business-licence) |
| Bond, 3 months of rent | $10,400 in a suburb, $23,400 near the centre | At once | Estimate |
| Kitchen and fridge | $9,000 second-hand, $22,000 new | 4 or 6 days | Estimate |
| Counter, till and card reader | $3,500 | 2 days | Estimate |
| Shop sign | $1,800 | 3 days | Estimate |
| Food safety supervisor course | $180 | 2 days | Estimate |
| Accident insurance for workers | $350 | At once | Estimate |
| Public liability insurance | $900 | At once | Estimate |

</details>

<details class="fold" markdown>
<summary>Rules that come from the law <span class="fold__n">7 rows</span></summary>

| Rule | What it does in the game | Source |
|---|---|---|
| GST registration is required from $75,000 of turnover a year | 1/11 of each sale is held, less the GST paid on costs, and paid every quarter. A shop that forgets is charged back | [ATO](https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/registering-for-gst) |
| An adult casual fast food worker earns at least $34.76 an hour on a weekday, $41.72 at the weekend and $69.53 on a public holiday | Opening on a public holiday is a choice with a price | [Fair Work](https://awards.fairwork.gov.au/MA000003.html) |
| Super is 12% on top of wages | Added to every helper's cost | [ATO](https://www.ato.gov.au/businesses-and-organisations/super-for-employers/payday-super/about-payday-super) |
| Underpaying wages on purpose is a crime since 1 January 2025 | A friend suggests paying cash. If the player agrees, Fair Work may check the records | [Fair Work](https://www.fairwork.gov.au/about-us/workplace-laws/legislation-changes/closing-loopholes/criminalising-wage-underpayments-and-other-issues) |
| A Queensland business with workers needs accident insurance | Without it, the shop pays when a helper is burnt | [WorkSafe](https://www.worksafe.qld.gov.au/laws-and-compliance/compliance-and-enforcement/audits-and-inspections/insurance-premium-compliance) |
| No surcharge on card payments since 1 October 2026 | The card fee is the shop's cost | [Reserve Bank](https://www.rba.gov.au/payments-and-infrastructure/review-of-retail-payments-regulation/2026-03/conclusions-paper/impact-and-implementation.html) |
| Licence renewal depends on the Eat Safe stars: $503.00 with 5 stars, $1,005.90 with 2 or fewer | A cleaner kitchen makes the renewal cheaper | [ABLIS](https://ablis.business.gov.au/service/qld/food-business-licence-brisbane-city-council/5480) |

</details>

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../engineering/">System development</a></div>
