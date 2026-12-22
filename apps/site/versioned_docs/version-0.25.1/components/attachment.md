---
title: Attachment
---

# Attachment

One file as a chip: what it is, how heavy, and where the upload got to.

<Canvas name="Playground" family="attachment" />
<!-- controls: Playground -->

## It draws, it does not upload

`state` is the app's, not the component's: `idle` when the file is picked, `uploading` while bytes go up,
`processing` while the server works, `done`, `error`. The request, the progress events and the storage are
all outside; `Attachment` shows what you tell it.

## The state is a word, not a shimmer

`data-state` changes the look — a dashed edge for `idle`, a breathing name while busy, a danger edge and ink
for `error` — and the *word* in `meta` is what a screen reader announces. Pass `Uploading · 64%` rather than
letting the component imply it.

## Names

The remove button is named `Remove <file>`, and while uploading `Cancel uploading <file>`: a row of five
chips must not be five buttons called "Remove".

## Sizes

`sm` beside message text, `md` in a composer. The name truncates; the size never does.
