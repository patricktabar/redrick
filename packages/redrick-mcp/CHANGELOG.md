# @patricktabar/redrick-mcp

## 0.2.0

### Minor Changes

- b630546: The server now matches the plan's surface: **10 tools, 4 resource kinds, 2 prompts**.
  
  - `get_token` returns one property by name, so an agent stops guessing `--rdk-*` spellings.
  - `get_docs` serves the MDX page a family ships with — purpose, anatomy, recipes, accessibility —
    which answers "how is this used" better than the parts list does.
  - `audit_theme` returns the contrast pairs for two brand colours without emitting CSS.
  - `redrick://docs/{id}` joins the resources; `build_screen` and `audit_palette` are prompts that
    sequence families → docs → tokens → `check_snippet`, and seeds → audit → generate respectively.
  - `check_snippet` now also rejects an import the family does not export, and has a fixture corpus
    (seven bad snippets, one good) that runs in the suite.
- 5306864: Three tools and three resources join the server, all answering from built artifacts:
  
  - `list_presets` / `get_preset` expose the 24 shipped variants and the tokens each one overrides, so an
    agent can reference a real theme instead of inventing seeds.
  - `check_snippet` reviews TSX against the published surface: unknown families, unexported parts,
    direct `react-aria-components` imports and literal colours come back as errors and warnings.
  - resources `redrick://family/{id}`, `redrick://preset/{id}` and `redrick://tokens/{prefix}` serve the
    same data for clients that prefer reading documents over calling tools.

### Patch Changes

- Updated dependencies [7027a05]
- Updated dependencies [f46f3f9]
- Updated dependencies [d8eafe5]
- Updated dependencies [54784fb]
- Updated dependencies [5bc8702]
- Updated dependencies [bb7d752]
- Updated dependencies [ee8e5af]
- Updated dependencies [142ed90]
- Updated dependencies [f4974b3]
- Updated dependencies [f7f9f77]
- Updated dependencies [ba55353]
- Updated dependencies [057359c]
- Updated dependencies [2c49128]
- Updated dependencies [df9a482]
- Updated dependencies [2973463]
- Updated dependencies [e8e1cbd]
- Updated dependencies [384501b]
- Updated dependencies [c750698]
- Updated dependencies [0ef6dea]
- Updated dependencies [370f851]
- Updated dependencies [f6723a2]
- Updated dependencies [a658644]
- Updated dependencies [f43f1d2]
- Updated dependencies [ca802e8]
  - @patricktabar/redrick-tokens@0.2.0
  - @patricktabar/redrick-react@0.2.0
  - @patricktabar/redrick-themes@0.2.0
