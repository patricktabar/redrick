---
'@patricktabar/redrick-mcp': minor
---

The server now matches the plan's surface: **10 tools, 4 resource kinds, 2 prompts**.

- `get_token` returns one property by name, so an agent stops guessing `--rdk-*` spellings.
- `get_docs` serves the MDX page a family ships with — purpose, anatomy, recipes, accessibility —
  which answers "how is this used" better than the parts list does.
- `audit_theme` returns the contrast pairs for two brand colours without emitting CSS.
- `redrick://docs/{id}` joins the resources; `build_screen` and `audit_palette` are prompts that
  sequence families → docs → tokens → `check_snippet`, and seeds → audit → generate respectively.
- `check_snippet` now also rejects an import the family does not export, and has a fixture corpus
  (seven bad snippets, one good) that runs in the suite.
