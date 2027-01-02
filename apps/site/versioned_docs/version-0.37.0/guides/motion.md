---
title: Motion
---

# Motion

Motion explains a change of state. If a user cannot say what moved, the animation is decoration and should be deleted.

## Tokens

| Token                   | Value                      | Use                            |
| ----------------------- | -------------------------- | ------------------------------ |
| `--rdk-duration-fast`   | 0.12s                      | hover, focus, colour changes   |
| `--rdk-duration-base`   | 0.18s                      | default; the one you reach for |
| `--rdk-duration-slow`   | 0.26s                      | overlays entering              |
| `--rdk-easing-standard` | cubic-bezier(0.2, 0, 0, 1) | most transitions               |
| `--rdk-easing-enter`    | cubic-bezier(0, 0, 0.2, 1) | things appearing               |
| `--rdk-easing-exit`     | cubic-bezier(0.4, 0, 1, 1) | things leaving                 |

## Animation tokens

Durations and easings are tokens; keyframes are a stylesheet the system ships, because `@keyframes`
cannot be a custom property. The names are the contract:

| Keyframe         | Duration token                       | Used by                                                |
| ---------------- | ------------------------------------ | ------------------------------------------------------ |
| `rdk-spin`       | `--rdk-motion-loop-fast` (700ms)     | spinner arc, comet                                     |
| `rdk-dot`        | `--rdk-motion-loop-base` (900ms)     | spinner dots                                           |
| `rdk-ping`       | `--rdk-motion-loop-ambient` (1800ms) | spinner pulse, live rings                              |
| `rdk-blink`      | 1400ms                               | a live dot that changes colour between two tones       |
| `rdk-sweep`      | `--rdk-motion-loop-ambient`          | `data-rdk-animate='sweep'`                             |
| `rdk-fx-shimmer` | `--rdk-motion-loop-ambient`          | skeleton shimmer, `data-rdk-fx='shimmer'`              |
| `rdk-fx-spin`    | `--rdk-motion-loop-ambient`          | `data-rdk-fx='border-spin'`, animates `--rdk-fx-angle` |
| `rdk-pulse`      | `--rdk-motion-loop-slow` (1100ms)    | opacity breathing, "reconnecting", the glow halo       |

Use them declaratively rather than by writing CSS:

```tsx
<span data-rdk-animate='blink' style={{ '--rdk-blink-from': 'var(--rdk-tone-success-solid)' }} />
<span data-rdk-animate='spin' style={{ '--rdk-anim-duration': '400ms' }} />
```

`--rdk-anim-duration` overrides the duration for one element; everything else inherits the loop
duration for that keyframe. Under `prefers-reduced-motion: reduce` the animation is removed rather
than merely slowed.

## Rules

- Animate `opacity`, `translate`, `scale`, `inline-size`. Never `all`, never `width`, never `height` (use `inline-size`/`block-size` if you must).
- Exit faster than you enter: a closing dialog that lingers reads as lag.
- Reduced motion removes the transition, not the state change — the element must still end where it belongs.
- Do not animate on scroll in product UI; it competes with the user's own motion.
- A skeleton shimmer is the only looping animation we ship outside the effects layer (`data-rdk-fx`); every loop stops under reduced motion.
