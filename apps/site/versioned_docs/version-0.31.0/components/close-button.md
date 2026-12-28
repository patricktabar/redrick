---
title: CloseButton
---

# CloseButton

The one dismiss control in the system. A dialog corner, a dismissible tag, a banner, a toast and a
sheet all need the same thing: a real button, named for a screen reader, with a hit area larger than
its glyph. They all render this component, which is why dismissal behaves identically everywhere.

## Purpose

Five families used to grow their own `×`. They disagreed on the glyph size (16 vs 20px), on whether
the hit area was 24 or 28px, and on whether the label said "Close" or nothing at all. One part
removes the disagreement: the geometry lives in one stylesheet, the name in one default.

## Anatomy

```
<CloseButton>
├─ button           28×28 hit area (size md), 13px inset from the surface edge
└─ IconX            12px glyph, currentColor
```

## Usage

```tsx

<CloseButton onPress={close} />
<CloseButton label='Dismiss notification' size='sm' />
<CloseButton variant='solid' label='Close image' />
```

`label` becomes the accessible name. Leave the default only when there is a single dismiss on the
screen; with several, say which one it closes.

## Variants

| Variant | Surface | Notes                                                        |
| ------- | ------- | ------------------------------------------------------------ |
| `ghost` | any     | `fg-muted` ink that moves to `fg-default` on hover           |
| `solid` | image previews, busy backgrounds | filled disc with a contrasting glyph, for surfaces where a bare cross disappears |

## Ink

The glyph takes `--rdk-close-ink` from whatever hosts it, falling back to `fg-muted`. A toast sets it
to its own tone ink, so the X belongs to the notification instead of floating grey on top of it; a
dialog leaves the default, because there the X belongs to the page chrome.

```css
.rdk-toast__close { --rdk-close-ink: var(--rdk-toast-ink, var(--rdk-color-fg-muted)); }
```

## Sizes

`sm` 20px, `md` 28px (the height of a small control), `lg` 32px. The size is the hit area, not the
icon — the glyph scales with the font.

`sm` is 20px, below the 24×24 minimum in WCAG 2.2: use it only where the neighbouring control
supplies the target area (inside a tag, at the end of a field). A standalone dismiss — a dialog
corner, an image preview — uses `md` or `lg`.

## Accessibility

- It is a `button`, not an icon: it takes focus, answers Enter and Space, and carries
  `aria-label`.
- The visible glyph is decorative; the name is the label.
- Focus uses the shared focus ring, which is drawn outside the 28px box so it never gets clipped by
  the surface it sits on.

## Do / Don't

| Do                                             | Don't                                              |
| ---------------------------------------------- | -------------------------------------------------- |
| Use it for every dismissible surface           | Draw your own `×` with a text glyph or an SVG sprite |
| Give a specific `label` when several exist     | Rely on the visual position to identify it          |
| Keep the 28px hit area over image previews     | Shrink it to the glyph to make it "less busy"       |

## Not yet

- **Tooltip on hover.** The button is name-only; a tooltip is the caller's decision.

## Related

Components/Dialog · Components/Sheet · Components/TagGroup · Components/Banner · Components/Toast
