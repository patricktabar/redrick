---
title: Bubble
---

# Bubble

The box around one spoken turn: geometry and colour only.

<Canvas name="Playground" family="bubble" />
<!-- controls: Playground -->

## One corner is square

On the side the bubble belongs to. That single corner is what makes three bubbles in a column read as one
person speaking instead of three unrelated boxes.

## Variants

| Variant | Use |
| --- | --- |
| `default` | the other speaker |
| `tint` | the reader's own turn |
| `muted` | a fold, a footnote inside the thread |
| `outline` | a thread that sits on a coloured page |
| `danger` | a turn that failed |
| `ghost` | the content is a document; a frame would only add noise |

## Width

80% by default, so a short answer does not stretch across a wide column. `fullWidth` removes the cap — a
markdown reply with code needs the room.

## It is not the turn

No avatar, no name, no time. Those live in [`Message`](/docs/components/message), which decides where
everything sits. A bubble with the sender's name inside it makes every thread repeat the sender on each line.
