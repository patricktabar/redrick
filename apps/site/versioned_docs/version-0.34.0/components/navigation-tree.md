---
title: NavigationTree
---

# NavigationTree

## NavigationTree

## Purpose

A tree whose rows are links: the same hierarchy as Tree, but every item navigates. Use it for documentation sidebars and settings with nested sections; use Tree when selecting a node changes state on the same page.

## Anatomy

| Part                                      | RAC export                       | Responsibility                             |
| ----------------------------------------- | -------------------------------- | ------------------------------------------ |
| `NavigationTree.Root`                     | `NavigationTree`                 | collection; nested items go inside an item |
| `NavigationTree.Item`                     | `NavigationTreeItem`             | one link row; `href` navigates             |
| `NavigationTree.ItemContent`              | `NavigationTreeItemContent`      | row content wrapper                        |
| `NavigationTree.Section / .SectionHeader` | `NavigationTreeSection / Header` | grouping                                   |

## Usage

```tsx

<NavigationTree.Root aria-label='Docs'>
  <NavigationTree.Item
    id='guides'
    textValue='Guides'
    href='/guides'
  >
    <NavigationTree.ItemContent>Guides</NavigationTree.ItemContent>
  </NavigationTree.Item>
</NavigationTree.Root>;
```

<Canvas name="Playground" family="navigation-tree" />

## Verification note

Like Tree, this family cannot run in jsdom — RAC's shadow-aware focus utilities need a real layout engine. It is verified in Storybook, and the wrapper's parts and tokens are what Redrick owns.

## Tokens

| Variable                   | Default              |
| -------------------------- | -------------------- |
| `--rdk-nav-tree__item`     | row padding and type |
| `--rdk-tone-accent-subtle` | current page         |

## Accessibility

- Rows are links; the current page should carry `aria-current="page"` and picks up the accent fill.
- Nested trees need their own `aria-label`.
- Collapsing a branch that contains the current page must not lose the focus position.

## Composition recipes

**Docs sidebar**

````tsx
<NavigationTree.Root aria-label="Docs">…</NavigationTree.Root>```

**Settings sections**

```tsx
<NavigationTree.Item id="billing" href="/settings/billing">…</NavigationTree.Item>```

**Current page**

```tsx
<NavigationTree.Item id="layout" href="/guides/layout" aria-current="page">…</NavigationTree.Item>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use it for navigation | Use it to select a node on the same page — that is Tree |
| Mark the current page | Leave the highlight to hover only |
| Keep depth to three levels | Nest until the sidebar is a maze |

## Related

Components/Tree · Components/Breadcrumbs · guides/navigation
````
