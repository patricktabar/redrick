---
title: Card
---

# Card

The surface a product keeps rebuilding: media, a header, a body and a footer, stacked or side by side.

<Canvas name="Playground" family="card" />
<!-- controls: Playground -->

## One family, four slots

`Card` is the frame. `Card.Media`, `Card.Header`, `Card.Body` and `Card.Footer` are the parts, and they are
slots, not props: whatever is inside them is the caller's business. The card decides where the parts sit and
how much air they get — never what they say.

```tsx
<Card orientation='horizontal'>
  <Card.Media aspect='4/3'>
    <img src='/deployment.png' alt='' />
  </Card.Media>
  <Card.Header eyebrow='Deployments' title='Production' actions={<Badge>Healthy</Badge>} />
  <Card.Body>The last release landed fourteen minutes ago.</Card.Body>
  <Card.Footer>
    <span>Updated 14m ago</span>
    <Button size='sm'>Open</Button>
  </Card.Footer>
</Card>
```

## Axes

- **`orientation`** — `vertical` stacks the parts; `horizontal` puts the media in its own column and lets the
  text carry the height. `mediaPosition` mirrors the column without touching the DOM order.
- **`tone`** — `surface`, `raised`, `sunken`, `accent`, `plain`. `plain` draws no border and no background:
  it is the card for a card that sits inside another surface.
- **`padding`** — `none`, `sm`, `md`, `lg`. Media never takes padding; it is meant to reach the edge.
- **`isSelected`**, **`isDisabled`** — states. Disabled drops the link and keeps the content readable.

## A card that is one link

With `href`, the anchor is stretched over the surface instead of wrapping it. A card holds buttons, menus and
switches, and an anchor around a button is invalid HTML that the browser repairs by moving the button out of
the card. The controls keep their own press because they sit above the anchor in the stack.

Always pass `label`: a stretched anchor with no name announces its URL.

<Canvas name="Interactive" family="card" />

## Media as the ground

`Card.Media background` takes the picture out of the flow and stretches it under the content; with `scrim`
the words get a legible floor. The card switches its text to the on-media colours by itself — no `!important`,
no inline styles.

<Canvas name="MediaOverlay" family="card" />

## Rules

- **The media is flush.** A card with a padded image is a tile pretending to be a card.
- **The footer is a hairline, not a box.** `Card.Footer` closes the card with a rule; a second border would
  make the card a panel inside a panel.
- **The title is not the hit area.** The whole surface is, when the card is a link.
- **One card, one idea.** A card with two footers is a list in disguise.
