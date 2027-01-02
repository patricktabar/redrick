---
title: Composition
---

# Composition

A design system is not a set of components, it is a small number of shapes that get used over and over.
Each recipe below is one of those shapes, written with the families that exist in the package — the answer
to "how do we build this here", not "what props does it take".

Every recipe is a `##` section, which is the unit `search_docs` in the MCP server returns. If you are an
agent: search for the shape you are about to build before you build it.

A recipe is a block. A whole page — its order, its rhythm, its type roles, what not to do — lives in
`docs/patterns/`, and the MCP server answers it with `plan_page`: give it an intent ("a page to watch
deploys and act on failures") and it names the archetype, or says it has none rather than guessing. A match
needs a keyword from the pattern's `intent:` list, and those lists are English: an intent in another language
comes back with no match and the words it read, not a confident wrong archetype.


## Composition Brief (before code)

Write this before any implementation, and stop for approval.

1. **Visual archetype** — the page shape (dashboard, record, search, settings, first-run, landing, pricing, catalog) and why it fits the content; name the alternative you rejected. The archetypes live in `docs/patterns/`; `plan_page` names the matching one from an intent.
2. **Surface stack** — canvas, surface, raised, sunken by token (`--rdk-color-bg-canvas`, `--rdk-color-bg-surface`, `--rdk-color-bg-raised`, `--rdk-color-bg-sunken`); where a hairline separator is enough; where you deliberately use neither border nor shadow (`foundations/elevation`, `guides/shape-and-surface`).
3. **Visual rhythm** — the sequence of densities: a wide hero, a dense data band, a narrow text block; what repeats and where the eye rests. Uniform padding everywhere is a cliché.
4. **Typography contract** — roles, not ad-hoc sizes: serif for display/headline, sans for body, controls and large metrics, mono for identifiers and code; `tabular-nums` for metrics and tables; tracking only on uppercase labels; the maximum measure in `ch` (60–75 for body).
5. **Anti-cliché** — three obvious choices you will not make here, each with the alternative you choose instead (a grid of three equal cards, an icon in a circle above the title, the same padding on every section).
6. **Catalogue proof** — every family, part, prop and token named in the brief must exist in the MCP (`search_docs`, `list_tokens`). If a pattern is missing, say so and propose the closest composition; a gap becomes a ticket, not an invented component.
7. **Interaction & state contract** — empty, loading, error, disabled, selected; keyboard and focus order; dismissal and focus return for popover/menu/dialog; hover-only actions also appear on `:focus-within` and stay visible under `@media (pointer: coarse)`; no drag-only interaction.
8. **Responsive, density and accessibility** — breakpoints/containers and what collapses first; `data-rdk-density` where the surface is dense; touch floor 44px; tone pairs from the contrast-checked palette; visible focus; accessible names; reduced motion.

If the brief needs data the repo cannot answer (the audience, the one action that matters, the content volume), ask at most two questions before writing it; do not ask what the MCP or the catalogue can answer.

## Product card

A tile is the card: a face, a title, one line of description, and something in the corner. `interactive`
is what makes it a link target — a static tile is a panel, and the difference has to be real, because a
card that looks pressable and is not is the most common lie in a product page.

```tsx

<Tile
  href='/products/kiln-7'
  interactive
  media={<img src={photo} alt='' width={96} height={96} />}
  title='Terracotta Kiln VII'
  description='Fired to cone 6 — 1,220 °C, glaze load in progress.'
  meta={<Badge tone='success'>In stock</Badge>}
/>;
```

Rules the card inherits rather than decides: the title is `title-md`, the description is `body-sm` in
`fg-muted`, the meta sits at the top-end corner. If you find yourself adding a second description line,
the card wants a different family (`DescriptionList` inside a `Dialog`, or a row in a table).

## Settings row

Label, one line of consequence, control on the end. The description is not decoration: it is the only
place a user learns what the switch does to their data.

```tsx

<div className='settings-row'>
  <div>
    <label htmlFor='auto-deploy'>Auto-deploy on push to main</label>
    <p>Every merge deploys to production without a review step.</p>
  </div>
  <Switch id='auto-deploy' defaultSelected />
  <ActionButton label='More about auto-deploy' icon={<IconInfo />} size='sm' />
</div>;
```

A row is a row of the page grid, not a card: settings inside cards read as separate products. Rows are
separated by `border-subtle`, never by a shadow.

## Empty state

`InfoState` is the shape: an icon, a title, one sentence about what is missing, and at most two actions.
The first action is the way forward; there is no second action unless the user could reasonably want the
other one first.

```tsx

<InfoState
  icon={<IconFile />}
  title='No invoices yet'
  description='Invoices appear here once a plan is billed. You can create one by hand for anything billed outside the product.'
  actions={
    <>
      <Button>Create invoice</Button>
      <Button emphasis='ghost'>Read how billing works</Button>
    </>
  }
/>;
```

An empty state is not a spinner and not a placeholder: if data is still loading, use `Skeleton` inside the
same box the data will occupy, so the layout does not move twice.

## Table with search and filters

The list is the page, so its controls sit in the page header, not in a toolbar strip that appears on
scroll. Filters are `SegmentedControl` when the set is small and fixed, `Select` when it is long.

```tsx

<Page.Content>
  <SearchField aria-label='Search services' placeholder='Search services' />
  <SegmentedControl aria-label='Filter' defaultSelectedKey='all'>
    <SegmentedControl.Item id='all'>All</SegmentedControl.Item>
    <SegmentedControl.Item id='failing'>Failing</SegmentedControl.Item>
  </SegmentedControl>
  <DataTable data={rows} columns={columns} aria-label='Services' />
</Page.Content>;
```

`data` and `columns` must be identity-stable between renders — TanStack memoises the row model against
both, and a fresh literal every render is an infinite loop, not an optimisation.

## Form section

One `Form`, one column, fields in the order they are answered. The submit sits at the end of the column,
not floating in a sticky bar: a sticky bar hides the field the validation just complained about.

```tsx

<Form onSubmit={save}>
  <TextField.Root name='name' isRequired>
    <TextField.Label>Workspace name</TextField.Label>
    <TextField.Group><TextField.Control /></TextField.Group>
    <TextField.Description>Shown to everyone you invite.</TextField.Description>
  </TextField.Root>
  <TextField.Root name='slug' isPending={checking}>
    <TextField.Label>URL</TextField.Label>
    <TextField.Group><TextField.Addon>acme.app/</TextField.Addon><TextField.Control /></TextField.Group>
  </TextField.Root>
  <Button type='submit'>Save workspace</Button>
</Form>;
```

## Destructive confirmation

A dialog, an explicit title, the object's name in the body, and the dangerous action on the end. The
confirm button is `tone='danger'` and the copy says what is lost, not "are you sure".

```tsx
<Dialog.Trigger>
  <Button tone='danger' emphasis='outline'>Delete project</Button>
  <Dialog.Overlay>
    <Dialog.Panel role='alertdialog' size='sm'>
      <Dialog.Title>Delete “Redrick Console”?</Dialog.Title>
      <Dialog.Description>
        Deployments, environment variables and the domain binding are removed. This cannot be undone.
      </Dialog.Description>
      <Dialog.Footer>
        <Button emphasis='ghost' slot='close'>Cancel</Button>
        <Button tone='danger' onPress={remove}>Delete project</Button>
      </Dialog.Footer>
    </Dialog.Panel>
  </Dialog.Overlay>
</Dialog.Trigger>
```

## KPI card

`MetricsCard` exists because a number needs its context: the value, the delta, and what the delta is
measured against. A bare number floating in a box is a decorative statistic.

```tsx
<MetricsCard
  label='Build minutes'
  value='2,140'
  unit='of 5,000'
  delta={{ value: '+12%', direction: 'up', tone: 'warning' }}
  comparison='vs. last 30 days'
>
  <ProgressBar aria-label='Build minutes used' value={42} />
</MetricsCard>
```

## Record header

Breadcrumbs, the object's name, its status, and the actions — in that order, in one `Page.Header`. Status
before actions: a user reads what the thing is before what they can do to it.

```tsx
<Page.Header>
  <Breadcrumbs.Root>
    <Breadcrumbs.Item><Breadcrumbs.Link href='/projects'>Projects</Breadcrumbs.Link></Breadcrumbs.Item>
    <Breadcrumbs.Item><Breadcrumbs.Link>Console</Breadcrumbs.Link></Breadcrumbs.Item>
  </Breadcrumbs.Root>
  <Page.Title>Redrick Console</Page.Title>
  <Status tone='success' label='Healthy' pulse />
  <Button emphasis='outline'>Settings</Button>
</Page.Header>
```

## Migrating an existing UI

When the source is HTML you already wrote, the shape survives and the words change:

| HTML you have | Redrick you want | What changes |
| --- | --- | --- |
| `<button class="btn primary">` | `Button` | emphasis/tone replace the class; `onPress`, not `onClick` |
| `<a class="link">` | `Link` | `tone` for emphasis; external links add `target` + a glyph |
| `<input type="text">` + loose `<label>` | `TextField.Root` with `Label`/`Control` | the label is a part, so `aria-describedby` cannot be forgotten |
| `<select>` | `Select` | options are a collection, not children |
| `<table>` with sorting | `DataTable` | columns are data, not markup; cells come from `numberCell`/`statusCell` |
| `<dialog>` or a fixed div overlay | `Dialog` | focus, scroll lock and Escape stop being your code |
| `<div class="card">` | `Tile` | the card is media + title + description + meta, not arbitrary children |
| `<details>` | `Disclosure` | one open at a time inside a `Group` |
| inline `style="color: …"` | a token or a `tone` prop | literal colours are what a theme cannot repaint |

The migration is not a rewrite of the CSS: it is a decision per element about which family owns the
behaviour. Anything that keeps its own event handling after the swap was not migrated, it was restyled.