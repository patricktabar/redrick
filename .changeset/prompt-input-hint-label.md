---
'@patricktabar/redrick-react': minor
---

`PromptInput.labels.hint` — the keyboard sentence under the field was the last hardcoded English in the family, and
the only reason a product could not ship an Italian composer: `labels` carried `send` and `stop`, and the line was a
literal. CSS could hide it, but hiding copy is the override the brief forbids, and a product that cannot translate a
sentence ends up rebuilding the field.

It is a `ReactNode`, not a string: the sentence is a different length in every language, and the `<kbd>` markup around
"Enter" is not necessarily the right markup. `false` removes the line — the sanctioned way to say "this product does
not need it".

Two tests, because both halves are easy to get wrong: a custom hint replaces the English, and `false` renders nothing.
