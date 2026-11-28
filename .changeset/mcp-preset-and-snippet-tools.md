---
'@patricktabar/redrick-mcp': minor
---

Three tools and three resources join the server, all answering from built artifacts:

- `list_presets` / `get_preset` expose the 24 shipped variants and the tokens each one overrides, so an
  agent can reference a real theme instead of inventing seeds.
- `check_snippet` reviews TSX against the published surface: unknown families, unexported parts,
  direct `react-aria-components` imports and literal colours come back as errors and warnings.
- resources `redrick://family/{id}`, `redrick://preset/{id}` and `redrick://tokens/{prefix}` serve the
  same data for clients that prefer reading documents over calling tools.
