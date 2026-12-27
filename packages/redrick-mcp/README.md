# @patricktabar/redrick-mcp

Model Context Protocol server for the Redrick design system. Runs over stdio and answers questions
about tokens, component families and theme generation.

```json
{
  "mcpServers": {
    "redrick": {
      "command": "node",
      "args": ["./node_modules/@patricktabar/redrick-mcp/dist/bin.js"]
    }
  }
}
```

## Tools

| Tool             | Input               | Returns                                                                           |
| ---------------- | ------------------- | --------------------------------------------------------------------------------- |
| `list_families`  | `tier?`, `status?`  | every family with parts, status (`built` \| `tested`) and import specifier                  |
| `get_family`     | `id`                | parts, React Aria exports, axes, CSS variables, import paths and the not-yet list |
| `get_docs`       | `id`                | the family's MDX page: purpose, anatomy, usage, recipes, accessibility            |
| `list_tokens`    | `prefix?`           | CSS custom properties from the built token sheet with values                      |
| `get_token`      | `name`              | one token's exact value, by name with or without the `--rdk-` prefix              |
| `list_presets`   | —                   | the 28 shipped variants (14 families, light and dark) with their seeds            |
| `get_preset`     | `id`                | the DTCG tokens a preset overrides and the selector that applies it               |
| `generate_theme` | `neutral`, `accent` | OKLCH ramps, contrast audit result and a CSS block                                |
| `audit_theme`    | `neutral`, `accent`, `scheme?` | every contrast pair with its ratio and requirement, no CSS              |
| `search_docs`    | `query`, `limit?`   | matching sections of every page, guide and the parity analysis                    |
| `list_guides`    | —                   | the cross-family guides with their titles                                         |
| `get_guide`      | `id`                | one guide's MDX                                                                   |
| `get_parity`     | `family?`           | what other systems do that Redrick does not, whole or one section                 |
| `check_snippet`  | `code`, `consumer?` | errors and warnings: unknown families, parts, tokens, literal colours; maps the consumer's semantic classes (`bg-canvas` → `--rdk-color-bg-canvas`) and warns on the ones it cannot map |
| `plan_page`      | `intent`            | the page archetype that fits: section order, rhythm, type roles, what to avoid, a checklist, sources |
| `check_plan`     | `code?`, `pattern?`, `sections?` | a snippet is linted (colours, spacing, table names, destructive-last, label capitalisation); a declared `sections` plan is checked for order, rhythm and blocked slots — code alone returns `ok: false, structural: false`, never a false green |
| `list_patterns`  | —                   | the fourteen page shapes the system knows, and what each is for                        |
| `migrate_html`   | `html`              | per element, the family it should become, what a family absorbs, what has no equivalent |
| `diff_families`  | `from_version`      | what changed since a release: statuses flipped, families added/removed, parts added/removed |
| `migrate_classes`| `code`, `consumer?` | imports to add, class→token substitutions from the consumer mapping, and the classes it cannot map |

Twenty tools, plus resources (`redrick://family/{id}`, `redrick://preset/{id}`, `redrick://tokens`,
`redrick://mappings/{consumer}`,
`redrick://docs/{id}`, `redrick://AGENTS.md`, `redrick://DESIGN.md`) and two prompts (`build_screen`,
`audit_palette`).

## Documentation search

`search_docs` splits every page into `##` sections and scores literal term matches, heading hits
weighing four times body hits. The corpus is a few hundred kilobytes, so it is scanned in memory on
each call: there is no index to go stale, which is the usual failure mode of documentation search.

The corpus ships inside the package (`content/`): the component pages, the guides, the page archetypes in
`docs/patterns/` and the parity analysis are copied at build time, so an installed server answers
`search_docs`, `plan_page`, `get_guide` and `get_parity` without a repository next to it. In a checkout the
repo copy wins, so editing a guide does not need a rebuild.

## Data sources

The server reads the artifacts the other packages build:

- `@patricktabar/redrick-react/registry` — the same inventory the coverage gate checks.
- `@patricktabar/redrick-tokens/dist/tokens.css` — parsed on first use and cached.
- `@patricktabar/redrick-themes` — `generateTheme`, including its contrast audit.

Nothing is duplicated, so the answers track the system. Rebuild the tokens or restart the server
after a token change; the parse cache lives for the process lifetime.

## Development

```bash
pnpm --filter @patricktabar/redrick-mcp test    # handlers, no transport
pnpm --filter @patricktabar/redrick-mcp build   # dist/ for the bin entry
```

Tool handlers live in `src/tools.ts` and are transport-free by design: the tests call them directly,
which is why they can assert on payload shapes without spawning a process.
