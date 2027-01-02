---
title: MetricsCard
---

# MetricsCard

One number, with the context that makes it mean something.

<Canvas name="Playground" family="metrics-card" />
<!-- controls: Playground -->

## The delta answers "is that good"

`tone` and `direction` are separate on purpose: **down is good** for latency and bad for failures. The arrow
carries the direction, the tone carries the judgement, and both are yours to set.

| Prop | Says |
| --- | --- |
| `direction: 'up' \| 'down' \| 'flat'` | which way the number moved |
| `tone: 'success' \| 'warning' \| 'danger' \| 'neutral'` | whether that is good news |

## Rules

- **`value` is a string.** Format it with `@patricktabar/redrick-formats` — a card that formats numbers itself
  is a third place where a separator is decided.
- **The card is not a chart.** `children` is a slot for one, and the number stays the point.
- **A comparison or nothing.** "1,284" alone is trivia; "1,284, up 12% against last month" is a metric.
