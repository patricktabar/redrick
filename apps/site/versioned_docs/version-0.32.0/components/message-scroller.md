---
title: MessageScroller
---

# MessageScroller

The transcript: a scrollable region that follows a reply while it streams, stops the moment the reader
scrolls up, and offers a way back to the end.

<Canvas name="Streaming" family="message-scroller" />

## Three behaviours, three decisions

| Behaviour | Rule |
| --- | --- |
| **Follow** | the content grows → scroll to the end, **only if the reader was already there** |
| **Stop** | the reader scrolls up by more than 24px → following stops, and stays stopped until they return |
| **Anchor** | a turn marked `anchor` (the one just sent) scrolls itself to the top, with `peek` (64px) of the previous turn still visible |
| **Jump** | anything below the fold → a "Jump to latest" button, which disappears at the bottom |

Following is not a `setInterval`: a `ResizeObserver` on the content is what makes a streamed reply stay in
view without a scroll event firing on every token.

## Why the anchor is on the item

The rule belongs to the turn that was just sent, not to the scroller: `MessageScroller.Item anchor` is
explicit at the call site, and a thread that renders history does not anchor anything.

## Accessibility

The viewport is a focusable `region` named by `label` ("Messages" by default), so a keyboard user can Tab to
it and scroll it. The content is a `log` with `aria-live="polite"` and `aria-relevant="additions"`, so a new
turn is read without cutting off what the screen reader was saying. While a reply streams, the app should set
`aria-busy` on the content — the scroller does not guess when a stream starts.

## Not yet

- **`defaultScrollPosition`.** A stored thread opens at the top; opening at the last turn is the caller's
  `scrollTop` on mount.
- **Virtualisation.** Every turn stays in the DOM; a thread of ten thousand turns needs a windowing layer.
