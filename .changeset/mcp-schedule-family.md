---
'@patricktabar/redrick-react': patch
'@patricktabar/redrick-mcp': patch
---

`schedule` is now a family the catalogue can describe. The registry row shipped in 0.23.0 with no
variables and the status `planned`, so `get_family` reported a shipped family as unstyled and
variable-free, and `list_families { status: 'tested' }` left it out. It now carries the variables its
stylesheet reads — `--rdk-schedule-hour-height` (the scale `useSchedule({ hourHeight })` writes),
`--rdk-schedule-columns`, `--rdk-schedule-gutter`, and the `--rdk-schedule-tone-surface` /
`--rdk-schedule-tone-ink` pair each event block overrides by tone — reports `tested`, and keeps
`Components/Schedule` as its docs page.

The MCP gains `test/families.test.ts`. It reads the resolved `@patricktabar/redrick-react`'s
`dist/components/` directory and fails, naming them, on any family `list_families` does not know, on any
catalogued row the package no longer ships, and on any row without its `./<family>` and
`./<family>/styles.css` exports. `redrick-mcp/dist` cannot be grepped for family names — the server
imports the registry rather than inlining it — which is why the gap this guards was invisible to a
bundle search.
