---
title: Testing · Ngũ Thuật learning app
hide:
  - toc
---

<p class="crumb"><a href="../">Ngũ Thuật learning app</a></p>

# Testing

<p class="lede">Does it still work after every change?</p>

Around fifty Playwright tests open every learning screen and check it, and a performance test holds screen changes under 200 ms (the median is 8 ms).

The last round passed with no defects. The three early failures were mistakes in the tests, which I fixed.

## What I produced

- Test plan and test summary report
- About 50 Playwright test files
- Source check: 825 of 825 quotes found in the book


<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../ux/">UX design</a><a href="../engineering/">Engineering</a><a href="../ai/">AI</a><a href="../security/">Security</a></div>
