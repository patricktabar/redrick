---
title: Menu
---

# Menu

## Menu

## Purpose

A list of commands attached to a trigger. It is not navigation and not a form control: items perform actions, and the menu closes after one is chosen.

## Anatomy

| Part                            | RAC export              | Responsibility                                     |
| ------------------------------- | ----------------------- | -------------------------------------------------- |
| `Menu.Trigger`                  | `MenuTrigger`           | owns open state; child must be a React Aria Button |
| `Menu.ContextTrigger`           | `MenuTrigger trigger='contextMenu'` | right-click, Shift+F10 and ContextMenu key target wrapper |
| `Menu.Popover`                  | `Popover`               | anchored surface                                   |
| `Menu.Root`                     | `Menu`                  | the menu; `onAction(key)` fires per item           |
| `Menu.Section / .SectionHeader` | `MenuSection / Header`  | grouping with a label                              |
| `Menu.Item`                     | `MenuItem`              | one command; `id` is the action key; takes `icon`, `shortcut` and `emphasis` |
| `Menu.ItemDescription`          | `Text slot=description` | secondary line under the label                     |
| `Menu.Shortcut`                 | `Keyboard`              | renders a keyboard hint                            |
| `Menu.Separator`                | `Separator`             | divider between groups                             |
| `Menu.Submenu`                  | `SubmenuTrigger`        | nested menu                                        |

## Usage

```tsx

<Menu.Trigger>
  <Button>Actions</Button>
  <Menu.Popover>
    <Menu.Root onAction={(key) => run(key)}>
      <Menu.Item id='rename'>Rename</Menu.Item>
      <Menu.Item id='duplicate'>Duplicate</Menu.Item>
      <Menu.Separator />
      <Menu.Item id='delete'>Delete</Menu.Item>
    </Menu.Root>
  </Menu.Popover>
</Menu.Trigger>;
```

<Canvas name="Playground" family="menu" />

## Reading order inside a row

The house convention is **icons on the left, actions and indicators on the right** — a guideline, not a
constraint. Position is a prop: `iconSide` and `indicatorSide` accept `start` or `end`, so a product
whose own convention differs moves the slot without forking the component.
The leading slot holds meaning (what this is), the trailing slots hold commitment (the shortcut, the
submenu caret, the selection indicator). Never put an icon on the right and text on the left — the eye
scans the icon column first and needs it in the same place on every row.

```tsx
<Menu.Item
  id='duplicate'
  icon={<IconCopy />}
  shortcut='⌘D'
>
  Duplicate
</Menu.Item>
```

## Selection

`selectionMode='multiple'` gives checkbox items, `selectionMode='single'` gives radio items. The
indicator is drawn at the trailing edge and its shape follows the role React Aria assigns, so one
component covers both.

<Canvas name="Selection" family="menu" />

Slots can be mirrored where a product needs it — the row keeps its geometry, the order changes:

<Canvas name="AlternateSlots" family="menu" />

## Titles and descriptions

Use `Menu.ItemDescription` when the label alone cannot carry the decision — publishing targets,
permission levels, destructive scope.

<Canvas name="WithDescriptions" family="menu" />

## Destructive actions

Red text is not enough on its own. Put destructive items **last, in their own section, below a
separator**, and pass `emphasis='danger'` so the hover is a danger tint rather than the accent.

```tsx
<Menu.Section aria-label='Destructive'>
  <Menu.Item id='delete' icon={<IconX />} emphasis='danger' shortcut='⌘⌫'>
    Delete…
  </Menu.Item>
</Menu.Section>
```

## Density and geometry

Rows are `--rdk-space-control-height` tall, so the density switch reaches menus the same way it reaches
inputs. The row radius is **derived** from the surface radius minus the menu padding
(`calc(var(--rdk-radius-surface) - var(--rdk-space-100))`): a highlight that kept a fixed 4px radius
inside a 12px surface reads as a different material.

## Shortcuts

Shortcuts are hints, not bindings: keep the real handler on the page's keydown listener and render the same string here.

<Canvas name="WithShortcuts" family="menu" />

## Sections

<Canvas name="Sections" family="menu" />

### A section header has two slots

`Menu.SectionHeader` lays out as a row with a gap: `Menu.SectionLabel` on the left, and anything beside it on the right.
That is the fix for the header that read `PATRICKAGGIUNGI UN INDIRIZZO` — two children, a name and a prompt, flowing inline
with nothing between them because the block had padding and type but no layout.

`Menu.SectionDetail` is the trailing slot for data — a count, a status. It drops the label's uppercase and tracking, because
a number set in tracked caps reads as another word in the heading, and uses tabular numerals so a column of them lines up.

A bare string as the header's only child still reads as a label: the colour and size stay on the header, so existing markup
does not break. The parts are what makes the second child a *detail* rather than more label.

## Submenus

<Canvas name="Submenu" family="menu" />

## Tokens

| Variable                   | Default                 |
| -------------------------- | ----------------------- |
| `--rdk-menu__item`         | item padding and radius |
| `--rdk-menu__popover`      | minimum width           |
| `--rdk-tone-accent-subtle` | focused row             |

## Accessibility

