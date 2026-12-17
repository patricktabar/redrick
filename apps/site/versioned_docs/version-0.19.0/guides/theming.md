---
title: Theming
---

# Theming

A theme is a set of values, not a set of components. Redrick themes re-point primitives and semantics under an attribute; the components never know they were re-themed.

## How themes are applied

```html
<html
  data-rdk-theme="redrick-dark"
  data-rdk-scheme="dark"
  data-rdk-density="comfortable"
></html>
```

| Attribute          | Values                                  | Effect                                    |
| ------------------ | --------------------------------------- | ----------------------------------------- |
| `data-rdk-theme`   | `redrick-light`, `redrick-dark`, custom | swaps the token block                     |
| `data-rdk-scheme`  | `light`, `dark`                         | drives `color-scheme` for native controls |
| `data-rdk-density` | `comfortable`, `compact`                | re-points the three scale variables       |

## Generating a theme

```ts

const { css, audit } = generateTheme({ neutral: '#71717a', accent: '#4f46e5' });
if (!audit.ok) console.warn(audit.failures);
```

The generator builds OKLCH ramps for every tone, checks text pairs against WCAG AA, and emits CSS only for the block — no component knowledge.

## Rules

- A theme never defines a component variable. If it does, the component has a token hole.
- Dark themes re-point the primitive ramps inside their block; semantics follow through `var()`.
- Theme both schemes or ship neither: a half-themed component is worse than an unthemed one.
- Contrast audits are part of the theme, not a QA step — `audit.ok` must be true to publish.
- No flash: apply the attribute from an inline script before first paint, not in an effect.
