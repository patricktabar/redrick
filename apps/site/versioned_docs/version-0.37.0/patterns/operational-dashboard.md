---
title: Operational dashboard
---

# Operational dashboard

A compact, technical screen for someone who returns every day to see whether production is healthy and to
act on the exception. This is the reference composition for the `dashboard` archetype in `docs/patterns/dashboard.md`:
a rail, a page header, one exception banner, an asymmetric KPI strip, one dense table and one raised insight
panel. It is a recipe, not a layout component.

<Canvas name="OperationalDashboard" family="operational-dashboard" />

## Brief

- **Job to be done.** Answer "is anything broken right now, and what do I do about it?" in one scan, then let
  the reader drill into the list that needs work.
- **Archetype.** `dashboard` — see `docs/patterns/dashboard.md`. The alternative rejected is a record page:
  a dashboard is about the health of a system, not one object.
- **Keywords.** operational dashboard, ops dashboard, monitoring, production health, KPI strip, dense table,
  deploy failures, incident triage, queue depth, error rate, latency.

## When to use

- The user is on call, owns a service or checks production every morning.
- Exceptions exist and the first job is to see them, then inspect the build or incident list behind them.
- The same page is revisited with fresh numbers; comparisons, time windows and states matter.

## When not to use

- A single record, order or project has the reader's attention — use the `record` or `list-detail` archetype.
- The page is a report to read once, not a surface to monitor — use `Page` with prose, charts or `DescriptionList`.
- There is nothing to act on and no comparison to make; a static summary is a `Tile` board, not a dashboard.

## Surface stack

Three rungs of the existing surface ladder, with no extra card nested inside another:

1. **Canvas** — `AppShell.Root` paints `--rdk-color-bg-canvas`; `Sidebar.Root` sits on its own rail surface.
2. **Surface** — `MetricsCard` and the primary `DataTable` panel sit on `--rdk-color-bg-surface`, with
   `--rdk-color-border-subtle` and `--rdk-radius-surface`.
3. **Raised** — the single insight panel is the one raised object: `--rdk-color-bg-raised` plus
   `--rdk-shadow-surface`. `Tabs` and `Table` live inside it without a second card wrapper.

`Banner` is the one in-flow message and uses its own tone tokens; it never becomes a card.

## Rhythm sequence

The order is the argument: exception first, then the numbers, then the work, then the explanation.

1. `AppShell.Header` — product and environment on the left, live `Status` and the one runbook action on the end.
2. `Page.Header` — eyebrow, title, description, status metadata and at most two actions (one primary).
3. `Banner` — only when something is wrong right now. Healthy state removes it and leaves the space empty.
4. `MetricsCard` strip — four cards, not three equal tiles. The first card (error rate) is wider
   (`flex: 2`) and carries the decision; the other three are single-column comparisons.
5. Primary list — `DataTable` inside a surface panel, with sorting and selection, no toolbar strip.
6. Insight panel — raised section with `Tabs` for by-error / by-route / by-region and a compact `Table`.

Spacing comes from the tokens: `--rdk-space-300` between KPI cards and blocks, `--rdk-space-400` inside
panels, `--rdk-space-200` inside a card. The page header and blocks use the `Page` rhythm.

## Typography contract

| Element | Family / role | Notes |
| --- | --- | --- |
| Page title | `Page.Header` (`headline-md`, serif) | one `h1` per page |
| Section heading | `Heading level={2} size='title-sm'` | sans, never a second headline |
| Metric value | `MetricsCard` (`title-lg`, `tabular-nums`) | `value` is a formatted string |
| Metric label | `MetricsCard` (`label-md`) | muted ink |
| Metric delta / comparison | `label-sm`, `tabular-nums` | arrow carries direction, tone carries judgement |
| Table body | `DataTable` cells (`body-sm` for code/numbers, `body-md` for row header) | `numberCell` right-aligns figures |
| Secondary text | `body-sm` in `--rdk-color-fg-muted` | time window, counts, last seen |
| Identifiers | `code` / `--rdk-font-family-code` | commits, error signatures, regions |

## Catalogue families, parts and tokens

- `@patricktabar/redrick-react/app-shell` — `AppShell.Root`, `AppShell.Header`, `AppShell.Content`.
- `@patricktabar/redrick-react/sidebar` — `Sidebar.Root`, `Sidebar.Section`, `Sidebar.Item`, `Sidebar.Group`,
  `Sidebar.Footer`; `tone='sunken' | 'raised' | 'plain'` and the `footer` slot for the account row.
