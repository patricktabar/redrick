---
title: ProgressBar
---

# ProgressBar

<!-- controls: Playground -->

## ProgressBar

## Purpose

Reports how far a task has come. Progress is about completion; for a quantity in a range (storage, score) use Meter.
`shape="circular"` draws the same progress as a ring.

## Anatomy

| Part          | RAC export    | Responsibility                                                |
| ------------- | ------------- | ------------------------------------------------------------- |
| `ProgressBar` | `ProgressBar` | value, `aria-valuenow`, indeterminate when `value` is omitted |

## Usage

```tsx

<ProgressBar label="Uploading" value={40} showValue />
<ProgressBar label="Syncing" />               // indeterminate
<ProgressBar label="Uploading" value={68} shape="circular" showValue />
```

<Canvas name="Playground" family="progress-bar" />

## Circular

`shape="circular"` replaces the bar with a ring. The optional value label sits inside the ring, and
`showValue` is ignored while indeterminate — there is no number to show. Sizes are `xs` / `sm` / `md` / `lg`.

<Canvas name="Circular" family="progress-bar" />

<Canvas name="CircularSizes" family="progress-bar" />

## Indeterminate

Omit `value` (or pass `isIndeterminate`) and the fill sweeps instead of filling; the ring shows a chasing arc.

<Canvas name="Indeterminate" family="progress-bar" />

<Canvas name="CircularIndeterminate" family="progress-bar" />

## Tones

<Canvas name="Tones" family="progress-bar" />

## Tone

`neutral` is the default — ink in range, and `success` / `warning` / `danger` / `info` when the value means
something (the same six tones as Badge). `accent` paints the brand colour, which belongs on a headline metric,
not on a quota that sits next to a brand-red button.

## Tokens

| Variable                    | Default                                        |
| --------------------------- | ---------------------------------------------- |
| `--rdk-progress-fill`       | --rdk-tone-neutral-solid (or the tone's solid) |
| `--rdk-progress-height`     | 8px (2px xs, 4px sm, 12px lg)                  |
| `--rdk-progress-size`       | 48px ring (24px xs, 32px sm, 64px lg)          |
| `--rdk-progress-stroke`     | 4px ring stroke (2px xs, 3px sm, 5px lg)       |
| `--rdk-progress-value-size` | label-sm (scaled down for xs/sm, up for lg)    |

## Accessibility

- The element is a `progressbar` with `aria-valuenow`, and the label names it through RAC's Label.
- Indeterminate progress has no value — do not fake a percentage.
- The ring is decorative SVG (`aria-hidden`); the root carries the progressbar role and value.
- The ring's indeterminate animation stops under `prefers-reduced-motion: reduce`.
- Announce completion with a Toast or Banner, not by mutating this element.

## Composition recipes

**File upload**

````tsx
<ProgressBar label="Uploading" value={percent} showValue />```

**Circular upload indicator**

````tsx
<ProgressBar label="Uploading" value={percent} shape="circular" showValue />```

**Onboarding steps**

```tsx
<ProgressBar label="Setup" value={2} maxValue={5} formatOptions={{ style: 'percent' }} />```

**Waiting for a response**

```tsx
<ProgressBar label="Syncing" />```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use it for completion | Use it for a score — that is Meter |
| Show the number when it matters | Hide the percentage in a tooltip |
| Keep it inside the surface that owns the task | Float it in a corner |

## Related

Components/Meter · Components/Skeleton · Components/Toast (next)
````
