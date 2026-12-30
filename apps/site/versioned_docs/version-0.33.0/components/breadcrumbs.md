---
title: Breadcrumbs
---

# Breadcrumbs

## Breadcrumbs

## Purpose

Shows where the current page sits in the hierarchy and offers one-click access to ancestors. It reflects structure, not history.

## Anatomy

| Part               | RAC export    | Responsibility                                 |
| ------------------ | ------------- | ---------------------------------------------- |
| `Breadcrumbs.Root` | `Breadcrumbs` | renders an `<ol>` with the collection's label  |
| `Breadcrumbs.Item` | `Breadcrumb`  | one level; the last item gets `data-current`   |
| `Breadcrumbs.Link` | `Link`        | the ancestor link; the last item is plain text |

## Usage

```tsx

<nav aria-label='Breadcrumb'>
  <Breadcrumbs.Root>
    <Breadcrumbs.Item>
      <Breadcrumbs.Link href='/'>Home</Breadcrumbs.Link>
    </Breadcrumbs.Item>
    <Breadcrumbs.Item>
      <Breadcrumbs.Link>Apollo</Breadcrumbs.Link>
    </Breadcrumbs.Item>
  </Breadcrumbs.Root>
</nav>;
```

<Canvas name="Playground" family="breadcrumbs" />

## Deep hierarchies

Separators are drawn with CSS so they stay decorative and out of the accessibility tree.

<Canvas name="Long" family="breadcrumbs" />

## Tokens

| Variable                    | Default               |
| --------------------------- | --------------------- |
| `--rdk-breadcrumbs__link`   | link colour and hover |
| `--rdk-color-border-strong` | separator colour      |

## Accessibility

- React Aria 1.22 renders an ordered list, not a `nav` element: wrap it in `<nav aria-label="Breadcrumb">` yourself for the landmark.
- The last item is marked `data-current` and rendered without `href`.
- Keep labels to the page name; the hierarchy is already implied by position.

## Composition recipes

**Project page**

```tsx
<nav aria-label='Breadcrumb'>
  <Breadcrumbs.Root>
    <Breadcrumbs.Item>
      <Breadcrumbs.Link href='/'>Home</Breadcrumbs.Link>
    </Breadcrumbs.Item>
  </Breadcrumbs.Root>
</nav>
```

**Invoice detail**

```tsx
<Breadcrumbs.Item>
  <Breadcrumbs.Link href='/invoices'>Invoices</Breadcrumbs.Link>
</Breadcrumbs.Item>
```

**Truncated middle**

```tsx
<Breadcrumbs.Item>
  <Breadcrumbs.Link href='#'>…</Breadcrumbs.Link>
</Breadcrumbs.Item>
```

## Do / Don't

| Do                               | Don't                           |
| -------------------------------- | ------------------------------- |
| Wrap it in a nav landmark        | Assume RAC creates the landmark |
| Link every level except the last | Link the current page to itself |
| Put it above the page title      | Put it in the footer            |

## Long paths

`maxItems` folds the middle of a path: the first item, an ellipsis that opens the hidden ones, and the
last `maxItems - 2`. The current page is never hidden — a breadcrumb that hides where you are is a
navigation dead end.

```tsx
<Breadcrumbs.Root maxItems={4}>…</Breadcrumbs.Root>
```

The count is deliberate rather than measured: a width-based collapse needs an answer for what happens
while the user resizes, and a jumping path is worse than a path that folds at a predictable depth.

## Not yet

- **Loading skeleton.** No skeleton variant.

## Related

Components/Tabs · Components/Link · guides/navigation
