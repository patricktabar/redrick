---
title: ContextualHelp
---

# ContextualHelp

The question mark beside a label that needs one.

<Canvas name="Playground" family="contextual-help" />
<!-- controls: Playground -->

## A dialog, not a tooltip

The content is focusable, it can hold a link, and it stays open while you read it. A tooltip that vanishes when
the pointer moves half a pixel is the wrong container for three sentences.

`DialogTrigger` + `Popover` + `Dialog` from React Aria: click to open, `Escape` to close, focus returns to the
trigger.

## Rules

- **Beside a label, not in a toolbar.** 18px, the height of a line of text.
- **`title` states the question; the body answers it.** "What counts as a deployment?" beats "Help".
- **A link is optional and last.** If the answer needs a page, the panel should say so in one line.
