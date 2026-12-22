---
'@patricktabar/redrick-react': patch
---

Guards the page header's container query in `@supports`, and the support-floor test no longer reads comments.

An ignored container query is the worst outcome available: an engine that drops the query keeps the desktop row on a 390px
page, which is exactly the bug the rule exists to fix. Wrapping it in `@supports (container-type: inline-size)` makes the
degradation explicit — below the floor the header is what it always was — and satisfies `test/support-floor.test.ts`.

That guard was also matching its own prose: it stripped `@supports` blocks before scanning, so a comment that named the
at-rule was cut mid-sentence and left `@container` behind. It now removes comments first.
