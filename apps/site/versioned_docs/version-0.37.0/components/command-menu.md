---
title: CommandMenu
---

# CommandMenu

A slash command menu anchored to the caret inside a text field: grouped items, fuzzy filtering,
keyboard navigation, and insertion that strips the trigger and query.

<Canvas name="Playground" family="command-menu" />

## Parts

| Part | Job |
| --- | --- |
| `CommandMenu.Root` | items, trigger character, query, open state, filtering and selection |
| `CommandMenu.Editor` | the textarea (or single-line input) that detects the trigger and owns the caret |
| `CommandMenu.Popover` | the anchored overlay; flips above when there is no room below |
| `CommandMenu.List` | grouped listbox with the active row highlighted |
| `CommandMenu.Empty` | the empty-state message when the query matches nothing |

## Trigger and query

The trigger defaults to `/` and must be at the start of the line or after whitespace. The text between the
trigger and the caret is the query; it filters on label, keywords and description with a fuzzy
subsequence match. A space or newline ends the query and closes the menu, so a command is one token.

`trigger` changes the character (`@` for mentions, for example). `getInsertText` overrides what replaces
`trigger + query`; by default an item's `insert` is used, or its `label` when `insert` is absent.

## Caret anchoring and collision

The popover is positioned from the caret rectangle, measured with a hidden mirror that copies the
field's font and wrapping, so a wrapped line lands where the browser paints it. React Aria's overlay
positioning flips the popover above the caret when the space below is too small. `getAnchorRect`
overrides the measurement for a custom editor or a deterministic rectangle in tests.

## Keyboard

| Key | Action |
| --- | --- |
| `ArrowDown` / `ArrowUp` | move the active item, wrapping at the ends |
| `Enter` / `Tab` | insert the active item, replacing `trigger + query`, and keep focus in the editor |
| `Escape` | close the menu without changing the text; focus stays in the editor |
| `Backspace` at an empty query | close the menu without deleting the trigger |

## Composition

`CommandMenu.Root` owns the menu state; `CommandMenu.Editor` is a native textarea or input, so it can sit
inside any text block without an editor framework. Use `useCommandMenu()` and `getAnchorRect` to attach
the same menu to a custom editor.

```tsx
<CommandMenu.Root items={commands} onSelect={handleCommand}>
  <CommandMenu.Editor
    aria-label='Message'
    placeholder='Type / for commands'
  />
  <CommandMenu.Popover>
    <CommandMenu.List />
  </CommandMenu.Popover>
</CommandMenu.Root>
```

## Accessibility

- The list is a `listbox` with `option` rows; grouped items are sections with a heading.
- The active item carries `aria-selected` and the editor keeps focus while arrow keys navigate.
- Escape and selection return focus to the editor; the trigger and query are removed on insertion.

## Not yet

- Contenteditable caret measurement is not built in; pass `getAnchorRect` for a rich-text block.
- IME composition keys are left to the browser and do not trigger insertion.
