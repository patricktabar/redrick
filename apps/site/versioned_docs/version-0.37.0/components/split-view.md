---
title: SplitView
---

# SplitView

Two panes and a handle that is not a rumour.

<Canvas name="Playground" family="split-view" />
<!-- controls: Playground -->

## The handle is a separator

`role="separator"`, one tab stop, `aria-valuenow` in percent. The pointer drags it; the keyboard moves it:

| Key | Step |
| --- | --- |
| `ArrowLeft` / `ArrowRight` | 2% |
| with `Shift` | 10% |
| `Home` / `End` | `min` / `max` |
| double click | back to `defaultValue` |

A drag-only splitter is a splitter half the readers cannot use — and the values are units a screen reader can
announce, not pixels in an `aria-label` string.

## Rules

- **9px hit area, 1px rule.** The visible line is a hairline; the target under it is not.
- **Below 768px it stacks.** A 30% pane on a phone is a column of three words.
- **`min`/`max` are percentages of the container**, not pixels: the split survives a resize.
- **Both panes scroll on their own** (`overflow: auto`), so the page itself never scrolls sideways.
