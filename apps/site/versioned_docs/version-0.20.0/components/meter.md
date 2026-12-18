---
title: Meter
---

# Meter

<!-- controls: Playground -->

## Meter

## Purpose

A quantity measured against a known range: storage used, password strength, a score. It never implies completion, and it does not animate towards a goal.

## Anatomy

| Part    | RAC export | Responsibility                                        |
| ------- | ---------- | ----------------------------------------------------- |
| `Meter` | `Meter`    | value, `role=meter`, thresholds drive the fill colour |

## Usage

```tsx

<Meter
  label='Storage'
  value={62}
  maxValue={100}
  showValue
/>;
```

<Canvas name="Playground" family="meter" />

## Thresholds

Below 25% the fill turns warning, above 90% danger. In range it is **neutral ink**, not the accent:
a gauge filled with the brand colour reads as a warning about itself on a red theme. `tone='accent'`
paints it with the brand when the number is the headline rather than a quota.

<Canvas name="Thresholds" family="meter" />

## Tokens

| Variable             | Default                                        |
| -------------------- | ---------------------------------------------- |
| `--rdk-meter-fill`   | --rdk-tone-neutral-solid (or the tone's solid) |
| `--rdk-meter-height` | 8px (4px for sm)                               |

## Accessibility

- Role is `meter`, not `progressbar`; screen readers announce the value within its range.
- Colour alone never carries the threshold — keep the numeric readout visible.
- Meters are read-only; there is nothing to focus or operate.

## Composition recipes

**Storage usage**

````tsx
<Meter label="Storage" value={62} maxValue={100} showValue />```

**Password strength**

```tsx
<Meter label="Strength" value={3} maxValue={4} />```

**Satisfaction score**

```tsx
<Meter label="CSAT" value={4.2} maxValue={5} />```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use it for ranges | Use it for task completion |
| Keep the value visible | Rely on colour for the threshold |
| Label the unit | Show a bare bar |

## Related

Components/ProgressBar · guides/color
````
