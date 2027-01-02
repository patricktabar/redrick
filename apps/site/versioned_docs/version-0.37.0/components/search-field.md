---
title: SearchField
---

# SearchField

## SearchField

## Purpose

Filters a visible collection. It differs from TextField in three ways: the accessible role is `searchbox`, the browser offers no autofill, and the clear button appears only when there is a query.

## Anatomy

| Part                  | RAC export    | Responsibility                                                                       |
| --------------------- | ------------- | ------------------------------------------------------------------------------------ |
| `SearchField.Root`    | `SearchField` | root; provides `state` and `isEmpty` to the render props                             |
| `SearchField.Label`   | `Label`       | visible label above the field; associated with the input; wins over the `label` prop |
| `SearchField.Control` | `Input`       | `role=searchbox`; the bordered group renders the icon and clear button around it     |
| `__group`             | `—`           | bordered field box                                                                   |
| `__icon`              | `—`           | magnifier, `aria-hidden`                                                             |
| `__clear`             | `Button`      | real button, labelled "Clear search", calls `state.setValue('')`                     |

`SearchField` also works as the root directly (`<SearchField label='…' />`) for dense toolbars with no room
for a visible label: the `label` prop becomes the input's `aria-label`, defaulting to `Search`. When a
`SearchField.Label` is rendered, it is the accessible name and the prop does not shadow it.

## Usage

```tsx
<SearchField.Root>
  <SearchField.Label>Search invoices</SearchField.Label>
  <SearchField.Control placeholder='Invoice ID or customer' />
</SearchField.Root>
```

<Canvas name="WithVisibleLabel" family="search-field" />

For a dense toolbar with no visible label:

```tsx
<SearchField
  label='Search invoices'
  placeholder='Invoice ID or customer'
  onInput={filter}
/>
```

<Canvas name="Playground" family="search-field" />

## With a query

The clear affordance is a button, not an icon with a click handler, so it is reachable by keyboard and announced.

<Canvas name="WithValue" family="search-field" />

## Sizes

<Canvas name="Sizes" family="search-field" />

## Tokens

| Variable              | Default                                   |
| --------------------- | ----------------------------------------- |
| `--rdk-search__input` | transparent input inside the bordered box |
| `--rdk-search__clear` | 20px square hit area                      |
| `--rdk-search`        | 240px default width × scale               |

## Accessibility

- Role is `searchbox`, not `textbox` — screen readers announce it as search.
- `SearchField.Label` renders a visible label and associates it with the input (`htmlFor`/`id` plus `aria-labelledby`); it wins over the `label` prop when both are present.
- With neither a visible label nor the `label` prop, the input keeps the default name `Search`.
- The native browser clear button is hidden so there is one affordance, not two.
- Debounce remote filtering; do not fire a request per keystroke.

## Composition recipes

**Filtering a table**

```tsx
<SearchField label="Search invoices" onInput={setQuery} />
<Table … />
```

**Compact toolbar**

```tsx
<div style={{ display: 'flex', gap: 8 }}>
  <SearchField
    label='Search'
    size='sm'
  />
  <Button emphasis='outline'>Filter</Button>
</div>
```

**Clearing on navigation**

```tsx
<SearchField
  key={route}
  label='Search'
  defaultValue=''
/>
```

## Do / Don't

| Do                               | Don't                                     |
| -------------------------------- | ----------------------------------------- |
| Keep the search scoped: label it | Use the placeholder as the only name      |
| Hide the clear button when empty | Show a clear button with nothing to clear |
| Debounce remote queries          | Query on every keystroke                  |

## Related

Components/TextField · Components/Table (next) · guides/i18n

## Shape and surface

`shape='pill'` and `surface='glass'` make the toolbar search a glass capsule over the page. Solid ink
stays on the input and placeholder, the focus ring stays visible, and `@supports not (backdrop-filter:
blur(1px))` falls back to `--rdk-color-bg-surface`. The pill corner travels to the clear button; the
axes are `data-shape` and `data-surface` on the root.

```tsx
<SearchField
  label='Search invoices'
  placeholder='Invoice ID or customer'
  shape='pill'
  surface='glass'
/>
```

<Canvas name="PillGlass" family="search-field" />

| Variable              | Default                                                        | Purpose                           |
| --------------------- | -------------------------------------------------------------- | --------------------------------- |
| `--rdk-search-radius` | `--rdk-radius-control` (`--rdk-radius-pill` on `shape='pill'`) | the group and clear-button corner |
| `--rdk-color-glass`   | glass fill                                                     | `surface='glass'` background      |
| `--rdk-blur-surface`  | `--rdk-blur-md`                                                | glass backdrop blur               |
