---
'@patricktabar/redrick-react': minor
---

`ProgressBar` gains `shape: 'linear' | 'circular'` (default `linear`): the ring draws determinate progress with an SVG circle, an optional value label inside the ring, and a chasing-arc indeterminate mode. Sizes now span `xs` / `sm` / `md` / `lg` for both shapes, with token-driven `--rdk-progress-size` and `--rdk-progress-stroke`; the ring animation stops under `prefers-reduced-motion: reduce`. The root keeps the `progressbar` role and value semantics, and indeterminate rings omit `aria-valuenow`.
