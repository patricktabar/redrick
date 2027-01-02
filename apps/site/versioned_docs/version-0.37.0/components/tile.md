---
title: Tile
---

# Tile

A card that behaves like a link.

<Canvas name="Playground" family="tile" />
<!-- controls: Playground -->

## One target

With `href`, the tile is wrapped in an anchor: the whole surface is the hit area, and the accessible name is
the title. `interactive` adds the hover and focus treatment to a tile that is not a link — a panel that reacts
to the pointer but goes nowhere is a lie the other way round.

## Rules

- **The description is clamped to two lines.** A tile is a summary; the detail lives one click away.
- **`meta` goes in the corner** — a version, a count, a status. It qualifies the title, it does not compete.
- **`media` keeps a 16:9 box**, so a row of tiles aligns whatever the images are.

## A title in the support tone

A title that qualifies rather than names — a preview, a draft, a secondary record — can take the typography's
secondary ink:

```tsx
<Tile
  title={
    <Text
      as='span'
      size='title-sm'
      tone='support'
    >
      Apollo · preview
    </Text>
  }
  description='Opened by a pull request, waiting for one approval.'
  meta={<Status size='sm' tone='warning'>Waiting</Status>}
/>
```
