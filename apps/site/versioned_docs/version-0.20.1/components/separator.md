---
title: Separator
---

# Separator

## Separator

## Purpose

A one-pixel divider between groups. It is semantic when it separates content regions, decorative when it only adds rhythm — RAC exposes the role, so use it for the former.

## Anatomy

| Part        | RAC export  | Responsibility                                |
| ----------- | ----------- | --------------------------------------------- |
| `Separator` | `Separator` | `role=separator`, orientation, `data-variant` |

## Usage

```tsx

<Separator />
<Separator variant="strong" />
<Separator orientation="vertical" />;
```

<Canvas name="Playground" family="separator" />

## Variants

<Canvas name="Variants" family="separator" />

## Vertical

<Canvas name="Vertical" family="separator" />

## Tokens

| Variable                    | Default      |
| --------------------------- | ------------ |
| `--rdk-color-border-subtle` | default line |
| `--rdk-space-300`           | outer margin |

## Accessibility

- Horizontal is the implicit orientation, so RAC omits `aria-orientation`; vertical sets it.
- Do not use a separator to fake spacing — use `gap`.
- Inside a menu or toolbar, use the family's own separator so the rhythm matches.

## Composition recipes

**Between sections**

```tsx
<Separator />
```

**Pinned row in a list**

```tsx
<Separator variant='strong' />
```

**Toolbar grouping**

```tsx
<Separator orientation='vertical' />
```

## Do / Don't

| Do                                     | Don't                    |
| -------------------------------------- | ------------------------ |
| Use it to mark real structure          | Use it as a spacer       |
| Keep one thickness                     | Mix custom border widths |
| Use the strong variant once per screen | Stripe every section     |

## Related

Components/Toolbar · Components/Menu · guides/layout
