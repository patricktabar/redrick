---
title: Search and results
---

# Search and results

The collection archetype: a query, its result count, the way to narrow it, the results themselves, and an
honest way out when nothing matches. This is the reference composition for the `search` archetype in
`docs/patterns/search.md`. The showcase is `SearchField` with `shape='pill'` and `surface='glass'` floating in a
sticky header over the scrolling results.

<Canvas name="SearchResults" family="search-results" />

## Brief

- **Job to be done.** The user typed something and expects a ranked answer; the page has to prove the system
  understood the query and make narrowing or recovering from zero results obvious.
- **Archetype.** `search` — see `docs/patterns/search.md`. The alternative rejected is `admin-table`: a search
  page is organised around one query and its explanation, not around a full filter workbench.
- **Keywords.** search results, search/results, query, find, filter pills, facets, typeahead, no results,
  empty state, incident search, glass search field.

## When to use

- The user has a query (or arrives from a search box) and expects results, counts and filters.
- The result set is a collection of records — incidents, documents, orders, people — that can be narrowed.
- Zero results is a real state that needs an explanation and a way back.

## When not to use

- The user is browsing a curated collection with no query — use `admin-table` or a `Page` grid.
- One record is open — use `record`; search results are a list of candidates, not the record itself.
- The task is a long form or wizard — search is not a step in a flow.

## Surface stack

1. **Canvas** — the page background is `--rdk-color-bg-canvas`.
2. **Glass / raised** — the sticky header holds `SearchField` with `shape='pill' surface='glass'`; the field's
   group uses `--rdk-color-glass`, `--rdk-color-glass-border` and `backdrop-filter: blur(--rdk-blur-surface)`.
   `SelectPanel`'s popover is the raised overlay. Glass is used only because content scrolls behind it.
3. **Surface** — the results `Table` and the filter bar sit on `--rdk-color-bg-surface` with
   `--rdk-color-border-subtle` and `--rdk-radius-surface`.

## Rhythm sequence

1. **Floating header** — a sticky band containing one pill/glass `SearchField`, centred, max width 720px
   (`calc(720px * --rdk-scale-space)`). The query stays visible and editable above the results.
2. **Page header** — eyebrow, title and the environment metadata; no second search field.
3. **Filters** — `Filter.Bar` (active pills, optional AND/OR, `+ Filter` builder) beside a `SelectPanel`
   multi-select facet. Applied filters are removable pills, one by one.
4. **Count line** — the query repeated beside the count ("128 results for 'checkout timeout'"), and the range
   ("Showing 1–8 of 128") on the trailing edge.
5. **Results** — one `Table` row per result; the identifying title is the row header, the snippet sits under
   it in `body-sm` muted, and `Highlight` marks the matched terms without changing line height.
6. **Pagination** — `Pagination.Root` states the range and lets the user move pages; never an endless scroll
   without a total.

Spacing: `--rdk-space-200` between header and filters, `--rdk-space-300` between filters, count and results,
`--rdk-space-400` inside the results panel, `--rdk-space-150`/`--rdk-space-200` inside table cells.

## Typography contract

| Element | Family / role | Notes |
| --- | --- | --- |
| Search query | `SearchField` input (`body-md`) | accessible role `searchbox`; clear button appears only with a value |
| Result title | `body-md`, weight 500 | the row's most identifying field first |
| Result id | `label-sm` in `--rdk-color-fg-muted` | `INC-4821` |
| Snippet | `body-sm` in `--rdk-color-fg-muted` | `Highlight` wraps matches in `Mark` |
| Result count | `body-md` (bold count) plus `label-sm` range | tabular numerals on the range |
| Service / identifiers | `code` role (`--rdk-font-family-code`) | machine-produced values |
| Status | `Status` (`size='sm'`) | dot + word, never colour alone |
| Severity | `Badge emphasis='outline'` | fact about the incident, not an action |

## Catalogue families, parts and tokens

- `@patricktabar/redrick-react/search-field` — `SearchField` (`label`, `placeholder`, `defaultValue`,
  `shape='pill'`, `surface='glass'`, `size`); `SearchField.Root`, `SearchField.Label`, `SearchField.Control`.
- `@patricktabar/redrick-react/filter` — `Filter.Root`, `Filter.Bar`, `Filter.Pills`, `Filter.Pill`,
  `Filter.Builder`, `Filter.Group`, `Filter.Rule`, `Filter.Field`, `Filter.Operator`, `Filter.Value`,
  `Filter.AddRule`, `Filter.RemoveRule`, `Filter.Combinator`; `type FilterField`, `type FilterValue`,
  `FILTER_FIELD_TYPES`, `FILTER_OPERATORS`, `FILTER_VALUE_EDITORS`.
