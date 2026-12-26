---
title: Tree
---

# Tree

## Tree

## Purpose

A hierarchical collection that expands in place. Use it for file trees, category trees and nested navigation; for a flat list of choices, ListBox or GridList is lighter.

## Anatomy

| Part                            | RAC export            | Responsibility                                               |
| ------------------------------- | --------------------- | ------------------------------------------------------------ |
| `Tree.Root`                     | `Tree`                | collection; nested `Tree.Item`s go inside an item            |
| `Tree.Item`                     | `TreeItem`            | one branch or leaf; `textValue` names rows with rich content |
| `Tree.ItemContent`              | `TreeItemContent`     | the row content wrapper                                      |
| `Tree.ExpandButton`             | `Button slot=chevron` | toggles a branch                                             |
| `Tree.Section / .SectionHeader` | `Section / Header`    | grouping at the root                                         |

## Usage

```tsx

<Tree.Root aria-label='Files'>
  <Tree.Item
    id='src'
    textValue='src'
  >
    <Tree.ItemContent>
      <Tree.ExpandButton />
      src
    </Tree.ItemContent>
    {/* the subtree is nested items, not a nested Tree */}
    <Tree.Item
      id='index'
      textValue='index.ts'
    >
      <Tree.ItemContent>index.ts</Tree.ItemContent>
    </Tree.Item>
    <Tree.Item
      id='app'
      textValue='app.tsx'
    >
      <Tree.ItemContent>app.tsx</Tree.ItemContent>
    </Tree.Item>
  </Tree.Item>
  <Tree.Item
    id='readme'
    textValue='README.md'
  >
    <Tree.ItemContent>README.md</Tree.ItemContent>
  </Tree.Item>
</Tree.Root>;
```

<Canvas name="Playground" family="tree" />

## Verification note

Tree is the one family not covered by the jsdom test suite: React Aria's shadow-aware focus utilities
(`shadowTreeWalker`, `useHasTabbableChild`) need a real layout engine and throw in jsdom. Behaviour is
verified by `e2e/tree.spec.ts` in a real browser — arrow-key expand/collapse and roving tabindex — as
well as in Storybook; the wrapper's contract (parts, tokens, slot wiring) is what Redrick owns.

One trap this caught: a nested `<Tree>` inside a `Tree.Item` is not supported. React Aria's collection
expects nested `Tree.Item`s; a nested root throws `createTreeWalker` at layout time.

## Tokens

| Variable              | Default                            |
| --------------------- | ---------------------------------- |
| `--rdk-tree-indent`   | 20px × --rdk-scale-space per level |
| `--rdk-tree__chevron` | 16px toggle                        |

## Accessibility

- Role is a treegrid of rows; ArrowRight/Left expand and collapse, Up/Down move.
- Nested trees need their own `aria-label` — RAC warns otherwise.
- Rich row content needs `textValue` on the item, or rows are announced without a name.

## Composition recipes

**File explorer**

````tsx
<Tree.Root aria-label="Files"><Tree.Item id="src">…</Tree.Item></Tree.Root>```

**Category tree**

```tsx
<Tree.Root aria-label="Categories">
  <Tree.Item id="design"><Tree.ItemContent>
    <Tree.ExpandButton />Design
  </Tree.ItemContent></Tree.Item>
</Tree.Root>```

**Navigation tree**

```tsx
<Tree.Root aria-label="Sections" selectionMode="single">…</Tree.Root>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Nest one level per depth | Flatten a hierarchy into 40 siblings |
| Always give nested trees a label | Assume the parent names them |
| Use it for real hierarchy | Use it as an accordion |

## Selection

`selectionMode='multiple'` selects several rows; `showCheckboxes` draws the box, and `cascade` makes a
folder own its subtree:

```tsx
<Tree.Root showCheckboxes cascade defaultExpandedKeys={['src']}>…</Tree.Root>
```

Rules:

- Selecting a folder selects every descendant; deselecting it clears them.
- A folder shows **mixed** when only part of its subtree is selected, and it is not selectable into a
  half state — one click resolves it either way.
- The checkbox is decorative (`aria-hidden`, `pointer-events: none`): the row is the control. A focusable
  checkbox inside a treeitem would be a second control inside the first, and would need its own tab stop.

## Drag and drop

```tsx
const { dragAndDropHooks } = useTreeDragAndDrop({
  getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
  onMove: (event) => move(event.keys, event.target),   // cross-folder
  onReorder: (event) => reorder(event.keys, event.target), // same folder
});

<Tree.Root dragAndDropHooks={dragAndDropHooks} items={tree}>…</Tree.Root>
```

The hook is React Aria's `useDragAndDrop` with the drop indicator supplied, so you never draw the target
yourself. Three positions, deliberately three looks:

- **between** rows — a 2px accent line, the row order changes;
- **onto** a folder — the row lights up, the item moves inside it;
- **onto the tree** — a dashed outline around the whole tree, the item moves to the root.

Pointer dragging is verified end to end (indicator, dimmed source, data committed on drop). React Aria
also ships a keyboard path — Enter lifts the row, arrows move the target, Enter drops, Escape cancels — but
**we could not trigger it in the browser**: synthesised Enter key events reach the row and still leave the
tree idle, so either the item's drag wiring is incomplete or our harness is missing a modality hint. Treat
keyboard reordering as unverified until it is: a reorder that only works with a mouse is not finished.

## Not yet

- **Multiple selection.** Single selection only; there is no `selectionMode='multiple'` story.
- **Checkbox column.** No checkable tree.
- **Async children.** Loading a branch on expand is not modelled.
- **Drag and drop.** Not built.
- **Virtualisation.** Long trees render every row.

## Related

Components/NavigationTree · Components/Disclosure · guides/navigation
````
