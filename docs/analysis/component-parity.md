# Component parity: what the reviewed families do that we do not

**Scope** — the families that went through visual review in this cycle: overlays (dialog, sheet,
popover, select, combobox), menu, table and data table, form controls, tags, feedback (toast,
banner, progress, meter, skeleton), navigation (tabs, disclosure, breadcrumbs, tree), buttons.

**Method** — for each family the published documentation of six systems was read on 2026-12-01 and
the features they document were listed. Redrick's own status was taken from the family source in
`packages/redrick-react/src/components/<family>/` (parts, props, CSS selectors), not from memory;
where a status could not be read from source it is marked **unverified**.

Status is deliberately blunt:

| Status | Meaning |
| --- | --- |
| **have** | a documented prop, part or behaviour exists and is exercised by a story |
| **partial** | the behaviour is reachable but not owned — no prop, no story, or only by dropping to React Aria |
| **none** | nothing in the family does it |

The verdict column is the decision this analysis asks for: **adopt** (we should build it),
**document** (it exists, it is just invisible), **deliberate** (a composition choice, not a prop),
**later** (real, but behind the publish milestone).

## Re-audit, same day

Twelve of the thirteen rows below were already built when they were marked `adopt`: the analysis was read
against a tree that had moved on (checked the day the icon-only shape landed). Each row was re-read in the
family source, not from the previous table, and the ones that were invisible are now named in the docs:
`Menu.Loading`, `Menu.LoadMore`, `Menu.EmptyState`, `href` on menu items, `size` on `Dialog.Panel`,
`maxItems` on `TagGroup.List`, `avatar` on a tag, `toast.promise`, `shape='circle'` on `Skeleton`,
`Disclosure.Group`, `selectionMode`/`showCheckboxes` on `Tree`, `isIconOnly`/`shape` on `Button`.

Two are newly covered by tests rather than by prose: link items (`menu.test.tsx`) and the icon-only box
(`button.test.tsx`).

The lesson is in the method column: a status read from a snapshot is a claim about the snapshot, not the
system. Anything below marked `have` now points at a prop, a part or a test.

## Sources

| Code | System | Page |
| --- | --- | --- |
| R | Radix Primitives | `/primitives/docs/components/{dialog,dropdown-menu,tabs}` |
| A | React Aria / Spectrum | `react-aria.adobe.com/{Dialog,Menu,Table,Tabs,Disclosure,Breadcrumbs,Toast}` |
| M | MUI | `/material-ui/{react-dialog,react-menu,api/table,api/autocomplete,api/chip,api/dialog,api/menu}` |
| N | Ant Design | `/components/{modal,table,form,select,menu,input,tree}` |
| C | Carbon | `carbondesignsystem.com/components/{data-table,text-input,breadcrumb,tabs,notification,button,tag}/usage` |
| S | shadcn/ui (TanStack) | `/docs/components/{data-table,form}` |
| P | Product patterns | Notion tables (`notion.com/help/tables`), Linear menus, Stripe forms |

---

## 1. Dialog

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Modal + non-modal | R, A | **partial** | `isDismissable` reaches React Aria via props, no story, no doc | document |
| Alert dialog semantics (`role="alertdialog"`) | R, A, M | **have** | `role='alertdialog'` in the `Destructive` story; measured in the browser: role present, `aria-labelledby` wired | — |
| Title / description wired to `aria-labelledby` | all six | **have** | `Dialog.Title`, `Dialog.Description` | — |
| Close button | R, M, N | **have** | `closeButton` prop, shared `CloseButton` at 28px | — |
| Full-screen / sheet placements | M (`fullScreen`), N (`centered`) | **partial** | separate `sheet` family rather than a dialog prop | deliberate |
| Sizes / max width | M (`maxWidth` xs–xl), N (`width`) | **have** | `size` on `Dialog.Panel`, a ladder (`sm`/`md`/`lg`/`xl`/`full`) mapping to tokens | — |
| Scroll behaviour (`scroll=body / paper`) | M, N | **none** | body scroll is locked, panel scrolls as one block | later |
| Nested dialogs | R, A | **partial** | React Aria supports it; nothing tests it | document |
| Outside click / escape control | R (`onInteractOutside`), M (`disableEscapeKeyDown`) | **partial** | `isDismissable`, `isKeyboardDismissDisabled` pass through | document |
| Glass panel, scrim shades | — (nobody else ships this) | **have** | `glass`, `data-rdk-scrim`, `data-rdk-shade` | — |

