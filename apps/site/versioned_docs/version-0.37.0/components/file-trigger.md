---
title: FileTrigger
---

# FileTrigger

## FileTrigger

## Purpose

Opens the operating system's file picker from any element you like, and accepts drops on a region. The component is behaviour only: the button is yours, so it can be a Button, a Link or a whole card.

## Anatomy

| Part             | RAC export        | Responsibility                                                    |
| ---------------- | ----------------- | ----------------------------------------------------------------- |
| `FileTrigger`    | `FileTrigger`     | picker trigger; `acceptedFileTypes`, `allowsMultiple`, `onSelect` |
| `FileInput`      | native `<input>`  | the field: `name`, `accept`, `multiple`, `id`, `aria-describedby` |
| `DropZone.Root`  | `DropZone`        | a region that accepts drops, with `onDrop`                        |
| `DropZone.Label` | `Text slot=label` | the always-visible instruction                                    |

## Usage

```tsx

<FileTrigger
  acceptedFileTypes={['image/*']}
  allowsMultiple
  onSelect={upload}
>
  <Button>Choose images</Button>
</FileTrigger>;
```

<Canvas name="Playground" family="file-trigger" />

## With a drop zone

The drop zone is focusable and opens the picker on Enter or click.

<Canvas name="DropZoneStory" family="file-trigger" />

## Tokens

| Variable                   | Default                        |
| -------------------------- | ------------------------------ |
| `--rdk-dropzone`           | dashed border, padding, radius |
| `--rdk-tone-accent-subtle` | drag-over fill                 |

## Accessibility

- The trigger element keeps its own button semantics; the file input is hidden and labelled.
- `acceptedFileTypes` filters the picker but must be validated again on the server.
- A drop zone needs `onDrop` to do anything — the visual state alone is not the feature.

## Composition recipes

**Avatar upload**

````tsx
<FileTrigger acceptedFileTypes={['image/*']} onSelect={setAvatar}>
  <Button>Change photo</Button>
</FileTrigger>```

**Bulk import**

```tsx
<FileTrigger allowsMultiple acceptedFileTypes={['.csv']} onSelect={importRows}>…</FileTrigger>```

**Drop zone with fallback**

```tsx
<DropZone.Root onDrop={handle}><DropZone.Label>Drop here</DropZone.Label></DropZone.Root>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Say what is accepted | Let the picker accept everything |
| Keep a visible browse button | Rely on drag and drop alone |
| Validate on the server too | Trust the client filter |

## Related

Components/Button · Components/ProgressBar · guides/forms
````

## FileInput, when the file has to be submitted

`FileTrigger` opens the picker and owns no `name`, so it cannot be the file input of a form that posts a file. `FileInput` is that field: a native `<input type="file">`, hidden from the eye but present in the tab order and in the submitted data, wrapped in a label whose drawn area is also the drop target.

```tsx
<FileInput label='Import a quote' name='file' accept='.csv,.xlsx'>
  <strong>Drop a CSV here</strong>
  <span>or click to choose one</span>
</FileInput>
```

What it guarantees, and why each one is there:

- **`name` submits.** The input is the form control; nothing is assembled in JavaScript.
- **Focus is visible.** The area draws the focus ring through `:focus-visible` on the input, because the input itself is clipped to a pixel.
- **A drop is a pick.** Dropped files are assigned to `input.files`, so the rest of the form cannot tell the difference.
- **The area is the label.** Clicking it opens the picker without a second button, and the accessible name comes from `label`.

## Upload queue recipe

`DropZone` and `FileTrigger` pick or accept files; [`Attachment`](/docs/components/attachment) draws each
row. The queue itself is composition — an array in app state, one `Attachment` per file, with its `state`,
progress text and `onRetry` / `onCancel` / `onRemove` callbacks:

```tsx
const [items, setItems] = useState<QueueItem[]>([]);

<DropZone.Root
  onDrop={async (event) => {
    const files = await Promise.all(event.items.filter((item) => item.kind === 'file').map((item) => item.getFile()));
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
</DropZone.Root>;

{
  items.map((item) => (
    <Attachment
      key={item.id}
      name={item.name}
      state={item.state}
      meta={item.state === 'uploading' ? `Uploading · ${item.progress}%` : undefined}
      onRetry={() => restart(item.id)}
      onCancel={() => cancel(item.id)}
      onRemove={() => remove(item.id)}
    />
  ));
}
```

The full recipe, with mixed states, progress, retry and removal, lives on the
[Attachment page](/docs/components/attachment).
