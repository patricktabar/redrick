---
'@patricktabar/redrick-themes': minor
---

The type system is no longer closed: a theme may bind any role to its own family.

`typography.roles` in the facets is a partial record of role id → CSS stack — `display-lg`, `headline-*`,
`title-*`, `body-*`, `label-*`, `code`. A role that names a stack gets `--rdk-font-family-<role>` emitted with it;
a role that says nothing keeps the three slots (`sans`, `serif`, `mono`) as its default, so **every theme written
before this field existed renders byte-identically**. Keys are the role ids the token build ships, and a typo is a
schema error rather than an ignored entry.

Why: display and body are different reading tasks. A masthead at 4rem is scanned for shape, a paragraph at 1rem is
read line by line, so a theme can set a display serif and a body serif that need not be the same face — which the
three slots could not express. Aliases follow: overriding `body-md` moves `body-sm` with it, as it did in the token
graph. `overline` has no family token of its own (it inherits `label-sm`), so an entry for it is accepted and emits
nothing.

The Theme Studio gains a **Families per role** control — one row per group (display, headline, title, body, label,
code), first option «theme default» — and every family select now renders each option in the typeface it names.
