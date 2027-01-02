---
title: Typography
---

# Typography

## Purpose

Renders text in a named role from the Material 3 scale. Roles carry size, line-height, weight, tracking and
family together — never set `font-size` alone in a component, or you inherit another role's leading.

`Heading` exists separately because document structure and visual size are different decisions.

## Anatomy

| Part      | Element             | Notes                                                              |
| --------- | ------------------- | ------------------------------------------------------------------ |
| `Heading` | `<h1>`…`<h6>`       | `level` sets the element, `size` overrides the visual role         |
| `Text`    | `<span>` by default | `as` accepts `span` `p` `div` `label` `strong` `em` `small` `code` |

Both publish `data-role` (the M3 role) and `data-tone` (colour intent).

## Usage

```tsx

<Heading level={1}>Billing</Heading>
<Text size="body-md" tone="muted">Invoices from the last 30 days.</Text>
<Text size="title-lg" numeric>€ 1,248.00</Text>;
```

<Canvas name="Playground" family="typography" />

## Roles

Sixteen roles: five M3 families × three sizes, plus `code`. Sizes are `rem`, line-heights unitless, tracking
in `em` — so a consumer changing the root size or the family keeps the rhythm.

<Canvas name="Roles" family="typography" />

## Heading levels

`level` is the document outline; `size` is the look. Skipping a level to get a smaller heading breaks screen
reader navigation — pass `size` instead.

<Canvas name="HeadingLevels" family="typography" />

## Tone

Tone is meaning: `muted` for secondary prose, `accent` for inline emphasis, `danger` for errors. `support` is
the secondary ink between `default` and `muted`: a label or title that is quieter than the primary text but
does not state a condition. It never changes size or weight.

<Canvas name="Tones" family="typography" />

## Gradient headings

`data-rdk-gradient-text` clips a two-stop gradient to the glyphs. The stops come from
`--rdk-gradient-text-accent-{from,to}`, which start at step 11 rather than 9: a fill can be lighter
than a text colour because it carries no glyph edges.

```tsx
<h1 data-rdk-gradient-text style={{ fontSize: '2.5rem' }}>Ship without the ceremony</h1>
```

Large type only. At body sizes the gradient becomes a shimmer along the x-height and the words stop
being words.

<Canvas name="GradientHeading" family="typography" />

## Matching the role to the content

The role is chosen by what the text *is*, not by how big you want it. Four questions decide it:

1. **Is it a name or a sentence?** A name is a title role; a sentence is a body role. A title that runs
   three lines is a body paragraph that has been given a bigger size.
2. **Does the user read it once or scan it?** Scanned text (table cells, descriptions, metadata) takes
   `body-sm`; read text takes `body`.
3. **Is it an identifier or a figure?** Identifiers and code take `code`; figures take `metric` at the
   headline and `tabular-nums` in columns. Prose never takes either.
4. **Does it label something?** Then it is `label` (controls) or `label-sm` (table headers, captions), and
   it is never the largest thing on the surface it labels.

| Content | Role | Why |
| --- | --- | --- |
| Page name | `title-lg` | one per page, the thing the URL is about |
| Section group | `title-sm` | a heading inside the page, not a second title |
| Card or plan name | `title-md` | a title for a block, not for the page |
| Headline figure | `metric` | one number per surface earns the size |
| Column of figures | `body-sm` + `tabular-nums` | digits align, the row keeps its rhythm |
| Control label | `label` | fixed size, never scales with the field |
| Table header, caption | `label-sm` | scanned, not read |
| Description, metadata | `body-sm` in `fg-muted` | present, never competing |
| Prose, message body | `body` | the default that is allowed to be read |
| Code, IDs, token names | `code` | distinguishable at a glance from prose |
| Marketing headline | `display-md` or `display-lg` | serif, one per page, never over body copy |

Two families are not interchangeable by size: the serif is for titles and display, the sans for anything a
user types or reads in a flow, the mono for values a machine produced. Setting a paragraph in the serif
because it looks editorial is the most common way a page stops being a product and starts being a brochure.

## Numbers

`numeric` turns on `tabular-nums`, so columns of figures line up. Use it for metrics, amounts and table
cells — never for prose.

<Canvas name="Numbers" family="typography" />

## Tokens

| Variable                      | Source                           |
| ----------------------------- | -------------------------------- |
| `--rdk-font-size-<role>`      | `calc(<rem> × --rdk-scale-font)` |
| `--rdk-line-height-<role>`    | unitless ratio (e.g. `1.429`)    |
| `--rdk-font-weight-<role>`    | 400 / 500                        |
| `--rdk-letter-spacing-<role>` | em (e.g. `0.007em`)              |
| `--rdk-font-family-<role>`    | sans, or mono for `code`         |
| `--rdk-color-fg-*`            | tone → colour                    |

## Accessibility

- `Heading` always renders a real heading element, so the outline is navigable (`H` in screen readers).
- `level` must not skip: an `h3` under an `h1` is a bug; use `size` for the visual.
- Never use `text-transform: uppercase` on localized text (breaks Turkish and Devanagari).
- `body-md` at 14px on `bg.canvas` clears AA; `subtle` tone is for non-essential text only.
- `Text` keeps the native `role` attribute, so `<Text role="note">` still works as ARIA.

## Composition recipes

**Page header with a subtitle**

```tsx
<header>
  <Heading level={1}>Billing</Heading>
  <Text
    size='body-md'
    tone='muted'
  >
    Invoices, credits and payment history.
  </Text>
</header>
```

**Metric block with tabular figures**

```tsx
<div>
  <Text
    size='label-md'
    tone='muted'
  >
    Monthly revenue
  </Text>
  <Text
    size='title-lg'
    numeric
  >
    € 48,120.00
  </Text>
  <Text
    size='label-sm'
    tone='accent'
  >
    +12.4% vs last month
  </Text>
</div>
```

**Inline code inside prose**

```tsx
<Text
  as='p'
  size='body-lg'
>
  Set the variable to{' '}
  <Text
    as='code'
    size='code'
  >
    --rdk-color-accent-bg
  </Text>{' '}
  before first paint.
</Text>
```

## Do / Don't

| Do                                            | Don't                                            |
| --------------------------------------------- | ------------------------------------------------ |
| Pick a role (`body-md`)                       | Set `font-size` + `line-height` by hand          |
| Use `size` to make a heading visually smaller | Use `level={4}` for an `h2`                      |
| Use `numeric` for aligned figures             | Use monospace for numbers in prose               |
| Keep one `h1` per page                        | Use headings for visual weight without structure |

## Related

Foundations/Type · Components/Button · guides/theming
