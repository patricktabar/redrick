---
'@patricktabar/redrick-react': minor
'@patricktabar/redrick-mcp': minor
---

`status` now says what a family **is**: `built` (it exports parts) or `tested` (it also has its own
`packages/redrick-react/test/<id>.test.tsx`). The old vocabulary (`planned` / `styled`) is gone — a
family with no documented CSS variables was reading as "not built", so 48 of 105 families looked like
they did not exist.

Documented CSS variables stay where they already were: `vars` on the family, `variables` in
`get_family`. An empty list is a documentation statement, independent of status: `page` reports
`status: 'built'` with `vars: []`, and the two fields disagreeing is the correct state.

`plan_page` now blocks a slot only when **no family fills it** (`no family exists for this slot yet`);
it no longer blocks a slot because its families are `planned`. A dashboard plan returns `Page.Header`
unblocked. `list_families` describes and filters the new vocabulary (`built | tested`), and the
coverage gate counts built/tested families instead of styled. A new inventory snapshot, `0.31.0.json`,
records the 62 tested / 43 built split without rewriting the older snapshots; the loader picks the
newest snapshot for diffs.
