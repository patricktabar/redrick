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
for `error` — and the _word_ in `meta` is what a screen reader announces. Pass `Uploading · 64%` rather than
letting the component imply it.

## Names

The remove button is named `Remove <file>`, and while uploading `Cancel uploading <file>`: a row of five
chips must not be five buttons called "Remove".

## Retry

`onRetry` adds the recovery action to a failed row: a button named `Retry <file>`, beside `Remove <file>`.
It renders only in `error`, and only when `onRetry` is passed.

Pressing it — click, Enter or Space — calls `onRetry`. When the row moves back to `uploading`, the retry
button becomes the cancel action (`Cancel uploading <file>`) in the same slot, so keyboard focus stays on
the button instead of dropping to the document. Pass `onCancel` to keep that cancel action; without it the
row has no cancel button while it uploads.

<Canvas name="States" family="attachment" />

## Sizes

`sm` beside message text, `md` in a composer. The name truncates; the size never does.

## Queue recipe

Compose `DropZone` or `FileTrigger` (from `/file-trigger`) with a list of `Attachment` rows. The app owns
the queue: it appends a row for each picked or dropped file, advances `state` and the `meta` line from the
upload's own progress events, retries a failed request and removes the row when the user asks. No new
family or dependency is involved — `Attachment` is the row, `DropZone` and `FileTrigger` are the pickers.

<Canvas name="Queue" family="attachment" />

```tsx
import { useState } from 'react';
import { Attachment } from '@patricktabar/redrick-react/attachment';
import { Button } from '@patricktabar/redrick-react/button';
import { DropZone, FileTrigger } from '@patricktabar/redrick-react/file-trigger';

type Item = {
  id: string;
  file: File;
  state: 'uploading' | 'processing' | 'error' | 'done';
  progress: number;
};

function UploadQueue() {
  const [items, setItems] = useState<Item[]>([]);

  const add = (files: FileList | File[] | null) => {
    if (!files) return;
    setItems((current) => [
      ...current,
      ...Array.from(files).map((file) => ({
        id: crypto.randomUUID(),
        file,
        state: 'uploading' as const,
        progress: 0,
      })),
    ]);
  };

  return (
    <>
      <DropZone.Root
        onDrop={async (event) => {
          const files = await Promise.all(
            event.items.filter((item) => item.kind === 'file').map((item) => item.getFile()),
          );
          add(files);
        }}
      >
        <DropZone.Label>Drop files to upload</DropZone.Label>
        <FileTrigger
          allowsMultiple
          onSelect={add}
        >
          <Button
            emphasis='outline'
            size='sm'
          >
            Browse files
          </Button>
        </FileTrigger>
      </DropZone.Root>

      {items.map((item) => (
        <Attachment
          key={item.id}
          name={item.file.name}
          state={item.state}
          meta={
            item.state === 'uploading'
              ? `Uploading · ${item.progress}%`
              : item.state === 'processing'
                ? 'Processing…'
                : item.state === 'error'
                  ? 'Upload failed'
                  : undefined
          }
          onRetry={() => restartUpload(item.id)}
          onCancel={() => cancelUpload(item.id)}
          onRemove={() => remove(item.id)}
        />
      ))}
    </>
  );
}
```

`restartUpload`, `cancelUpload` and `remove` belong to the app: the component never starts a request. On
retry, set the row back to `uploading` and reset its progress; the retry button becomes Cancel and keeps
focus. On cancel, either remove the row or return it to `idle` for a later send.

## Accessibility

- Remove, cancel and retry all name the file: `Remove <file>`, `Cancel uploading <file>`, `Retry <file>`.
- The state is written in `meta`; `data-state` is colour, not an announcement.
- Retry and remove are native buttons: Enter and Space activate them, and the focus ring is drawn through
  `data-rdk-focus`.
- Focus survives a retry: the retry button turns into cancel in place, so a keyboard user is not returned to
  the top of the page while the upload restarts.
