---
title: Button
---

<!-- controls: Playground -->

# Button

## Purpose

Triggers an action. It is not a link: navigation belongs to the `Link` family, which renders an anchor with
correct semantics and modifier-key behaviour. Use a Button when the result happens on this page.

## Anatomy

A single element — `Button` wraps RAC's `Button`. Everything inside is your content:

| Part     | Element              | Notes                                                                        |
| -------- | -------------------- | ---------------------------------------------------------------------------- |
| root     | `<button>`           | carries `data-emphasis`, `data-tone`, `data-size` and RAC's state attributes |
| `__icon` | `<span aria-hidden>` | only when `startIcon` / `endIcon` is passed                                  |

## Usage

```tsx

<Button onPress={save}>Save</Button>;
```

<Canvas name="Playground" family="button" />

## Emphasis and tone

Emphasis is loudness, tone is meaning. Every cell below is a step recipe over the 12-step scale — no
component invents a colour.

<Canvas name="EmphasisMatrix" family="button" />

Remove the colour and the ladder must still read as a hierarchy: solid is a filled block, soft is a tinted
block, surface has a border, outline has only a border, ghost is text. That is what this next canvas proves.

Soft walks two steps of its own ramp — 5 into 3, where the fill token sits — instead of laying neutral
ink over the tint. Ink over a pale fill carries a third of the chroma the hue has at that lightness
(0.0225 against 0.0787 on accent), which is why a soft accent button used to read grey rather than deep.

<Canvas name="EmphasisMatrixGreyscale" family="button" />

## Icon-only

`isIconOnly` squares the box to the control height, so a lone icon lines up with the text buttons beside
it at every size; `shape='circle'` keeps the same box with a full radius. An icon-only button needs
`aria-label` — its child is decorative, and a button with no accessible name is announced as "button".

The child goes into the **icon slot**, not the label box: the label carries the control's line-height, and an inline SVG
sits on that line's baseline, so an icon routed through the label is drawn about 2px above the centre of a 28px square — the
"the icon looks off" bug. The slot has no line box (`line-height: 0`) and the SVG is `display: block`, so the ink is
centred by geometry rather than by the font.

Pass an icon from `@patricktabar/redrick-react/icons`, not a character. A glyph's ink box is not its layout box — `⋯`
measures 0.9px below the centre of the same square, whatever the container does.

<Canvas name="IconOnly" family="button" />

## Pending

`isPending` keeps the box and drops the content: the spinner replaces the label **and** the icons,
while the label stays in the DOM as an invisible measuring stick so the button does not resize while
it works. React Aria keeps it focusable and announces the pending state, so the control is never
silently disabled.

```tsx
<Button isPending>Saving…</Button>
```

The fill does not change: a button that turns grey while working is indistinguishable from a disabled
one, and the user cannot tell whether it will come back.

<Canvas name="Pending" family="button" />

## Gradient fill

`emphasis='gradient'` is a glass capsule: the tone at step 9 under a hair of black at the top, a rim that
is itself a gradient (bright top-left, gone at mid-run, bright bottom-right, painted in the 1px border box
with `background-clip: border-box`), a glow inside the bottom edge and a breath of a neighbouring family
at the top right — accent into warning, danger into warning, success into info, warning into danger, info
into accent, neutral into a lighter neutral. The neighbour stays warm on purpose: accent into info gave a
blue corner on a red capsule that read as a foreign colour rather than as depth.

Ink flips by scheme — white in light, near-black in dark — because `--rdk-gradient-on` is `neutral-1`.
Step 9 is the lightest stop available: white ink on step 8 measures 4.04:1 and on step 7 2.69:1.
Measured on the rendered sheet at 2×, white on the capsule floor never drops below 6.3:1 (accent 6.83,
neutral 6.34, danger 10.79) and dark-scheme ink clears 5.5:1 on every tone.

The button does not use `data-rdk-gradient` to do it. That attribute means a decorative wash on a
surface (`accent | aurora | mesh | scrim`), and a button carrying `data-rdk-gradient='accent'` matched
both rules at once.

```tsx
<Button emphasis='gradient'>Upgrade plan</Button>
```

Use it once per screen, on the primary action that closes a flow. Two gradient buttons side by side
are two primary actions, which is no primary action.

<Canvas name="Gradient" family="button" />

## Alignment

`align?: 'center' | 'start'` — aligns the label and icon inside the box; `start` is for block buttons and menu triggers.

## Sizes

