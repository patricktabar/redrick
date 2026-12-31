---
title: Navigation
---

# Navigation

Navigation answers one question: where am I, and where can I go. The system gives you the shapes below; picking the wrong one is the most common structural mistake.

## Which one

| Need                        | Component                 | Why                                        |
| --------------------------- | ------------------------- | ------------------------------------------ |
| Sibling views of one object | `Tabs`                    | same page, same URL, no navigation         |
| Route switch as a tab bar   | `NavTabs`                 | `<nav>` of links, `aria-current`, no panel |
| Hierarchy of pages          | `Breadcrumbs`             | shows depth, links to ancestors            |
| Long sidebar hierarchy      | `NavigationTree`          | links, collapsible, current page marked    |
| Selecting a node in place   | `Tree`                    | changes state, does not navigate           |
| Steps in a flow             | `ProgressBar` + Back/Next | linear, resumable                          |

## Rules

- A tab is not a link. If the state belongs in the URL, it is routing, not a tab: use `NavTabs`, which renders links and marks the current one with `aria-current="page"`.
- Breadcrumbs reflect structure, not history — "back" is the browser's job.
- Mark the current page with `aria-current="page"`, and never link a page to itself as the last crumb.
- Keep the sidebar's scroll position when a branch collapses; focus must survive the collapse.
- Do not put a `Menu` in the primary navigation: a menu is commands, not destinations.
