---
title: Timeline
---

# Timeline

What happened, in order.

<Canvas name="Playground" family="timeline" />
<!-- controls: Playground -->

## An ordered list, because it is one

`<ol>` with `<li>` items: a screen reader announces "step 2 of 5", which is the whole point of a timeline. A
stack of divs with a vertical line next to it announces nothing.

| Part | Job |
| --- | --- |
| `time` | the left column; or inline, when the panel is narrow |
| dot | tone = what kind of event |
| `title` / `description` / `actor` | what, why, who |

## The rail is not a separate line

It is a pseudo-element on the dot itself, so it always passes through the dots no matter how tall an item is;
`isLast` stops it. A separate absolutely-positioned line drifts the moment one item grows.

## Rules

- **`isLast` on the final item.** Without it the rail runs past the dot into empty space.
- **Tone is meaning**: `danger` for the incident, `success` for the resolution, `accent` for the action taken.
- **Chronological, oldest first.** A reversed timeline is a diary, and should say so in its label.
