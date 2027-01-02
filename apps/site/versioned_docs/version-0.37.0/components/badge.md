---
title: Badge
---

# Badge

A small, non-interactive label: a model name, a tool count, a file state, a version.

<Canvas name="Playground" family="badge" />
<!-- controls: Playground -->

## Three labels that are not the same label

| | Reads as | Interactive |
| --- | --- | --- |
| `Badge` | a fact about a thing: `claude-sonnet-4.5`, `2 tools`, `M` | no |
| [`Status`](/docs/components/info-state) | a state that changes, dot + word | no |
| [`Tag`](/docs/components/tag-group) | user data the user owns | yes — removable |

A badge never clicks. If it needs to do something, it is a `Button` with a quiet emphasis.

## Emphasis

`subtle` (default) is a quiet label that sits inside a header; `solid` is one that has to be found at a
glance — an environment, a destructive state; `outline` is for a badge in a row of text, where a filled
pill would compete with the words.

## Sizes

`2xs | xs | sm`. A badge is sized by its own line, not by the control ladder, because it lives *inside*
text and inside other components: it must never grow taller than the line it sits on.

## Colour

Six tones — `neutral`, `accent`, `success`, `warning`, `danger`, `info` — each mapping to the `--rdk-tone-*`
family, so a badge and a `Status` dot in the same row are the same green. The word is always there: a badge
whose only meaning is its colour is a decoration.

## Icon and dot

`icon` puts a decorative glyph before the label; `dot` is the tone-coloured status dot for a state read at a
glance. Both are `aria-hidden`: the label is the meaning. `icon` wins when both are passed.

```tsx
<Badge tone='warning' dot>Bozza</Badge>
<Badge tone='success' icon={<IconSuccess />}>Confermato</Badge>
```