---
title: CanvasNode
---

# CanvasNode

One step of a flow, as a card: a kicker, a title, one line of context, a status chip, a body slot, a footer,
and the anchors where the wires attach.

<Canvas name="Playground" family="canvas-node" />
<!-- controls: Playground -->

## The boundary

**The engine owns the board; this owns the card.** Panning, zooming, drag, connect, selection and edge
routing belong to a flow engine — we document **React Flow** as the engine and never depend on it. This
package ships no engine code and imports nothing from `@xyflow/react`, so the same card works inside a live
editor and in a static diagram.

## Anatomy

| Part | Role |
| --- | --- |
| `CanvasNode.Root` | the card: tone, position, the anchors, the focus ring |
| `CanvasNode.Kicker` | the stage type — small, tracked, uppercase |
| `CanvasNode.Title` | the step's name; the node's heading |
| `CanvasNode.Meta` | one line: a model, a tool, a count, an amount |
| `CanvasNode.Status` | the status chip, tone-mapped; pass a menu trigger as its child to make it the next action |
| `CanvasNode.Footer` | cited documents, links, counts |

Every part also accepts `children`, so a card can be written flat (`<CanvasNode.Root title=… />`) or as
compound parts when a slot needs its own attributes.

## Ports

The ports are a **contract**, not an import. The card renders one anchor per side and calls `renderPort` for
each; the consumer drops its engine's handle inside. The ids are stable and documented, because they are the
wire format between the card and the edge geometry:

| `position` | Ports (id = side) |
| --- | --- |
| `horizontal` (default) | `left`, `right` |
| `vertical` | `top`, `bottom` |
| `all` | `top`, `right`, `bottom`, `left` |

`all` is for a flow that runs vertically and has a branch re-entering from the side. With `all` every side is
**both target and source** — edge validation (`isValidConnection`) is the consumer's configuration, not ours.

```tsx

const POSITION = { top: Position.Top, right: Position.Right, bottom: Position.Bottom, left: Position.Left };

function RedrickNode({ data, selected }: NodeProps) {
  return (
    <CanvasNode.Root
      position='all'
      selected={selected}
      kicker={data.kicker}
      title={data.title}
      meta={data.meta}
      status={data.status}
      tone={data.tone}
      renderPort={(port) => (
        <>
          <Handle id={port.id} type='target' position={POSITION[port.side]} />
          <Handle id={`${port.id}-out`} type='source' position={POSITION[port.side]} />
        </>
      )}
    />
  );
}

<ReactFlow nodes={nodes} edges={edges} nodeTypes={{ redrick: RedrickNode }} />
```

## Tones

| Tone | Means | Draws |
| --- | --- | --- |
| `default` | nothing special | the surface and its border |
| `selected` | selected by the board | the accent ring (wins over any other tone) |
| `done` | the step is closed | success border and chip |
| `money` | the step touches money | warning border and chip |
| `pending` | «non ancora» | dashed border, reduced opacity, `aria-disabled` — present and announced, never hidden |

The focus ring is drawn with `outline` outside the box, so it survives the transform-scaled canvas React Flow
puts the node in — nothing clips it.

## Both schemes

The card is token-driven: no literal colour anywhere in the family (`check_snippet` governs). It renders in
`ember-light` and `ember-dark` alike; the dark surface comes from the theme, and the card never assumes a
light canvas.

<Canvas name="Schemes" family="canvas-node" />

## Vertical flow

<Canvas name="VerticalFlow" family="canvas-node" />

## Not yet

- **Selection, drag, connect.** The engine's, by design.
- **Ports on custom sides.** The four sides are the contract; an offset port would need a `side` value we do
  not ship yet.
