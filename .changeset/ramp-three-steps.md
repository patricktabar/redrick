---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-themes': minor
'@patricktabar/redrick-react': minor
---

The text ramp is three steps, not two names for the same grey.

`--rdk-color-fg-subtle` moves from neutral-10 (5.3:1 on the canvas) to **neutral-9 (4.2:1)** and becomes the
tertiary step for **large text only** — 24px and above, or 18.66px bold, where AA asks 3:1. The ramp now
reads 16.4 → 6.4 → 4.2, and each step is visibly its own.

Everything smaller that used `fg-subtle` — 52 declarations across 29 component stylesheets, almost all of
them 11–12px meta text — now uses `fg-muted`, because 4.2:1 is under the 4.5 small-text floor. The
`Text` tone API keeps `tone="subtle"`; that is what the token is for, and it is the caller's job to use it
at a size where it is legible.

The audit gains a pair — `tertiary text on canvas (large)` at 3:1 — so the rule is measured rather than
described, and `auditTheme` now rejects a tertiary step below that floor.