| Size | Height | Where                                              |
| ---- | ------ | -------------------------------------------------- |
| `xs` | 24px   | dense rows, toolbars, a chip-sized action          |
| `sm` | 28px   | secondary actions in a card header                 |
| `md` | 32px   | the default; lines up with every single-line field |
| `lg` | 40px   | a form's submit, a page header                     |
| `xl` | 48px   | one action on an otherwise empty page              |

All multiplied by `--rdk-scale-space`, so density changes stay consistent. Fields stop at `lg`: a 24px
text field is not dense, it is untypeable — so `xs` and `xl` exist on buttons and actions, not on inputs.
Font roles follow: `label` → `control` → `body`.

<Canvas name="Sizes" family="button" />

## States

| State         | Attribute            | Result                                                               |
| ------------- | -------------------- | -------------------------------------------------------------------- |
| hover         | `data-hovered`       | `bg-hover` (one step on the same scale)                              |
| pressed       | `data-pressed`       | 1px translate, still same colour                                     |
| focus-visible | `data-focus-visible` | 2px ring, `--rdk-color-focus-ring`, 2px offset                       |
| disabled      | `data-disabled`      | 50% opacity, no pointer events                                       |
| pending       | `data-pending`       | RAC's pending state; keep the label, replace the icon with a spinner |

<Canvas name="States" family="button" />

## Tokens

| Variable                 | Default                    | Maps to                          |
| ------------------------ | -------------------------- | -------------------------------- |
| `--rdk-button-bg`        | `--rdk-t-fill`             | tone solid (step 9)              |
| `--rdk-button-bg-hover`  | `--rdk-t-fill-hover`       | tone step 10                     |
| `--rdk-button-fg`        | `--rdk-t-on-fill`          | contrast-checked on step 9       |
| `--rdk-button-border`    | `transparent`              | tone border (step 7) for outline |
| `--rdk-button-radius`    | `--rdk-radius-control`     | theme `radiusScale`              |
| `--rdk-button-height`    | `32px × --rdk-scale-space` | density                          |
| `--rdk-button-padding-x` | `--rdk-space-control-x`    | —                                |
| `--rdk-button-font-size` | `--rdk-font-size-control`  | type role                        |

## Accessibility

- Renders a real `<button type="button">`; Enter and Space both press it.
- The accessible name comes from the label; icon-only usage must pass `aria-label`.
- Focus ring is drawn by CSS on `:focus-visible` only, so pointer users don't see it.
- Disabled buttons are removed from the tab order and never fire `onPress` (RAC handles this).
- Contrast: `tone.on-solid` is computed per theme with a 4.5:1 target, so a light accent in dark mode does not
  inherit white text.

## Composition recipes

**Form footer** — one solid action, everything else steps down:

<Canvas name="InContext" family="button" />

```tsx
<div
  role='group'
  aria-label='Form footer'
  style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}
>
  <Button emphasis='ghost'>Cancel</Button>
  <Button emphasis='outline'>Save draft</Button>
  <Button>Publish</Button>
</div>
```

**Destructive confirmation** — danger tone, never a red background on the safe action:

```tsx
<Button emphasis="ghost">Keep project</Button>
<Button tone="danger">Delete project</Button>
```

**Toolbar of icon actions** — ghost + icon, labels via `aria-label`:

```tsx
<Button emphasis="ghost" aria-label="Duplicate" startIcon={<CopyIcon />} />
<Button emphasis="ghost" aria-label="Archive" startIcon={<ArchiveIcon />} />
```

## Do / Don't

| Do                                                | Don't                                          |
| ------------------------------------------------- | ---------------------------------------------- |
| One `solid` accent action per view                | Two competing primary buttons                  |
| Use `outline` for the secondary action next to it | Use `ghost` on top of an image                 |
| Keep the label in pending state                   | Replace the label with a spinner (layout jump) |
| Use `tone="danger"` for destructive actions       | Use a red solid for "Continue"                 |
| Reach for `Link` when the result is a navigation  | Put `href` on `Button`                         |

## Not yet

- **Icon-only shape.** Sizing supports an icon-only button; a circle or square shape variant is not a
  prop yet.
- **Gradient text.** Buttons take a gradient fill; a gradient _label_ inside a button does not exist
  and should not: the text sits on a coloured fill.
- **Split button.** An action with a menu attached is composed from `Button` and `Menu.Trigger`
  today, with no shared part.

`href` is deliberately absent: navigate with `Link`, style it as a button.

## Related

`Link` · `IconButton` (planned) · Foundations/Appearance · Foundations/Color
