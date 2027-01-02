---
title: TagGroup
---

# TagGroup

<!-- controls: Playground -->

## TagGroup

## Purpose

A short, wrapping collection of categorical labels. Tags carry keywords or status; if the user picks one value from many, use a Select or Radio instead.

## Anatomy

| Part             | RAC export | Responsibility                                                              |
| ---------------- | ---------- | --------------------------------------------------------------------------- |
| `TagGroup.Root`  | `TagGroup` | selection mode, `onRemove`, orientation                                     |
| `TagGroup.Label` | `Label`    | names the group                                                             |
| `TagGroup.List`  | `TagList`  | wrapping row, keyboard navigation                                           |
| `TagGroup.Tag`   | `Tag`      | one tag; `tone` colours it, removal button appears when the group allows it |

## Usage

```tsx

<TagGroup.Root
  aria-label='Labels'
  onRemove={(keys) => remove([...keys])}
>
  <TagGroup.Label>Labels</TagGroup.Label>
  <TagGroup.List>
    <TagGroup.Tag id='design'>design</TagGroup.Tag>
    <TagGroup.Tag id='a11y'>a11y</TagGroup.Tag>
  </TagGroup.List>
</TagGroup.Root>;
```

<Canvas name="Playground" family="tag-group" />

## Selectable

`selectionMode="multiple"` turns tags into a filter set; the selected tag inverts to the accent solid.

<Canvas name="Selectable" family="tag-group" />

## Tones

<Canvas name="Tones" family="tag-group" />

## Tokens

| Variable            | Default               |
| ------------------- | --------------------- |
| `--rdk-tag`         | padding, radius, type |
| `--rdk-tag__remove` | 16px remove button    |
| `--rdk-radius-pill` | tag shape             |

## Accessibility

- Tags are a list with arrow-key navigation; removal needs `onRemove` on the group.
- The remove button is a real button labelled "Remove" inside each tag.
- Never put essential actions only in a tag — they are small targets.

## Composition recipes

**Labels on a project**

````tsx
<TagGroup.Root aria-label="Labels">
  <TagGroup.List><TagGroup.Tag id="a">design</TagGroup.Tag></TagGroup.List>
</TagGroup.Root>```

**Status column**

```tsx
<TagGroup.Tag tone="success">Paid</TagGroup.Tag>```

**Filter chips**

```tsx
<TagGroup.Root aria-label="Status" selectionMode="multiple"><TagGroup.List>…</TagGroup.List></TagGroup.Root>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use tags for labels | Use them for navigation |
| Keep labels to 1–3 words | Put sentences in a tag |
| Pair colour with the word | Rely on colour alone for status |

## Avatars

`avatar` takes a face instead of an icon — assignees, reviewers, watchers. It is clamped to the tag's
height, so the same tag works at `sm`, `md` and `lg` without a size prop of its own.

## Many tags

`maxItems` shows that many and folds the rest behind a `+N`:

```tsx
<TagGroup.List maxItems={4}>…</TagGroup.List>
```

The counter is a button, not a tag: it is not part of the selection, it is a way to see the rest of it.
The fold is by count rather than by width for the same reason as everywhere else — a row that rearranges
while the window resizes cannot be aimed at.

## Not yet

- **Avatar.** A tag takes one leading icon, not an image.
- **Overflow.** The `+3` pattern is composed in stories, not shipped as a part.
- **Inline edit.** Not modelled.

## Related

Components/Checkbox · Components/Select · guides/color
````