- `@patricktabar/redrick-react/select-panel` — `SelectPanel.Root` (`items`, `selectionMode='multiple'`,
  `showSelected`, `defaultSelectedKeys`, `labels`), `SelectPanel.Label`, `SelectPanel.Trigger`,
  `SelectPanel.Popover`, `SelectPanel.Search`, `SelectPanel.List`, `SelectPanel.Footer`.
- `@patricktabar/redrick-react/table` — `Table.Root`, `Table.Header`, `Table.Column` (`isRowHeader`),
  `Table.Body`, `Table.Row`, `Table.Cell`.
- `@patricktabar/redrick-react/typography` — `Highlight` (`text`, `query`), `Text`, `Mark` (used by `Highlight`).
- `@patricktabar/redrick-react/status` — `Status` (`tone`, `size`).
- `@patricktabar/redrick-react/badge` — `Badge` (`tone`, `emphasis='outline'`, `size`).
- `@patricktabar/redrick-react/pagination` — `Pagination.Root` (`page`, `pageCount`, `pageSize`, `total`,
  `onPageChange`, `onPageSizeChange`).
- `@patricktabar/redrick-react/page` — `Page.Root`, `Page.Header`, `Page.Content`.
- `@patricktabar/redrick-react/info-state` — `InfoState` (`icon`, `title`, `description`, `actions`, `tone`).
- `@patricktabar/redrick-react/banner` — `Banner` (`tone`, `title`, `action`).
- `@patricktabar/redrick-react/skeleton` — `Skeleton` (`lines`, `width`, `height`).
- `@patricktabar/redrick-react/button` — `Button`.
- Tokens used: `--rdk-color-bg-canvas`, `--rdk-color-bg-surface`, `--rdk-color-bg-raised`,
  `--rdk-color-bg-field`, `--rdk-color-glass`, `--rdk-color-glass-border`, `--rdk-blur-surface`,
  `--rdk-color-border-subtle`, `--rdk-color-border-default`, `--rdk-color-fg-default`,
  `--rdk-color-fg-muted`, `--rdk-color-focus-ring`, `--rdk-radius-surface`, `--rdk-radius-pill`,
  `--rdk-space-50` through `--rdk-space-400`, `--rdk-font-family-body-md`, `--rdk-font-family-body-sm`,
  `--rdk-font-family-label-sm`, `--rdk-font-family-code`, `--rdk-z-index-sticky`, `--rdk-scale-space`.

## States and responsive

- **Ready** — query in the glass field, active filter pills, `SelectPanel` facet, results table and pagination.
- **Empty** — the query and filters stay above the list; `InfoState` names the query in its sentence, suggests
  spelling or a broader term, and offers Clear filters and Browse all incidents.
- **Loading** — the results panel keeps its box and shows `Skeleton` rows with `aria-busy='true'`; the header
  and filters stay in place.
- **Error** — a danger `Banner` explains the index outage and the results panel shows `InfoState tone='danger'`
  with Retry search.
- **Density** — switch Storybook's density toolbar; control heights, cell padding and gaps scale, type does not.
- **Theme / scheme** — switch theme toolbar across light and dark presets; the glass field keeps solid ink
  (`--rdk-color-fg-default` / `--rdk-color-fg-muted`) and falls back to `--rdk-color-bg-surface` when
  `backdrop-filter` is unsupported.
- **Responsive** — the filter bar wraps, the table scrolls inside its wrapper instead of widening the page,
  and the search field keeps `min(100%, 720px)`. See the `Narrow` story at 560px.

## Anti-cliché

- **No empty page with no explanation.** The empty state repeats the query and offers a way out.
- **No filter that reloads the page.** Pills and the builder edit structured `FilterValue` data; removing a pill
  is one click.
- **No highlighting that changes line height.** `Highlight` uses `Mark` inline inside the existing role.
- **No "0 results" in error tone.** Zero results is neutral `InfoState`; a failed index is a `danger` banner.
- **No glass on a flat form.** The glass field sits only in the floating header over scrolling results.
- **No endless scroll without a total.** Pagination states the shown range and the total.

## Known gaps

- There is no dedicated search-result-row family; result rows are `Table` cells composed with `Highlight`.
- `Filter` emits structured rules and does not evaluate data; the story filters visually and the product owns
  applying rules to its query.
- `SelectPanel` is a popover facet picker, not a persistent left-rail facet list; a wide-screen facet rail
  would be a composition of `Checkbox`/`SelectPanel` with its own gap ticket if it recurs.
- Search history, suggestions and typeahead are not in the catalogue; the `SearchField` is the input, not a
  command palette.
