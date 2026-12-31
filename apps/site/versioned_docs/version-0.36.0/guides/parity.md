---
title: Parity with other systems
---

# Parity with other systems

This page records what the popular design systems document for the families we have reviewed, what
Redrick does about each feature, and — more useful for anyone writing code against this library —
**what we deliberately do not do**. The full table, family by family, lives in
`docs/analysis/component-parity.md` and is served to agents by the `get_parity` MCP tool.

The survey covers Radix Primitives, React Aria / Spectrum, MUI, Ant Design, Carbon Design System,
shadcn/ui and the product patterns of Notion, Linear and Stripe, read on 2026-12-01.

## Why a parity page exists

Two failures are common in a young system and neither is visible from the components alone:

1. **A feature exists and nobody can find it.** `role="alertdialog"`, non-modal dialogs, nested
   dialogs, menu placement, read-only fields and tab activation mode all worked before this page
   existed; none of them were documented, so every consumer re-invented them.
2. **A page promises something the code does not do.** The dialog page told readers to use
   `alertdialog` while the analysis tool reported it as missing. Only measuring the render settled
   it. Documentation that outruns the code is worse than no documentation.

## Gaps we intend to close

Ordered by how much a reader expects the feature, not by how interesting it is to build.

| Gap                                           | Family      | Notes                                                             |
| --------------------------------------------- | ----------- | ----------------------------------------------------------------- |
| Pending state on buttons                      | Button      | `isPending` disables, keeps width, shows a spinner in place of the label |
| Toast actions and undo                        | Toast       | an action slot on `ToastContent`; undo is the same slot with a label |
| Character count on fields                     | Forms       | `TextField.Count`, reads `maxLength`, announced politely           |
| Vertical tabs and an overflow "More" menu      | Tabs        | orientation is a React Aria capability we never pass through       |
| Breadcrumb collapse                           | Breadcrumbs | long paths fold into a menu; current page never collapses          |
| Multi-select and checkbox trees               | Tree        | selection mode plus a checkbox column in `navigation-tree`         |
| Menu loading, load-more, links, empty state   | Menu        | the four parts React Aria documents that we never surfaced         |
| Toast promise toasts and pause on hover       | Toast       | timers stop while the pointer is inside the stack                  |
| Field loading, password reveal, date presets  | Forms       | the pro-form trio                                                   |
| Tag avatar and `+N` overflow                  | Tags        | identity in a tag, density in a row                                |
| Skeleton circle                               | Skeleton    | avatar and icon placeholders                                       |
| Dialog sizes                                  | Dialog      | `sm`–`xl` mapping onto the panel width variable                    |
| Accordion single-open group                   | Disclosure  | `DisclosureGroup` with `allowsMultipleExpanded={false}`            |
| Table resize, grouping, expansion, aggregates | Data table  | recorded as phases 2–3 in the data-table plan                      |

## What we deliberately do not do

These are composition decisions. If a screen needs one of them, the answer is the documented
pattern, not a new prop:

| Not a prop              | Do instead                                                        |
| ----------------------- | ----------------------------------------------------------------- |
| `href` on a Button      | render a `Link` that carries button styles — navigation is not an action |
| spacing props           | place parts with the spacing scale and the composition guidelines  |
| inline editing in table | phase one is read, sort, select; editing needs a field contract    |
| time inside DateField   | `time-field` is its own family; combining them hides the decision  |
| row wrap and row detail | both change row height, which the density scale owns               |

## Keeping this honest

The rule is one sentence: **a page may describe a capability only when a story exercises it.** When
a family changes, update `docs/analysis/component-parity.md` in the same commit — the MCP serves
that file, so a stale table becomes a stale answer for every agent that asks.