- Role is `menu` with `menuitem` children; arrow keys move, Enter activates, Escape closes.
- `onAction(key, value)` receives the item key first — assert on that, not the whole call.
- Destructive items sit last, below a separator, and use the danger tone.

## Composition recipes

**Row actions**

```tsx
<Menu.Trigger>
  <Button
    emphasis='ghost'
    aria-label='Row actions'
  >
    <IconMore />
  </Button>
  <Menu.Popover>
    <Menu.Root>
      <Menu.Item id='edit'>Edit</Menu.Item>
      <Menu.Item id='delete'>Delete</Menu.Item>
    </Menu.Root>
  </Menu.Popover>
</Menu.Trigger>
```

**Command palette entry**

```tsx
<Menu.Item
  id='export'
  textValue='Export'
>
  Export <Menu.Shortcut>⌘E</Menu.Shortcut>
</Menu.Item>
```

**Nested menu**

```tsx
<Menu.SubmenuTrigger>
  <Menu.Item id='share'>Share</Menu.Item>
  <Menu.Popover>
    <Menu.Root>
      <Menu.Item id='link'>Copy link</Menu.Item>
    </Menu.Root>
  </Menu.Popover>
</Menu.SubmenuTrigger>
```

## Do / Don't

| Do                                  | Don't                                   |
| ----------------------------------- | --------------------------------------- |
| Use Menu for commands               | Use it for navigation between pages     |
| Put destructive items last          | Mix Delete between Rename and Duplicate |
| Give the trigger an accessible name | Leave an icon-only trigger unlabelled   |

## Placement

`Menu.Popover` is a React Aria popover, so `placement` and `offset` work as they do on `Popover`:

```tsx
<Menu.Popover placement='bottom start' offset={4}>
```

Collision is handled by the overlay: a menu near the bottom of the viewport flips above the trigger
rather than being clipped. Do not compute the side yourself — the trigger's position is state the
menu already knows.

## Context menu

`Menu.ContextTrigger` attaches the same menu to a target area: the first child is the target, the second is
`Menu.Popover`. Right-click opens at the pointer; focusing the target and pressing `Shift+F10` or the
`ContextMenu` key opens at its center.

```tsx
<Menu.ContextTrigger aria-label='Project row'>
  <div>Project Atlas</div>
  <Menu.Popover>
    <Menu.Root onAction={(key) => run(key)}>
      <Menu.Item id='open'>Open</Menu.Item>
      <Menu.Item id='delete' emphasis='danger'>Delete…</Menu.Item>
    </Menu.Root>
  </Menu.Popover>
</Menu.ContextTrigger>
```

<Canvas name="ContextMenu" family="menu" />

- Right-click, Ctrl+click on macOS, `Shift+F10`, the `ContextMenu` key, and a platform touch long press all
  open the menu. On touch, React Aria supplies long press on iOS where the browser does not emit
  `contextmenu`; Android emits it natively. Where a touch surface emits neither, provide a visible
  `Menu.Trigger` as the fallback.
- Escape and an outside click close the menu. Focus returns to the target when focus was not deliberately
  moved to another control, matching `Menu.Trigger`.
- Items, sections, submenus, disabled and destructive states, dismissal and keyboard navigation are the
  existing `Menu` parts — nothing is re-implemented for the context trigger.
- The target wrapper is a tab stop by default (`tabIndex={0}`, `role='group'`); pass `tabIndex`, `role`,
  `aria-label` or `isDisabled` to match the content.

## Async

Three parts, one idea: a menu that is waiting is still a menu, and it says what it is doing.

```tsx
<Menu.Root emptyState={<Menu.EmptyState title='No teammates left' />}>
  {items.map((item) => <Menu.Item key={item.id}>{item.name}</Menu.Item>)}
  <Menu.LoadMore isLoading={loading} onLoadMore={loadMore} />
</Menu.Root>
```

- **`Menu.Loading`** renders a disabled row with a spinner: arrow keys skip it, screen readers hear
  "unavailable", and nothing shifts when the real items arrive.
- **`Menu.LoadMore`** is that row or a "Load more" action, depending on `isLoading` — the last row changes
  job, it does not appear and disappear.
- **`Menu.EmptyState`** is what an empty collection shows. The panel keeps its padding, so opening a menu
  with nothing in it does not jump or collapse to a hairline.

## Links

`Menu.Item` accepts `href`, `target` and `rel` and renders an anchor, so ⌘-click, middle-click and "open in
new tab" behave the way the browser says they should — a menu is not allowed to re-invent link semantics.
Keep the row's shape: the underline waits for hover, and no arrow is added by default — most of these links
stay inside the product, and an arrow on an internal route is a lie. Where a row really leaves the app, pass
`icon` or `shortcut` with your own glyph: the row offers the slot, the product decides the claim.

## Not yet

- **Density.** The density scale applies globally; there is no per-item `size`.

Async loading has shipped (`Menu.Loading`, `Menu.LoadMore`), link items render an anchor, and
`Menu.EmptyState` is what an empty collection shows — this list said otherwise until the parity audit
was re-read against the source.

## Related

Components/Select · Components/Popover · Components/Toolbar (next)
