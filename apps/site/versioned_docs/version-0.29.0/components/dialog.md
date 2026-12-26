---
title: Dialog
---

# Dialog

## Dialog

## Purpose

A modal surface that interrupts the flow for a decision or a short form. It traps focus, dims the page and owns the only Escape target while open.

## Anatomy

| Part                 | RAC export              | Responsibility                                                         |
| -------------------- | ----------------------- | ---------------------------------------------------------------------- |
| `Dialog.Trigger`     | `DialogTrigger`         | owns open state; **its child must be a React Aria Button**             |
| `Dialog.Overlay`     | `Modal`                 | backdrop + focus trap; `isDismissable` allows outside click and Escape |
| `Dialog.Panel`       | `Dialog`                | the surface; children may be a function receiving `{ close }`          |
| `Dialog.Title`       | `Heading slot=title`    | becomes `aria-labelledby`                                              |
| `Dialog.Description` | `Text slot=description` | secondary copy                                                         |
| `Dialog.Close`       | `Button`                | icon close button, positioned in the corner                            |
| `hideCloseButton`    | `Dialog.Panel`          | removes the corner close; present by default                           |

## Usage

```tsx

<Dialog.Trigger>
  <Button>Rename</Button>
  <Dialog.Overlay isDismissable>
    <Dialog.Panel>
      {({ close }) => (
        <>
          <Dialog.Title>Rename project</Dialog.Title>
          <Dialog.Description>Only the display name changes.</Dialog.Description>
          <Dialog.Footer>
            <Button
              emphasis='ghost'
              onPress={close}
            >
              Cancel
            </Button>
            <Button onPress={close}>Save</Button>
          </Dialog.Footer>
        </>
      )}
    </Dialog.Panel>
  </Dialog.Overlay>
</Dialog.Trigger>;
```

<Canvas name="Playground" family="dialog" />

## Destructive confirmation

Use `role="alertdialog"` on the overlay and put the destructive button last. The first focusable element is the safe action.

<Canvas name="Destructive" family="dialog" />

## Motion

Overlay and panel animate in with `rdk-fade-in` / `rdk-dialog-in`; both are disabled under `prefers-reduced-motion`.

## Tokens

| Variable                  | Default       |
| ------------------------- | ------------- |
| `--rdk-z-index-modal`     | overlay stack |
| `--rdk-elevation-overlay` | panel shadow  |
| `--rdk-color-overlay`     | backdrop tint |
| `--rdk-glass-blur`        | backdrop blur |

## Accessibility

- Focus moves into the dialog on open and returns to the trigger on close (RAC).
- `aria-labelledby` comes from `Dialog.Title`; a dialog without a title has no accessible name.
- RAC 1.22 does not add `aria-describedby` for `Dialog.Description` — keep the description short and self-contained.

## Composition recipes

**Rename or short edit**

```tsx
<Dialog.Trigger>
  <Button>Rename</Button>
  <Dialog.Overlay isDismissable>
    <Dialog.Panel>
      {({ close }) => (
        <>
          <Dialog.Title>Rename</Dialog.Title>
          <Dialog.Footer>
            <Button onPress={close}>Save</Button>
          </Dialog.Footer>
        </>
      )}
    </Dialog.Panel>
  </Dialog.Overlay>
</Dialog.Trigger>
```

**Confirm destructive action**

```tsx
<Dialog.Overlay
  role='alertdialog'
  isDismissable
>
  <Dialog.Panel>
    {({ close }) => (
      <>
        <Dialog.Title>Delete project?</Dialog.Title>
        <Dialog.Description>This cannot be undone.</Dialog.Description>
      </>
    )}
  </Dialog.Panel>
</Dialog.Overlay>
```

**Nested form in a dialog**

```tsx
<Dialog.Panel>
  <Form.Root onSubmit={save}>
    <TextField.Root
      name='email'
      isRequired
    >
      <TextField.Label>Email</TextField.Label>
      <TextField.Control />
    </TextField.Root>
    <Form.Actions>
      <Button type='submit'>Invite</Button>
    </Form.Actions>
  </Form.Root>
</Dialog.Panel>
```

## Do / Don't

| Do                                            | Don't                                            |
| --------------------------------------------- | ------------------------------------------------ |
| Use a Dialog for decisions                    | Use it for reference content — that is a Popover |
| Use alertdialog for destructive confirmations | Rely on red text alone                           |
| Give every dialog a title                     | Open a dialog with only a description            |

## Sizes

| `size` | Width | Job |
| --- | --- | --- |
| `sm` | 400px | a confirmation, one sentence |
| `md` (default) | 480px | a short form |
| `lg` | 640px | a form with a table or rows |
| `xl` | 800px | an editor with a scrolling body |

Widths are multiplied by `--rdk-scale-space`, so compact mode stays compact, and capped at `min(100%, …)`
so a phone gets the viewport rather than a dialog with a horizontal scrollbar.

## Closing

Three ways out, and only one is on by default:

| Piece | What it does |
| --- | --- |
| corner **X** | rendered by `Dialog.Panel` unless told otherwise; 28×28, first in the tab order |
| `hideCloseButton` | removes the X — use it when the footer already carries Cancel |
| `<Dialog.Close>` | a footer action that closes; its presence also suppresses the X, so you never get two |

Two closes for one action is two things to explain; the panel picks one.

## Not yet

- **Sizes.** Width comes from a CSS variable per composition; `sm`–`xl` is not a prop.
- **Scroll modes.** The panel scrolls as one block; there is no body-versus-panel scroll choice.
- **Full screen.** Use the `sheet` family for edge-anchored surfaces.

## Related

Components/Popover · Components/Sheet (next) · Components/AlertDialog (guides/feedback)
