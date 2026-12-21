---
title: Sidebar
---

# Sidebar

The rail. It collapses to 60px instead of disappearing, because a navigation that vanishes costs a click every time and gives nothing back.

<Canvas name="Playground" family="sidebar" />

## Labels are hidden, not removed

In the rail the label is clipped with the same technique as a visually-hidden utility: still in the accessibility tree, still the item's accessible name. Removing it would remove the name with it, and an icon is not a name.

The tooltip that shows the label on hover is **one** element moved between rows. One `<Tooltip>` per row turns moving the pointer down the rail into a fireworks show, and it is also more nodes than the rail has rows.

<Canvas name="Collapsed" family="sidebar" />

## Nested groups

A rail cannot expand a group inline, so `Sidebar.Group` opens a `Popover` flyout at the row. The alternative — refusing to collapse while a group is open — makes the toggle lie about what it does.

## Where the state lives

`collapsed` and `onCollapsedChange` are the component's contract; `defaultCollapsed` is the uncontrolled form. Persisting the preference belongs to the app: a component that writes to storage is a component that fights the next one, and it cannot know whether the preference is per user, per device, or per workspace.

## A row that acts, not only one that navigates

`Sidebar.Item` renders an anchor when it has an `href` and a **button** when it does not. Same box, same tokens, same radius, same `data-rdk-part` — «Notifiche» and «Proponi una modifica» open a panel rather than go anywhere, and they belong in the rail rather than beside it. An acting row never sets `aria-current`: it is not a destination.

Before this the only options were a lookalike `<Button>` — the fork this migration keeps deleting — or an anchor that lies about being a link.

```tsx
<Sidebar.Item label='Proponi una modifica' icon={<IconPlus />} onPress={openPanel} />
<Sidebar.Item label='Overview' icon={<IconGrid />} href='/overview' isCurrent />
```

## The toggle can be omitted

`showCollapseToggle={false}` on `Sidebar.Root` (or on `Sidebar.Footer`) leaves the footer's layout and pinning intact and renders no toggle — for an app whose collapse control lives in the top bar. The consumer's own control should carry `aria-expanded` and `aria-controls` pointing at the rail's body, exactly as the family's own toggle does.

The default stays `true` because a rail that can be collapsed and has no way back is a trap, and the family cannot know that a top-bar control exists.

## Three states, and how to tell them apart

`aria-current` is a wash plus a **1px inset ring**; hover is the hover surface with **no ring**; focus is a **2px offset outline**. Two of the three are accent-adjacent, which is why the `RowStates` story renders them side by side in both schemes with the current row also focused.

## Glass

`tone='glass'` is available and gated to a container of at least 1024px, with a 70% surface veil under the blur. Read the note on `AppShell`: a fixed rail with a backdrop filter re-renders on every frame while content scrolls behind it.
