# Dashboard — an operational overview

intent: dashboard overview monitor ops metrics status health home landing admin deploys deploy failures incidents traffic latency uptime queue alerts errors production
when: the user comes back every day to see whether something is wrong and to act on exceptions.
priority: exceptions first, then the numbers that move a decision, then the one list that needs work, then everything else.
sections:
1. Page.Header — the object's name, a Status for its health, one primary action, the environment or range switch.
2. Banner — only when something is wrong right now; otherwise the space stays empty. Never a banner that says "all good".
3. MetricsCard row — three or four, never five. The first card is the one that decides whether the user keeps reading.
4. The primary list — DataTable, with search and filters in the page header, not in a toolbar strip.
5. Secondary detail — Timeline, Activity, recent changes. Below the fold or collapsed, because it answers a second question.
rhythm: page header to first block 32px (space-800), between blocks 24px (space-600), between cards 12px (space-300), inside a card 8px (space-200).
type: page title title-lg, metric value metric, metric label label-sm, section heading title-sm, table body body-sm, secondary text body-sm in fg-muted.
avoid: a card inside a card; two primary buttons; a chart without its time window; a metric without comparison; more than one accent-coloured action above the fold.
sources: nng-hierarchy, nng-proximity, m3-spacing
checklist:
- Every number answers "compare to what?" — delta, unit, or a sparkline.
- Something is the page's single most important element, and it is above the fold.
- Nothing on the page requires scrolling to understand the current state.
- Empty states are designed for the first visit, not only for the empty database.

## Why this order

Exceptions before numbers: a user who sees red first already knows what the numbers mean. Numbers before
the list: the list is long and the summary is not. One list: a dashboard with three tables is three
dashboards sharing a URL, and nobody reads the third.

## What the family gives you

`Page` owns the grid and the header, `MetricsCard` owns one number with its context, `DataTable` owns
sorting, selection and the row model, `Banner` owns the one message that is not a card, `Status` owns the
dot, `Timeline` owns the sequence.

Reference composition: `content/docs/patterns/operational-dashboard.md` (`Patterns/Operational dashboard`).
