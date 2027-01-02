---
title: Block
---

# Block

A sortable document block: any content wrapped with a left gutter, a grip that opens a block menu and
starts a pointer drag, and a Turn into submenu that keeps the block's id and content.

<Canvas name="Playground" family="block" />

## Purpose

`Block` is a wrapper, not a text editor. It gives a vertical list of blocks the mechanics a document
needs — reorder by pointer or keyboard, add below, turn into another type — and composes with
`Editable` for the text. There is no ProseMirror, Lexical or rich-text dependency.

## Anatomy

| Part                  | Job                                                                             |
| --------------------- | ------------------------------------------------------------------------------- |
| `Sortable`            | the list: ids, reorder, keyboard moves, live region and list semantics          |
| `Block.Root`          | one block: id, type, gutter and content; registers with `Sortable`              |
| `Block.Gutter`        | the left column holding the add and grip controls                               |
| `Block.Add`           | the `+` that asks for a new block below this one                                |
| `Block.Handle`        | the grip: click opens the menu, drag starts a reorder, `Ctrl/Cmd + Arrow` moves |
| `Block.Content`       | the block body; accepts any React content                                       |
| `Block.DropIndicator` | the line that shows where the dragged block will land                           |

`Block.Root` renders the default gutter (`Block.Gutter` with `Block.Add` and `Block.Handle`) and wraps
children in `Block.Content`; pass `gutter` when a block needs its own chrome.

## Usage

```tsx
import { Block, Sortable } from '@patricktabar/redrick-react/block';
import { Editable } from '@patricktabar/redrick-react/editable';

function Document({ blocks, setBlocks }) {
  return (
    <Sortable
      ids={blocks.map((block) => block.id)}
      onReorder={(ids) => setBlocks(ids.map((id) => blocks.find((b) => b.id === id)!))}
      onAddBelow={(id) => addAfter(blocks, id)}
      onTurnInto={(id, type) => setType(blocks, id, type)}
    >
      {blocks.map((block) => (
        <Block.Root
          key={block.id}
          id={block.id}
          type={block.type}
        >
          <Editable
            value={block.text}
            onCommit={(text) => setText(block.id, text)}
          >
            <Editable.Preview />
            <Editable.Input />
          </Editable>
        </Block.Root>
      ))}
    </Sortable>
  );
}
```

## Reordering

Pointer drag uses pointer events (not HTML5 drag-and-drop only), so mouse, pen and touch share one
path. A drop line marks the insertion point, and the dragged block dims while moving.

The keyboard does the same thing without a pointer:

- the grip menu has **Move up** and **Move down** items, disabled at the ends;
- with focus anywhere in a block (except inside an input or textarea), `Ctrl/Cmd + ArrowUp` and
  `Ctrl/Cmd + ArrowDown` move the block;
- the list carries `role="list"` / `role="listitem"`, `aria-posinset` and `aria-setsize`, and a
  polite live region announces the new position.

<Canvas name="TurnInto" family="block" />

## Turn into

The grip opens an anchored `Menu`; **Turn into** is a `Menu.Submenu` listing the types the caller
passes (defaults: Paragraph, Heading, Quote, Bulleted list). Choosing one calls `onTurnInto(id, type)`
and updates `data-block-type` on the same DOM node: the block's `id`, its children and its Editable
text are preserved rather than remounted.

```tsx
<Block.Root
  id='intro'
  defaultType='paragraph'
>
  <Editable
    defaultValue='Keep this text'
    aria-label='Intro'
  >
    <Editable.Preview />
    <Editable.Input />
  </Editable>
</Block.Root>
```

## Gutter visibility

The gutter is hidden by opacity by default and revealed on `:hover`, `:focus-within`, while the block
menu is open, and always under `@media (pointer: coarse)`. It stays in the DOM and the tab order, so
keyboard users can tab to `+` and the grip; hiding it with `pointer-events: none` alone would leave
it visible-but-unclickable, and `display: none` would remove the keyboard path.

<Canvas name="AnyContent" family="block" />

## Tokens

| Variable                   | Default                                                              | Job                             |
| -------------------------- | -------------------------------------------------------------------- | ------------------------------- |
| `--rdk-block-gutter-width` | `calc(var(--rdk-space-control-height-xs) * 2 + var(--rdk-space-50))` | width of the left gutter column |

The add and grip are square controls on the `--rdk-space-control-height-xs` step, so density and the
touch floor reach them with the rest of the system. Type comes from the block type tokens
(`--rdk-font-size-body-md`, `--rdk-font-size-title-lg`) and the drop line uses `--rdk-color-accent-9`.

## Accessibility

- The list is named by `labels.list` (default "Blocks"); each block is a `listitem` with position and
  set size.
- `Block.Add` and `Block.Handle` are real buttons with labels (`labels.add`, `labels.handle`) and a
  focus ring from `--rdk-color-focus-ring`.
- The grip is `aria-haspopup="menu"` and `aria-expanded`; the menu is a React Aria `Menu` with a
  `Submenu` for Turn into, so arrow keys, Escape, typeahead and focus return come from React Aria.
- Reorder announcements are polite, and the chord works without a pointer.

## Do / Don't

- **Do** give every block a stable `id`; it is the sort key and survives Turn into.
- **Do** compose `Editable` for text and keep the block wrapper free of rich-text frameworks.
- **Don't** hide the gutter with `display: none` or `pointer-events: none` only — keep the keyboard
  and touch paths.
- **Don't** put `Ctrl/Cmd + Arrow` handlers inside an active text field; the block wrapper already
  skips inputs and textareas.

## Related

- [Editable](/docs/components/editable) — inline text editing for a block's body.
- [Menu](/docs/components/menu) — the anchored menu and `Menu.Submenu` used by the grip.
- [Card](/docs/components/card) — a static content surface when reordering is not needed.
