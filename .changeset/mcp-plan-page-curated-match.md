---
'@patricktabar/redrick-mcp': patch
---

`plan_page`: a match needs a curated keyword, and the intent lists are parsed as the word lists they are.

- `intent:` was read with the comma splitter, so every list arrived as one string of spaces and `intentHits` was always 0: the archetype was chosen by prose alone. The line is now split on whitespace.
- A match requires an `intent:` keyword or a word from the pattern's name (`intentHits + nameHits > 0`); a body-only score returns `matched: null` with the alternatives and the words the matcher read (`no pattern keyword matched — the intent words were: …`). An Italian intent no longer returns a confident English archetype.
- Name hits compare whole words of the pattern's name, not substrings (`per` matched `operate`).
- Curated lists grew for the verbs these pages are asked for: `record` — review, approve, send, share, edit, close, archive, quote, client; `admin-table` — filter, sort, select, export; `auth` — sign.
- The tool description and `guides/composition` say the matcher reads English keywords.