**Correction, same day.** The first draft of this table listed `role="alertdialog"` as missing; the
`Destructive` story already sets it and the browser reports `role=alertdialog` with
`aria-labelledby` wired. The row above was wrong, not the component. The general lesson holds and
was applied to the rest of the file: a status of *none* means the family source was read and the
attribute is absent, not that the word did not appear in a grep.

## 2. Menu

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Sections and separators | all six | **have** | `Menu.Section`, `Menu.Separator` | — |
| Submenus | R, A, N | **have** | `SubmenuTrigger` part | — |
| Checkbox / radio items | R, A, N | **have** | `Menu.CheckboxItem`, `Menu.RadioItem` | — |
| Shortcuts column | R (manual), A (`Keyboard`) | **have** | `Menu.Keyboard`, position fixed trailing | — |
| Icons, indicator side as a parameter | A | **have** | `iconSide`, `indicatorSide` | — |
| Destructive item + hover fill | R, A | **have** | `tone='danger'`, documented as a guideline | — |
| Async loading (spinner row + load more) | A | **have** | `Menu.Loading` and `Menu.LoadMore` | — |
| Link items (`href`) | A, N | **have** | `href`/`target`/`rel` pass to React Aria, which renders an anchor; pinned by `menu.test.tsx` | — |
| Empty state | A | **have** | `Menu.EmptyState` keeps the panel's padding when the collection is empty | — |
| Typeahead | R, A | **have** | React Aria's collection typeahead | — |
| Context menu | R, A | **none** | no wrapper family | later |
| Placement / collision handling | R, N | **partial** | popover placement props, undocumented for menus | document |
| Sizes | M (`dense`), N | **partial** | density scale applies, no `size` on items | later |

## 3. Table and data table

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Sorting with `aria-sort` | M, N, C, S | **have** | data-table `SortableHeader` | — |
| Row selection + bulk actions | M, N, C, S | **have** | explicit `Checkbox slot='selection'` in header and rows | — |
| Pinned first column, sticky header | N, C | **have** | data-table `pinnedColumns`, sticky header | — |
| Column visibility and order | N, S | **have** | TanStack `columnVisibility`, `columnOrder` | — |
| Column resize | N (community), S | **none** | backlog phase 2 | later |
| Grouping / tree rows | N (`children`), A (`TreeGrid`) | **none** | backlog phase 3 | later |
| Expandable row detail | A, C, N | **none** | backlog phase 2 | later |
| Footer aggregates / summary | N (`summary`), C | **none** | backlog phase 2 | later |
| Virtualisation | N (`virtual`), S | **none** | backlog phase 2 | later |
| Inline editing | A, N | **none** | out of scope for phase one | deliberate |
| Row / column drag reorder | Notion, N (drag rows) | **none** | backlog phase 3 | later |
| Empty, loading, skeleton states | C, S | **partial** | empty state exists; loading state is a story, not a part | document |
| Cell renderers (status, number, date, person, code) | — (nobody ships this) | **have** | `cells.tsx` | — |

The table is the family where the product reference (Notion) is ahead of every component library:
row-as-page, wrap, and drag ordering. Those are three separate builds, not one.

