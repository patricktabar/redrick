# Inbox — many short items, one open

intent: inbox messages notifications feed threads unread conversation support tickets queue triage
when: the user works through a stream of similar items, each short, and the detail is read in place.
priority: what is unread or needs a reply, then the sender and subject, then recency. Everything else is secondary.
sections:
1. Page.Header — the name of the stream and an unread count. No primary action: reading is the action.
2. Filter tabs — All / Unread / Assigned, at most four, as `Tabs`, not a dropdown.
3. Message list — sender, subject, one line of preview, time. The unread state is a dot and a weight change, not a colour alone.
4. Reader — beside the list on wide screens, a route on narrow ones. Never a modal over the list.
5. Composer — inside the reader, at the bottom, with the send action in the same box.
rhythm: tabs to list 8px (space-200), row padding 12px, list to reader 0 with a hairline, reader blocks 16px (space-400).
type: subject body-medium, preview body-sm in fg-muted, time label-sm, unread subject title-sm, body body-sm.
avoid: an unread badge that is the only difference between two rows; a reader that replaces the list; a composer that expands over the message it answers; auto-marking as read before the user scrolls it.
checklist:
- Unread is conveyed by more than colour (weight, dot, count).
- Selecting the next item does not lose the draft of the previous one.
- Empty states exist per filter ("no unread messages"), not only for the whole inbox.
- Keyboard: j/k or arrows move through the list, and the reader follows focus.
sources: nng-proximity, mobbin, redrick

## Why

An inbox is a queue: the value is the speed of deciding "reply, defer, ignore". That is why the list and
the reader share one screen, and why unread has to survive a greyscale screenshot.

## What the family gives you

`Tabs` for the filters, `MessageScroller` and `Message` for the thread, `Comment` for a message body,
`TextField` with `isPending` for the composer, `SplitView` for the wide-screen split.
