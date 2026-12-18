---
title: Toast
---

# Toast

## Toast

## Purpose

A transient confirmation that floats above the page and disappears. A Banner is in-flow and persistent; a Dialog demands a decision. Use a toast only when the user does not need to act.

## Anatomy

| Part                                | RAC export             | Responsibility                                                 |
| ----------------------------------- | ---------------------- | -------------------------------------------------------------- |
| `Toast`                             | `UNSTABLE_ToastRegion` | fixed region rendering the queue; mount once                   |
| `ToastQueue`                        | `UNSTABLE_ToastQueue`  | `add(content, { timeout })`; `maxVisibleToasts` caps the stack |
| `__content / .Title / .Description` | `ToastContent / Text`  | body copy                                                      |
| `__close`                           | `Button slot=close`    | dismisses the toast                                            |

## Usage

```tsx

const queue = new ToastQueue({ maxVisibleToasts: 3 });

export function App() {
  return (
    <>
      <Toast queue={queue} />
      <button onClick={() => queue.add({ title: 'Saved', tone: 'success' }, { timeout: 4000 })}>Save</button>
    </>
  );
}
```

<Canvas name="Playground" family="toast" />

## One store, owned by the app

`createToaster` gives you a queue, a region and short call sites — without a hidden global:

```tsx
// toaster.ts (your module, created once)
export const toaster = createToaster({ timeout: 5000, maxVisible: 3 });

// App.tsx
<toaster.View />

// anywhere, including non-React code
toaster.success('Invoice paid');
toaster.error('Card declined', 'Use another method');
```

It also exposes `show(content)`, `info`, `warning`, `dismiss(key)` and `dismissAll()`, plus the raw
`queue` for anything the helpers do not cover.

Why not a singleton exported by the package: shared state between server requests, state that leaks
between tests, and the wrong region when two apps or two themes share a page. The app creates the
toaster; the design system only gives it a shape. Mounting the same queue in two regions logs a
warning in development — that is a double announcement, not a layout bug.

Two independent toasters are fine — separate queue, separate region, separate policy (this one lives
5s, that one 8s):

<Canvas name="Toaster" family="toast" />

## Actions and undo

One action per toast, typed — a notification is a sentence with a verb:

```tsx
showToast(queue, {
  title: 'Deleted 1 invoice',
  tone: 'danger',
  action: { label: 'Undo', onAction: () => restore() },
});
```

Acting dismisses the toast; the action is not a second close button, it is the exit that also does
something. `showToast` applies the system timeout (5s) so the number lives in one place; pass
`{ timeout: 8000 }` for a longer read, or `{ timeout: null }` for a toast that waits for the user.

`hideCloseButton` on `<Toast>` leaves the action as the only exit. Use it for decisions — "new
version, reload" — never for news: a notification you cannot dismiss is a notification that traps
someone who does not want to act.

<Canvas name="Undo" family="toast" />

## With a timeout

`timeout` in milliseconds; omit it for a toast the user must dismiss.

<Canvas name="WithTimeout" family="toast" />

## Tokens

| Variable                  | Default                |
| ------------------------- | ---------------------- |
| `--rdk-toast__region`     | fixed offset and width |
| `--rdk-z-index-toast`     | top of the stack       |
| `--rdk-elevation-overlay` | shadow                 |

## Accessibility

- The region is a labelled live region; toasts are announced once, politely.
- Hovering or focusing the region pauses auto-dismiss — RAC handles the timer.
- Actions inside a toast are optional and must also be reachable elsewhere.

## Composition recipes

**Save confirmation**

````tsx
queue.add({ title: 'Saved', tone: 'success' }, { timeout: 4000 })```

**Undo affordance**

```tsx
queue.add({ title: 'Moved to trash', description: 'Undo in the inbox' })```

**Failure that needs action**

```tsx
queue.add({ title: 'Upload failed', tone: 'danger' })```

## Do / Don't

| Do | Don't |
| --- | --- |
| Mount the region once | Mount it per page |
| Keep the message one line | Put a paragraph in a toast |
| Use it for confirmations | Use it for errors the user must fix — that is a Banner |

## Glass

`variant='glass'` makes the toast translucent over the tone: the fill is the tone's subtle colour at
46% with `backdrop-filter: blur(24px) saturate(1.5)`, and the description switches to full ink
because there is no opaque floor under it. Use it when the toast floats over content the reader
should still sense — a canvas, a document, a video. Keep solid for application chrome.

```tsx
<Toast
  queue={queue}
  variant='glass'
/>
```

## Not yet

- **Promise toasts.** A toast that moves from loading to success or error is not modelled: open the
  loading toast, then `queue.close(key)` and open the result, which announces twice.
- **Pause on hover.** Timers keep running while the pointer is inside the stack. The stack unfolds
  on hover, but a toast will still dismiss under the pointer.
- **Placement.** The region is fixed to the bottom end; the other five corners are a CSS change, not
  a prop.

## Related

Components/Banner · Components/Dialog · guides/feedback
````
