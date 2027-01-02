---
title: Icon
---

# Icon

## Purpose

Wraps a glyph with the family's size, tone and ink roles so apps never write the internal `rdk-icon` class by hand. Pass any glyph element — the default set from `@patricktabar/redrick-react/icons` or a Lucide icon of your own.

## Example

```tsx
import { Icon } from '@patricktabar/redrick-react/icon';
import { IconCalendar } from '@patricktabar/redrick-react/icons';

<Icon size='md' ink='muted'><IconCalendar /></Icon>
<Icon size='sm' tone='danger' label='Required'><IconAlert /></Icon>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Role token `--rdk-icon-size-*`; `md` is the control default |
| `tone` | `'neutral' \| 'accent' \| 'danger' \| 'success' \| 'warning'` | — | Semantic colour role (`--rdk-tone-*-text`) |
| `ink` | `'inherit' \| 'muted' \| 'subtle'` | `'inherit'` | Ink role when there is no tone; `inherit` is 85% of currentColor |
| `label` | `string` | — | Accessible name (`role="img"`); omit for decorative icons (`aria-hidden`) |

`tone` and `ink` are separate: `tone` carries meaning, `ink` only quiets a decorative glyph. `tone` wins when both are set.

## Parts

`icon` (`data-rdk-part="icon"`, class `rdk-icon`).

## Variables

`--rdk-icon-size-sm|md|lg|xl`, `--rdk-icon-ink`.
