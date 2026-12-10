---
title: Engineering · Ngũ Thuật learning app
hide:
  - toc
---

<p class="crumb"><a href="../">Ngũ Thuật learning app</a></p>

# Engineering

<p class="lede">Why did switching screens feel slow?</p>

I measured before changing anything. The browser was recalculating the whole layout on every animation, and a search index rebuilt itself in the foreground.

After the fixes the heaviest screen went from 1.3 s to 0.2 s. Moving indexing into its own process is written down as an architecture decision record.

## What I produced

- Performance report with before / after numbers
- Architecture decision record ADR-001
- Code review and tech-debt register


<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a><a href="../business-analysis/">Business analysis</a><a href="../ux/">UX design</a><a href="../ai/">AI</a><a href="../testing/">Testing</a><a href="../security/">Security</a></div>