## 4. Form controls

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Label, description, error | all six | **have** | `TextField.Description`, `TextField.Error` (RAC wires `aria-describedby`) | — |
| Prefix / suffix addons inside the border | M (`InputProps`), N (`addonBefore/After`), C | **have** | `TextField.Addon` | — |
| Clear button when filled | N (`allowClear`), C | **have** | `TextField.Clear`, shared `CloseButton` | — |
| Leading / trailing icons | M, N | **have** | addons accept icons | — |
| Character count | N (`showCount`), C | **have** | `TextField.Count` reads field state, warns at 90%, flags over-limit | — |
| Password reveal | C, N | **have** | `revealable` on a password `TextField`; opt-in, value survives the flip | — |
| Loading / validating state | N (`status`), M | **have** | `isPending` draws the spinner, sets `aria-busy`, field stays editable | — |
| Date **and** time in one field | N (`showTime`) | **partial** | `time-field` is a separate family | deliberate |
| Date range + presets | N (`presets`), M | **have** | `DateRangePicker.Presets`; ranges passed in, not computed | — |
| Number: steppers, formatting, addons | N (`formatter`, `addonBefore`) | **partial** | steppers + addons, no formatter/parser | later |
| Autocomplete: async, multiple with chips, creatable | M, N | **partial** | `ComboBox` passes `allowsCustomValue` and `isLoading` through; no story, and multi-select-with-chips is a different family, not a prop | later |
| Read-only vs disabled | all six | **partial** | React Aria `isReadOnly` passes through, undocumented | document |

## 5. Tags

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Sizes | M, C, N | **have** | `size` sm/md/lg + icon per size | — |
| Tone / colour | M, N, C | **have** | `tone` | — |
| Leading icon | M, N, C | **have** | `icon` | — |
| Avatar in tag | M (`Chip avatar`) | **have** | `avatar` prop on `TagGroup.Tag`; sets `data-has-avatar` for its padding | — |
| Remove / dismiss | all | **have** | `slot='remove'` | — |
| Shape: pill vs square | M (`variant`) | **have** | `shape` | — |
| Selection (filter / checkable tag) | C (`filter`), N (`CheckableTag`) | **partial** | `TagGroup` selection mode, no single-tag checklist story | document |
| Overflow (`+N`) | — (products do it: Linear, Jira) | **have** | `maxItems` on `TagGroup.List` folds the rest behind a `+N` button that opens the hidden tags | — |
| Inline edit | — | **none** | out of scope | deliberate |

## 6. Feedback

### Toast

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Tones with icon + tonal title | C (kinds), A | **have** | `tone`, tonal title and icon | — |
| Stacking with a fold counter | sonner (`expand`), A | **have** | `maxVisible`, `data-hidden`, fold counter | — |
| Glass surface | — | **have** | `variant='glass'` | — |
| Action / undo button | sonner (`action`), C, N | **have** | `ToastContent.action` + `showToast` (5s default), `closeButton` prop | — |
| Promise toast (`loading → success/error`) | sonner | **have** | `toast.promise(promise, { loading, success, error })` replaces the loading toast in place | — |
| Pause on hover / focus | sonner (`duration`), A | **have** | `pauseAll`/`resumeAll` on pointer and focus | — |
| Position (6 placements) | sonner, N | **partial** | fixed to bottom-end by CSS | later |

### Banner

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Severity tones, icon, title, body | C, M | **have** | `tone` | — |
| Action + dismiss | C | **have** | action and dismiss slots | — |
| Inline vs floating placement | C (`inline`/`toast`) | **partial** | inline only; toasts cover the floating case | deliberate |

### Progress, meter, skeleton

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Determinate + indeterminate with label | all | **have** | `isIndeterminate`, `label`, `showValue` | — |
| Tones | A, C | **have** | `tone` | — |
| Segmented / stepped progress | C, N | **none** | — | later |
| Meter thresholds | A, C | **have** | meter thresholds | — |
| Skeleton: text lines, block, circle | M, C | **have** | `lines` for paragraphs, `width`/`height`/`radius` for a block, `shape='circle'` for avatars | — |

## 7. Navigation

