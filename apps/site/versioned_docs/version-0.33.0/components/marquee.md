---
title: Marquee
---

# Marquee

A loop that repeats without a seam.

<Canvas name="Playground" family="marquee" />
<!-- controls: Playground -->

## How the seam disappears

The children are rendered twice and the track translates by exactly **−50%**: when the first copy has left,
the second is where it started. No JavaScript clock, no per-frame reflow, and the copy is the same content —
which is why it is `aria-hidden` on the duplicate and not announced twice.

## Rules

- **`pauseOnHover` is on by default.** A moving target cannot be read or clicked; the loop resumes when the
  pointer leaves.
- **Reduced motion turns it into a scroller.** The animation stops and the strip scrolls horizontally, so the
  content is still all reachable.
- **Not for navigation.** A marquee that hides the item you need is a ticker, not a menu.
