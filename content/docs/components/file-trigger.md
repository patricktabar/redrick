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

<!-- canvas: Playground -->

## With a drop zone

The drop zone is focusable and opens the picker on Enter or click.

<!-- canvas: DropZoneStory -->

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
