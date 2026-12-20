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

## Glass

`tone='glass'` is available and gated to a container of at least 1024px, with a 70% surface veil under the blur. Read the note on `AppShell`: a fixed rail with a backdrop filter re-renders on every frame while content scrolls behind it.