- `@patricktabar/redrick-react/page` — `Page.Root` (`width='wide'`), `Page.Header` (`eyebrow`, `title`,
  `description`, `metadata`, `actions`), `Page.Content`.
- `@patricktabar/redrick-react/metrics-card` — `MetricsCard` (`label`, `value`, `unit`, `delta`, `comparison`,
  `children`); `delta.tone` is one of `METRIC_DELTA_TONES` and `delta.direction` is `'up' | 'down' | 'flat'`.
- `@patricktabar/redrick-react/banner` — `Banner` (`tone='warning' | 'danger'`, `title`, `action`, `emphasis`).
- `@patricktabar/redrick-react/status` — `Status` (`tone`, `size`, `pulse`, label as children or `label`).
- `@patricktabar/redrick-react/badge` — `Badge` (`tone`, `emphasis='outline'`, `size`).
- `@patricktabar/redrick-react/button` — `Button` (`emphasis`, `size`, `startIcon`).
- `@patricktabar/redrick-react/tabs` — `Tabs.Root`, `Tabs.List`, `Tabs.Tab`, `Tabs.Panel`.
- `@patricktabar/redrick-react/table` — `Table.Root`, `Table.Header`, `Table.Column`, `Table.Body`, `Table.Row`,
  `Table.Cell`.
- `@patricktabar/redrick-react/info-state` — `InfoState` (`tone`, `title`, `description`, `actions`).
- `@patricktabar/redrick-react/skeleton` — `Skeleton` (`lines`, `width`, `height`).
- `@patricktabar/redrick-react/typography` — `Heading`, `Text`.
- `@patricktabar/redrick-data-table` — `DataTable`, `titleCell`, `statusCell`, `codeCell`, `personCell`,
  `numberCell`, `dateCell`, `type DataTableColumn`, `type CellTone`.
- Tokens used: `--rdk-color-bg-canvas`, `--rdk-color-bg-surface`, `--rdk-color-bg-raised`,
  `--rdk-color-border-subtle`, `--rdk-color-fg-default`, `--rdk-color-fg-muted`, `--rdk-color-fg-label`,
  `--rdk-shadow-surface`, `--rdk-radius-surface`, `--rdk-space-50` through `--rdk-space-600`,
  `--rdk-font-family-headline-md`, `--rdk-font-family-title-sm`, `--rdk-font-family-label-sm`,
  `--rdk-font-family-body-sm`, `--rdk-font-family-code`, `--rdk-scale-space`.

## States and responsive

- **Healthy** — no banner, success `Status`, the list still present (see the `Healthy` story). A banner that
  says "all good" is omitted by design.
- **Loading** — `Skeleton` fills the same KPI, list and insight boxes with `aria-busy='true'`, so the layout
  does not move twice.
- **Empty** — the primary list panel keeps its heading and shows `InfoState`; metrics stay visible.
- **Error** — `Banner tone='danger'` explains the stale telemetry and the list panel shows `InfoState tone='danger'`
  with Retry and Runbook.
- **Density** — switch Storybook's density toolbar between `compact`, `comfortable` and `spacious`; only space
  scales, type stays fixed.
- **Theme / scheme** — switch the theme toolbar across the shipped light and dark presets; the surface ladder
  and glass/raised tokens resolve per scheme.
- **Responsive** — below `720px` of the shell's own inline size (`APP_SHELL_NARROW_AT`) the rail becomes a
  `Sheet` and the header reserves room for its trigger; `Page` drops its header actions under `34rem`; the
  flex KPI strip wraps. See the `Narrow` story at 620px.

## Anti-cliché

- **No three equal cards.** The KPI strip is asymmetric: one wide decision card plus three supporting metrics.
- **No icon-in-circle headings.** Section headings are text; icons appear only in navigation and controls.
- **No card inside a card.** Panels sit on the page canvas; the insight panel is the one raised surface and
  contains `Tabs` + `Table` directly.
- **No banner saying everything is fine.** The banner exists only for a live exception.
- **No bare number.** Every metric has a unit, delta and comparison; a number without "compared to what" is
  trivia.
- **No chart without a time window**; the insight panel states "last 24 hours · eu-west-1 · all services".

## Known gaps

- There is no `KpiStrip` or dashboard layout family; this is a composition and should stay one until a second
  consumer needs the same grid.
- `MetricsCard` has a `children` slot but no built-in sparkline; a chart in that slot is a separate chart
  family composition.
- `Table` has no row-level action API in this composition; product tables that open a record should use
  `DataTable` with `rowAction`.
- No dedicated insight-panel family: tabs plus a compact table are composed directly.
