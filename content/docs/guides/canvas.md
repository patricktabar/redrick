---
title: Canvas
---

# Canvas

A node editor, assembled from our node and a flow engine.

## The decision

We ship `CanvasNode`; **React Flow** (`@xyflow/react`) is the documented engine. Decision D4 in the roadmap:
a board — pan, zoom, edge routing, box selection, minimap — is an application, not a component, and rebuilding
it would take weeks to arrive where a maintained library already is.

## What is ours and what is theirs

| Concern | Ours | React Flow's |
| --- | --- | --- |
| how a node looks | `CanvasNode` | — |
| where the ports sit | the `position` axis and the port ids | the `Handle` inside each anchor, and the wires |
| drag, select, connect | drawing `selected` | the interaction |
| edges | nothing | `edges`, routing, animation |
| the board | nothing | pan, zoom, fit-view |

## Ports

`position` decides which sides carry an anchor: `horizontal` (default, `left`/`right`), `vertical`
(`top`/`bottom`), or `all` (every side, for a flow that runs vertically and branches back in from the side).
The ids are the contract — `left`, `right`, `top`, `bottom` — and the same string goes to the engine's
`Handle`, so connect rules and edge geometry stay deterministic.

## A node type in five lines

```tsx

const POSITION = { top: Position.Top, right: Position.Right, bottom: Position.Bottom, left: Position.Left };

const nodeTypes = {
  redrick: ({ data, selected }: NodeProps) => (
    <CanvasNode.Root position='all' selected={selected} kicker={data.kicker} title={data.title}
      meta={data.meta} status={data.status} tone={data.tone}
      renderPort={(port) => (
        <>
          <Handle id={port.id} type='target' position={POSITION[port.side]} />
          <Handle id={`${port.id}-out`} type='source' position={POSITION[port.side]} />
        </>
      )} />
  ),
};
```

## Tones

`default`, `selected` (wins over any other tone), `done`, `money`, `pending`. `pending` is «non ancora»:
dashed, reduced opacity, `aria-disabled` — present and announced, never hidden.

## Rules

1. **The card never imports the engine.** A static diagram and a live editor use the same component.
2. **Handles stay inside the anchors.** Styling React Flow's handles from outside fights its own layout.
3. **Status in words.** `CanvasNode` announces the state; the pulse is decoration.
4. **One node, one idea.** If a card needs tabs, it is a panel, not a node.