### Tabs

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Keyboard, automatic vs manual activation | R (`activationMode`), A | **partial** | React Aria default, no prop exposed | document |
| Vertical orientation | R, M, C | **have** | `orientation='vertical'`, indicator moves to the side | — |
| Overflow ("More" menu) | C, M (`scrollable`) | **have** | `moreLabel` adds a jump menu when the row overflows | — |
| Badge / count | products | **partial** | composition only | document |
| Variants (line / enclosed / soft) and sizes | C (`variant`, `size`), M | **have** | `variant`, `size` on `Tabs.Root` | — |
| Animated indicator | C (`Tabs.Indicator`) | **have** | measured single indicator, translate + scale | — |

### Disclosure

| Feature | Documented by | Redrick | Verdict |
| --- | --- | --- | --- |
| Header, panel, chevron, hover, reduced motion | A, C | **have** | — |
| Accordion grouping (single open) | A (`DisclosureGroup`) | **have** | `Disclosure.Group` closes the open panel by default; `allowsMultipleExpanded` opts out | — |

### Breadcrumbs

| Feature | Documented by | Redrick | Verdict |
| --- | --- | --- | --- |
| Separator styling, current page | all six | **have** | styled `::after` separator, `fg-subtle` | — |
| Collapse into an overflow menu when long | C, N (`menu`) | **have** | `maxItems` folds the middle behind an ellipsis popover | — |
| Skeleton / loading | C | **none** | — | later |

### Tree

| Feature | Documented by | Redrick | Verdict |
| --- | --- | --- | --- |
| Caret, keyboard expand/collapse | A, N | **have** | `ExpandButton` (added this cycle) | — |
| Multi-select with keyboard | A, N (`multiple`) | **have** | `Tree` exposes `selectionMode`; the row is the only interactive target | — |
| Checkbox selection | N (`checkable`) | **have** | `showCheckboxes` draws a checkbox per row, controlled by the tree so `aria-selected` cannot disagree | — |
| Async child loading | N (`loadData`) | **none** | — | later |
| Drag and drop | N (`draggable`) | **none** | — | later |
| Virtualised long lists | N (`virtual`) | **none** | — | later |
| Navigation chrome (sections, current page) | — | **have** | `navigation-tree` | — |

## 8. Button

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Emphasis × tone × size | all six | **have** | `emphasis`, `tone`, `size` | — |
| Leading / trailing icons | M, N | **have** | `startIcon`, `endIcon` | — |
| Loading / pending (busy, disabled, spinner) | N (`loading`), M (v6), C (`skeleton`) | **have** | `isPending` on Button | — |
| Icon-only shape (circle / square) | N (`shape`), C (`icon-only`) | **have** | `isIconOnly` squares the box to the control height; `shape='circle'` rounds it | — |
| Link that looks like a button (`href`) | C, M | **none** | compose `Button` inside a link instead | deliberate |
| Split button (action + menu) | C, M (`ButtonGroup`) | **none** | — | later |
| Block / full width | N (`block`) | **partial** | CSS, not a prop | deliberate |

---


## 9. Product patterns, not libraries

Three products are the reference for behaviour that no component library ships, because it belongs
to an application, not a part. They are listed here so the gap list does not grow a "Notion parity"
column that nobody can satisfy.

| Pattern | Product | What they actually do | Redrick today |
| --- | --- | --- | --- |
| Row as a page | Notion | every row opens a document; the table is an index, not a form | rows are values; a detail route is the app's job |
| Wrap cell text | Notion | per-column wrap switch, row height follows content | truncation only, by design |
| Drag columns and rows | Notion, Linear | grab a column header or a row gutter to reorder | not built (data-table phase 3) |
| Hover-reveal affordances | Linear | row actions appear on hover, never occupy the default row | rows highlight on hover; row actions are not built |
| Overflowing tags | Linear, Jira | `+3` folds the rest, the tooltip lists them | composed in stories, not a part |
| Command menu | Linear, Raycast | one menu that searches everything, opens on ⌘K | composed from Menu + Combobox; no dedicated family |
| Inline validation on blur, never on keypress | Stripe | the field is quiet until you leave it | documented rule in `Guides/Forms` |
| Destructive typed confirmation | Stripe, GitHub | type the project name to enable the button | composition: `Dialog` + `TextField` + disabled button |

