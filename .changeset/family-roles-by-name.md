---
'@patricktabar/redrick-themes': patch
---

`generateTheme` restates every `--rdk-font-family-*` role from the token's **name**, not by comparing its
value with the default stack.

A theme scoped to a subtree (`[data-rdk-theme]`) has to restate the family roles, because
`--rdk-font-family-body-md` resolves its `var(--rdk-font-family-sans)` on `:root`. The restatement picked a
role by byte-comparing the token's default value with the default stack, so it only held while a role's
stack was character-for-character the shipped one: restate a stack with a different tail — the studio's own
facets do — and those roles silently stopped following the choice, leaving half the page in Inter.
`display`/`headline` now map to serif, `mono`/`code` to mono, everything else to sans, by name. Output for
the shipped themes is byte-identical.
