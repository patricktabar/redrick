---
title: Tabs
---

# Tabs

## Tabs

## Purpose

Switches between sibling views of the same object. Tabs are not navigation: all panels belong to one page and one URL. For separate pages use `NavTabs` (a server-safe `<nav>` of links) or `Link`; for progressive disclosure inside a panel use Disclosure.

## Anatomy

| Part          | RAC export  | Responsibility                                   |
| ------------- | ----------- | ------------------------------------------------ |
| `Tabs.Root`   | `Tabs`      | selection and panel wiring                       |
| `Tabs.List`   | `TabList`   | roving focus, arrow keys, `aria-label`           |
| `Tabs.Tab`    | `Tab`       | one panel's trigger; `id` matches a panel        |
| `Tabs.Panel`  | `TabPanel`  | the content for one id                           |
| `Tabs.Panels` | `TabPanels` | optional wrapper when all panels render together |

## Usage

```tsx

<Tabs.Root defaultSelectedKey='overview'>
  <Tabs.List aria-label='Project sections'>
    <Tabs.Tab id='overview'>Overview</Tabs.Tab>
    <Tabs.Tab id='activity'>Activity</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel id='overview'>…</Tabs.Panel>
  <Tabs.Panel id='activity'>…</Tabs.Panel>
</Tabs.Root>;
```

<Canvas name="Playground" family="tabs" />

## Disabled tabs

Disabled tabs stay in the tab order for arrow navigation but cannot be selected.

<Canvas name="WithDisabled" family="tabs" />

## Tokens

| Variable                    | Default                 |
| --------------------------- | ----------------------- |
| `--rdk-tabs-indicator`      | --rdk-tone-accent-solid |
| `--rdk-color-border-subtle` | baseline under the list |

## Accessibility

- `role="tablist"`/`tab`/`tabpanel` with `aria-selected` and `aria-controls` handled by RAC.
- Arrow keys move between tabs; only the selected panel is in the DOM unless you use `Tabs.Panels`.
- The list must have an accessible name when the context is not obvious.

## Composition recipes

**Project sections**

```tsx
<Tabs.Root defaultSelectedKey='overview'>
  <Tabs.List aria-label='Sections'>
    <Tabs.Tab id='overview'>Overview</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel id='overview'>…</Tabs.Panel>
</Tabs.Root>
```

**Settings groups**

```tsx
<Tabs.List aria-label='Settings'>
  <Tabs.Tab id='profile'>Profile</Tabs.Tab>
  <Tabs.Tab id='billing'>Billing</Tabs.Tab>
</Tabs.List>
```

**Lazy panels**

```tsx
<Tabs.Root>
  <Tabs.List aria-label='Sections'>…</Tabs.List>
  <Tabs.Panels>
    <Tabs.Panel id='a'>…</Tabs.Panel>
  </Tabs.Panels>
</Tabs.Root>
```

## Do / Don't

| Do                                    | Don't                                                   |
| ------------------------------------- | ------------------------------------------------------- |
| Keep panel state alive when switching | Remount expensive panels on every switch                |
| Use tabs for sibling views            | Use them as the primary site navigation                 |
| Name the list                         | Leave `aria-label` off when there is no visible heading |

## Activation

Tabs follow the WAI-ARIA pattern: arrow keys move focus, and the panel follows focus
(`keyboardActivation='automatic'`, React Aria's default). When selecting a tab is expensive — it
fetches, it writes, it starts a job — pass `keyboardActivation='manual'` on `Tabs.Root`: arrows move
focus, Enter or Space selects. The prop reaches React Aria untouched.

```tsx
<Tabs.Root keyboardActivation='manual'>
  <Tabs.List aria-label='Billing'>
    <Tabs.Tab id='usage'>Usage</Tabs.Tab>
    <Tabs.Tab id='invoices'>Invoices</Tabs.Tab>
  </Tabs.List>
</Tabs.Root>
```

## The indicator

One element, measured from the selected tab, moved with `translate` + `scale` (260ms, `--rdk-easing-standard`,
none under reduced motion). It lives in the bar around the list, not inside the list: the list scrolls, and
anything inside a scroll container is clipped exactly at the edge the underline has to touch — which is why
the underline used to look thinner than its vertical twin.

`Tabs.Indicator` is not a part you place: the list renders it, because the geometry belongs to the list.

## Variants

| Variant | Selected tab | Use |
| --- | --- | --- |
| `line` (default) | underline slides | app sections, the common case |
| `enclosed` | raised pill inside a track | filters and mode switches that read as one control |
| `soft` | quiet fill, no underline | dense toolbars where a track is too loud |

`enclosed` and `soft` hide the indicator on purpose: two signals for one state is one too many.

Padding is part of the variant, not of the tab: `enclosed` gives the label 16px each side inside a track
that hugs its segments and insets the selected pill by 4px; `soft` gives 12px each side and no track;
`line` stays at 4px, because its underline is the width of the tab and a wide box would stretch it.

## Sizes

`size='sm' | 'md' | 'lg'` follows the same control ladder as buttons and fields.

## Vertical

`orientation='vertical'` on `Tabs.Root` turns the indicator to the side and lays the panels beside the
list. React Aria owns the arrow-key behaviour for both orientations; the CSS only moves the rule.

```tsx
<Tabs.Root orientation='vertical'>…</Tabs.Root>
```

## Overflow

When the tabs do not fit, the list keeps scrolling and a **More** menu appears beside it:

```tsx
<Tabs.List moreLabel='More sections'>…</Tabs.List>
```

Two decisions behind it:

- **The menu is a jump list, not a second home for tabs.** Hiding the overflowed tabs would leave them
  in React Aria's collection, so arrow keys would move the selection to tabs nobody can see. The menu
  selects; nothing is removed.
- **The trigger appears only when the row overflows by more than its own width.** Without that
  hysteresis the component flips forever: adding the trigger shrinks the row, which makes the row
  "fit", which removes the trigger.

## Not yet

- **Lazy panels.** Every panel renders; deferring the content of an unselected tab is left to the
  consumer.

## Related

Components/Disclosure · Components/Link · Components/NavTabs · guides/navigation

## Overflowing: the selected tab comes into view

A tab row that does not fit scrolls, and a `Menu` trigger appears for jumping. Selecting a tab that is out of sight — an
arrow key past the edge, a keyboard user on a phone-sized window — scrolls it into the visible run, so the tab and its
underline never sit past the edge. Manual scrolling keeps the underline on the selected tab as it moves, and hides it once
the tab is entirely out of view: a marker for something nobody can see is a stray line, not a signal.

The indicator is a sibling of the scrolling list, measured in the bar's coordinates, so the bar clips its inline axis. That
is also why the scroll offset is *not* added to the measurement — an element outside the scroller already moves with it.