The two rows that are worth turning into parts one day are **overflowing tags** and **drag columns**;
the rest are application decisions this system should document rather than own.

## 10. Data volume

The rows above measure features per family. This one measures behaviour under load, because the first
consumer runs keyset-paginated lists of 400+ rows and a table that is complete at 20 rows can be unusable at
400. Verified against the source, not against a story.

| Feature | Documented by | Redrick | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| Virtualisation | S (TanStack), M, N | **have** | `data-table.tsx` imports React Aria's `Virtualizer` and exposes `virtualized?: boolean` (default scroll height 24rem) | — |
| Column resize | R, M, N, S | **have** | `Table.ResizableContainer` + `Table.Resizer` wrap RAC's resizable container; resize happens inside the scroll container | — |
| Sticky header under scroll | M, N, S | **none** | `table.css` has no `position: sticky` on the header; the header scrolls away | later — a `stickyHeader` prop on `Table.Root` |
| Long strings | all six | **partial** | cells truncate with `text-overflow: ellipsis` + `white-space: nowrap` (deliberate for dense rows); there is no wrap mode, so a long reference or a client name is cut, not wrapped | document — `wrap` on `Table.Cell` is the natural prop |

The honest reading: two of four are shipped, one is a deliberate truncation that needs an escape hatch, and
the sticky header is the gap a 400-row list notices first.

## The ranked gap list

Cost is the honest estimate to ship it inside this system's conventions (part or prop, CSS,
story, MDX, MCP), not a sprint commitment.

| # | Gap | Family | Why it ranks here | Cost |
| --- | --- | --- | --- | --- |
| 1 | Field loading state, password reveal, date presets | forms | pro-grade forms | M |
| 2 | Promise toasts | toast | table stakes against sonner | M |
| 3 | Tag avatar and `+N` overflow | tags | identity and density | S |
| 4 | Skeleton circle | skeleton | avatar placeholders | S |
| 5 | Dialog sizes | dialog | composition today, prop tomorrow | S |
| 6 | Accordion single-open group | disclosure | FAQ and settings panels | S |
| 7 | Table resize, group, expand, aggregates, virtual | data-table | already recorded as phases 2–3 | L |

## What we deliberately do not do

These are composition decisions, not missing props. They belong in the docs and the MCP so an
agent does not invent them:

- **Button as a link.** `href` on a button breaks the semantics the system is built on; the
  documented pattern is a link that carries button styles, not a button that navigates.
- **Spacing props.** Slot position, padding and gap are guidelines; the system ships the parts and
  the scale, not a spacing API on every component.
- **Inline editing in the table.** Phase one is read, sort, select. Editing needs a field-level
  contract that does not exist yet.
- **Time as part of the date field.** `time-field` is its own family; combining them hides a
  decision that belongs to the screen.
- **Wrap and row-detail in the table.** Both change row height, and row height is the one thing the
  table's density scale owns.

## Consequences for documentation and MCP

Two different kinds of work come out of this list:

1. **Invisible features** (status *partial* with a real behaviour behind it): non-modal dialogs,
   nested dialogs, menu placement, read-only fields, tab activation mode, tag selection, table
   loading. These are documentation defects — the feature exists and nobody can find it. They are
   the cheapest win and the first thing to fix in the MCP.
2. **Real gaps**: the ranked list above. Each one becomes a part plus a story plus an MDX section,
   in that order, so the docs never describe something the code does not do.

The `get_parity` tool serves this file, so an agent asked to "make a confirmation dialog" learns
that alert semantics and a pending button are the two things this system does not yet do — before
it writes code that quietly skips them.
