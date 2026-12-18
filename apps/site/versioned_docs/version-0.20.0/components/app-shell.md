---
title: AppShell
---

# AppShell

The chrome around the content: a rail, a header, and the page. It decides "narrow" by the **container**, not the viewport.

<Canvas name="Playground" family="app-shell" />

## Narrow is a container question

`AppShell.Root` sets `container-type: inline-size`, and the only media query in the file is a container query. That is deliberate: an app rendered inside a panel is not a phone, and a viewport query would turn its sidebar into a sheet because the *window* is small even though the app has 1200px.

The threshold is exported as `APP_SHELL_NARROW_AT`. Below it the rail is replaced by a `Sheet` and the toggle moves to the header.

## Elevation is a surface

The rail takes `tone='sunken' | 'raised' | 'plain'`. Elevation in this system is a rung on the surface ladder plus a hairline, not a stack of shadows.

The defaults are not the same in both schemes: sunken in light, because a rail slightly darker than the page reads as chrome around a sheet; raised in dark, because that same rail disappears into the black. A rail that is invisible in one of two schemes is not a style, it is a bug.

## Glass, and why it is not the default

`tone='glass'` exists and is gated to a container of at least 1024px with a 70% surface veil under the blur. A fixed rail with a `backdrop-filter` re-renders on every frame while content scrolls behind it, which is the worst possible element to blur in an application with long tables. Given an image or a gradient behind it, and room to be still, it is beautiful; given a scrolling table, it costs frames for nothing.

## The rail

<Canvas name="Rail" family="app-shell" />

Collapsing keeps every destination: the rail is 60px, labels are visually hidden but not removed — a label that is removed takes the accessible name with it — and the tooltip that shows them is **one** element moved between rows, not one per row.

Nested groups cannot expand inline in a rail, so `Sidebar.Group` opens a `Popover` flyout. The alternative, refusing to collapse while a group is open, makes the toggle lie about what it does.

<Canvas name="Narrow" family="app-shell" />
