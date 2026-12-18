---
title: Sheet
---

# Sheet

## Sheet

## Purpose

A modal panel anchored to a screen edge. Use it for secondary flows that benefit from the page staying visible: filters, detail previews, short editors. For a decision in the middle of the screen use Dialog.

## Anatomy

| Part                             | RAC export              | Responsibility                                |
| -------------------------------- | ----------------------- | --------------------------------------------- | ---- | ------ |
| `Sheet.Trigger`                  | `DialogTrigger`         | open state; child must be a React Aria Button |
| `Sheet.Overlay`                  | `Modal`                 | backdrop, focus trap, `side` = right          | left | bottom |
| `Sheet.Panel`                    | `Dialog`                | the sliding surface                           |
| `Sheet.Header / .Title / .Close` | `Heading / Button`      | title and dismiss affordance                  |
| `Sheet.Description`              | `Text slot=description` | supporting copy                               |
| `Sheet.Footer`                   | `—`                     | action row pinned to the bottom               |

## Usage

```tsx

<Sheet.Trigger>
  <Button>Open filters</Button>
  <Sheet.Overlay
    isDismissable
    side='right'
  >
    <Sheet.Panel>
      {({ close }) => (
        <>
          <Sheet.Header>
            <Sheet.Title>Filters</Sheet.Title>
            <Sheet.Close
              aria-label='Close'
              onPress={close}
            >
              ×
            </Sheet.Close>
          </Sheet.Header>
        </>
      )}
    </Sheet.Panel>
  </Sheet.Overlay>
</Sheet.Trigger>;
```

<Canvas name="Playground" family="sheet" />

## Bottom sheet

On narrow screens a bottom sheet keeps the primary action within thumb reach.

<Canvas name="Bottom" family="sheet" />

## Tokens

| Variable                  | Default                |
| ------------------------- | ---------------------- |
| `--rdk-sheet__panel`      | width, padding, border |
| `--rdk-z-index-modal`     | stacking               |
| `--rdk-elevation-overlay` | shadow                 |

## Accessibility

- Modal semantics: focus is trapped, Escape closes, the trigger regains focus on close.
- The panel slides from `data-side`; all three animations are disabled under `prefers-reduced-motion`.
- A sheet needs a title (`Sheet.Title`) to have an accessible name.

## Composition recipes

**Filter panel**

````tsx
<Sheet.Overlay side="right" isDismissable>…</Sheet.Overlay>```

**Mobile share menu**

```tsx
<Sheet.Overlay side="bottom">…</Sheet.Overlay>```

**Detail preview**

```tsx
<Sheet.Overlay side="right">
  <Sheet.Panel><Sheet.Title>INV-1042</Sheet.Title></Sheet.Panel>
</Sheet.Overlay>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use it for secondary flows | Use it for the primary task on desktop |
| Keep the footer actions visible | Push actions below the fold |
| Pick the edge that matches the context | Always slide from the right |

## Related

Components/Dialog · Components/Popover · guides/layout
````
