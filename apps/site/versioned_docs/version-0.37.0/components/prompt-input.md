---
title: PromptInput
---

# PromptInput

The composer: a field that sends on Enter, breaks on Shift+Enter, and turns its button into Stop while the
agent is writing.

<Canvas name="Playground" family="prompt-input" />
<!-- controls: Playground -->

## Enter sends — and that is why it is its own component

In a comment box, Enter adds a line and a button sends. In a chat, Enter sends and Shift+Enter adds a line.
The two behaviours are not a prop of one component: they are two components with different expectations,
which is why `PromptInput` exists next to `TextArea`.

While an IME is composing, Enter is left to the browser — otherwise a Japanese or Chinese user sends a
half-finished word.

## Growth

The field grows with the text up to `maxRows` (8 by default) and then scrolls. A composer that grows without
a limit eats the thread it sits under. `rows` sets how many lines it shows before it has to grow — 1 by
default; `rows={3}` opens the composer three lines tall and `maxRows` is still the ceiling.

One line is 30px: a 24px line box and 3px of padding above and below, the height of the send button, so the
arrow and the text share a centre line. With a 6px padding the button bottom-aligned 3px below the text.

## Busy

`isBusy` swaps the send arrow for a square Stop and disables sending. The square is deliberate: the shape
says what the press does, without reading the label.

## Slots

| Slot          | Where it goes                                           |
| ------------- | ------------------------------------------------------- |
| `attachments` | a wrapping row above the field — use `Attachment` chips |
| `children`    | icon actions beside Send: attach, model picker, tools   |
| `label`       | the field's accessible name; the placeholder is not one |

## Not yet

- **Command menu** (`/` for tools, `@` for files). It is a popover over the field, not part of this contract.
- **Voice input.** `SpeechInput` is a separate family in wave J.

## Labels

| key           | default                            | what it is                                                                                                                                  |
| ------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `labels.send` | `Send message`                     | the send button's accessible name                                                                                                           |
| `labels.stop` | `Stop generating`                  | the stop button's accessible name                                                                                                           |
| `labels.hint` | the `Enter` / `Shift + Enter` line | the sentence under the field — a `ReactNode`, because the `<kbd>` markup is not the same shape in every language. `false` removes the line. |
| `placeholder` | `Ask anything…`                    | the field's placeholder — a prop of its own, since it is visible copy                                                                       |
| `label`       | `Message`                          | the field's accessible name                                                                                                                 |

## Shape and surface

`PromptInput` takes `shape='rounded' | 'pill'` and `surface='solid' | 'glass'`. The field surface (the
box holding the textarea and actions) paints the shared sheen, the pill corner and the glass fill; the
send button is already a pill. Glass keeps solid ink on the text and placeholder, a visible focus ring
and the `--rdk-color-bg-surface` fallback.

<Canvas name="ShapeAndSurface" family="prompt-input" />

| Attribute      | Values                       | Where                   |
| -------------- | ---------------------------- | ----------------------- |
| `data-shape`   | `rounded` (default) · `pill` | `PromptInput` form root |
| `data-surface` | `solid` (default) · `glass`  | `PromptInput` form root |
