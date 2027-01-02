---
title: SidePeek
---

# SidePeek

A non-modal, resizable right-side detail peek over the current view, with a header mode switch between
side peek, center peek and full page.

<Canvas name="Playground" family="side-peek" />

## Parts

| Part                 | Job                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------ |
| `SidePeek.Root`      | open state, active item, mode, width, labels; wraps the current view                  |
| `SidePeek.Trigger`   | a `Button` that opens the peek for an `itemKey` and remembers itself for focus return |
| `SidePeek.Panel`     | the current surface: non-modal side drawer, modal Dialog, or Page                    |
| `SidePeek.ModeSwitch` | the header's side / center / full switch (rendered by `Panel` by default)            |

## Mode switch

`side` is a non-modal right-side drawer over the current view. `center` is the existing modal `Dialog`.
`full` is the `Page` shell in a full-screen state — a consumer that owns routing can drive `mode` itself.
Switching mode preserves the active item (`itemKey` / `activeItem`) and the content scroll position; the
list underneath is never unmounted, so its scroll position survives too.

<Canvas name="Center" family="side-peek" />
<Canvas name="Full" family="side-peek" />

## Focus and dismissal rules

- **Side peek does not trap focus.** It is `role="dialog"` with `aria-modal="false"`: the list remains
  clickable, Tab can leave the panel, and no `aria-hidden` is put on the page behind it.
- **Escape closes side peek** and returns focus to the triggering item. Center peek and the narrow Sheet
  close on Escape through their modal behaviour; focus still returns to the trigger.
- **Outside pointer down does not close side peek** — choosing another row while the peek is open is how you
  browse. Center peek and the narrow Sheet are modal, so their scrim dismisses them on an outside click.
- **Full page is a page state**, not a dismissable overlay: close it from the header close button or switch
  mode back; Escape is left to the page.
- **Focus returns to the triggering item** after the peek closes from the close button, Escape or a modal
  dismissal.

## Resizing

The left edge of the side peek is a real `separator` sharing SplitView's behaviour: a 9px hit area, a 1px
rule, `aria-valuenow` in percent, and pointer drag plus keyboard steps.

| Key                       | Step          |
| ------------------------- | ------------- |
| `ArrowLeft` / `ArrowRight` | 2% (the right-docked panel grows on Left) |
| with `Shift`              | 10%           |
| `Home` / `End`            | `min` / `max` |
| double click              | back to `defaultWidth` |

`min` and `max` are percentages of the viewport (`24` and `72` by default), and `width` is uncontrolled with
`defaultWidth` or controlled with `width` / `onWidthChange`.

## Narrow screens

Below 768px (`narrowBelow`) side peek and center peek fall back to the modal `Sheet` from the right edge —
the drawer is no longer resizable there — while `full` stays the `Page` shell. The fallback is a viewport
decision (`useMediaQuery`), not a container query, because the overlay is fixed to the viewport.

## Tokens

| Variable                | Default                          |
| ----------------------- | -------------------------------- |
| `--rdk-side-peek-width` | inline width of the side surface |
| `--rdk-z-index-overlay` | non-modal stacking               |
| `--rdk-elevation-overlay` | panel shadow                   |

## Accessibility

- The panel is a labelled `dialog` named by its header title (`aria-labelledby`).
- The header actions, mode switch and close button are real buttons; the mode switch is a `group` of
  `ToggleButton`s with `aria-pressed`.
- The resize separator is focusable, announces its min/max/now in percent, and is keyboard-operable.

## Related

Components/Sheet · Components/Dialog · Components/Page · Components/SplitView
