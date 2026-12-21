---
title: Message
---

# Message

One turn: the sender's picture, their name, the content, and what can be done with it.

<Canvas name="Thread" family="message" />
<!-- controls: Playground -->

## The layout is the component

`Message` owns the alignment decisions a thread would otherwise re-derive forty times: which edge the avatar
sits on, where the name and the time share a baseline, how the actions sit under the content, and what
happens to all of it when the side is `end`.

`side='end'` mirrors everything, including the avatar — and it follows the writing direction, so in RTL the
reader's own turns are on the left.

## The agent's turn has no bubble

An agent reply is a document, not a spoken line: render it as `Bubble variant='ghost' fullWidth`, or drop
the bubble entirely and put the markdown straight in `Message`. Bubbles are for turns that are *said*.

## Actions

`actions` is quiet until the turn is hovered or focused. A thread where every line carries three buttons is
a control panel, not a conversation — and on touch, the persistent controls belong to a menu on the turn.

## What it does not do

No streaming, no scrolling, no anchoring: that is [`MessageScroller`](/docs/components/message-scroller),
which owns the transcript. `Message` is one turn, standing still.
