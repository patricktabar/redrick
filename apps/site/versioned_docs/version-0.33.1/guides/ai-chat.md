---
title: AI chat
---

# AI chat

The five families that make a thread, and the rule for which one does what.

| Family | Owns | Never does |
| --- | --- | --- |
| [`MessageScroller`](/docs/components/message-scroller) | the transcript: following, stopping, anchoring, jumping | nothing about a single turn |
| [`Message`](/docs/components/message) | one turn's layout: avatar, name, time, actions, side | the text's box |
| [`Bubble`](/docs/components/bubble) | the box around spoken words: shape, colour, width cap | avatars, names, times |
| [`PromptInput`](/docs/components/prompt-input) | the composer: Enter sends, growth, Stop | the thread |
| [`Attachment`](/docs/components/attachment) | one file chip and its upload state | the upload |

## The shape of a thread

```tsx
<MessageScroller label='Conversation'>
  {messages.map((turn) =>
    turn.role === 'user' ? (
      <MessageScroller.Item key={turn.id} anchor>
        <Message side='end'>
          <Bubble align='end' variant='tint'>{turn.text}</Bubble>
        </Message>
      </MessageScroller.Item>
    ) : (
      <MessageScroller.Item key={turn.id}>
        <Message name='Assistant' meta={turn.time} avatar={<Avatar.Root size='sm'>…</Avatar.Root>}>
          <Bubble variant='ghost' fullWidth>{turn.text}</Bubble>
        </Message>
      </MessageScroller.Item>
    ),
  )}
</MessageScroller>
```

## Four rules that keep a thread readable

1. **The reader's turns are `end`, and `end` follows the writing direction.** In RTL the reader's own turns
   are on the left; nothing in the components hardcodes a side.
2. **The agent's turn has no bubble.** A reply is a document: `variant='ghost'` removes the frame and keeps
   the box, so the text axis stays straight against every framed turn above it.
3. **`anchor` goes on the turn that was just sent**, never on history. It is what puts a question at the top
   and gives the answer the space below it.
4. **A badge is a fact, a status is a state.** `claude-sonnet-4.5` is a `Badge`; "Streaming" is a `Status`.

## Streaming

A runnable version of everything below is `Guides/Chat` — copy that page, not
this paragraph.

The contract is five rules, and the components only carry two of them:

1. **Append to the same turn.** A streamed reply keeps one id from the first token to the last; a new `key` per
   chunk makes the scroller see a new turn and the reader hear a new message.
2. **Let the content grow.** `MessageScroller` follows a growing child through a `ResizeObserver`, so no event per
   token is needed and no `scrollTo` is written by hand.
3. **Say it is busy.** Set `aria-busy` on the content while a reply streams. The scroller does not guess when a
   stream starts, and a screen reader told "busy" waits for the finished turn instead of reading every fragment.
4. **A stop is a state, not an empty turn.** The partial text stays, the turn becomes `Stopped`, and Retry
   restarts it in place. Deleting the turn on abort loses what the reader was reading.
5. **A failure keeps the turn.** The reply stays on screen with a `Status tone='danger'` and the same Retry — a
   turn that disappears on error leaves a gap where the answer was and no way to ask again.

## The work around the thread

The thread is wave H; the rest of an agent surface shipped with waves I and J, and the doc that said otherwise
was three releases out of date.

| Family | What it owns |
| --- | --- |
| `Trace` | the agent's steps — `steps`, `plan`, `reasoning`, each an item with a tone and a duration |
| `Marker` | a checkpoint on the thread: a title, a status, an optional icon |
| `Artifact` | a work product beside the thread — a file, a diff, a preview, with a header and actions |
| `Commit` | a change the agent made: hash, message, files, and the diff it touched |
| `Agent` | who is speaking: name, role, model, capabilities |
| `Attachment` | what the reader handed over, and its upload state |
| `PromptInput` | the composer: text, attachments, a send action, a stop action while streaming |
| `SpeechInput`, `AudioPlayer` | the spoken half of the same conversation |

`Guides/Canvas` takes the next step: `CanvasNode` plus React Flow documents the board the agent works on.

## What is still missing

Honestly, and short:

- **A feedback row.** Thumbs, regenerate, copy — assembled by hand from `Toolbar` and `Button` on every product.
- **Suggested prompts.** The chips under an empty composer are `Button`s today; they have no group, no wrap
  rule and no keyboard order of their own.
- **A citation model.** An answer that points at its sources has no family: today it is a list of `Link`s with no
  numbering, no hover target on the sentence, and no shared state between the two.

The per-turn actions this page used to list as missing are not missing: `Message` takes an `actions` slot, which is
where Copy and Retry sit in the `Guides/Chat` example.
