# @patricktabar/redrick-agents

The two documents an agent needs before writing Redrick code.

| Document | Answers |
| --- | --- |
| `AGENTS.md` | how to write code *with* the library: install, imports, the rules, the inventory |
| `DESIGN.md` | what the system *is*: colours, type roles, radii, spacing, component recipes, in the getdesign schema |

Both are generated — `AGENTS.md` from the component registry, `DESIGN.md` from the token set — so they cannot
drift from the packages they describe.

## Use

```bash
npx @patricktabar/redrick-agents init          # writes AGENTS.md and DESIGN.md here
npx @patricktabar/redrick-agents init ./docs   # or into a folder
npx @patricktabar/redrick-agents init --force  # refresh the generated copies
```

A file that already exists is reported and skipped unless `--force`: a team's own AGENTS.md is worth more
than a fresh copy. Nothing else is touched.

## Without the CLI

Both files are exported from the package, so a tool that can read `node_modules` does not need the command:

```ts
import agents from '@patricktabar/redrick-agents/AGENTS.md?raw';
import design from '@patricktabar/redrick-agents/DESIGN.md?raw';
```

The MCP server (`@patricktabar/redrick-mcp`) serves the same two documents as resources, for an agent that
has the server but not the files.

## Pairs with

`@patricktabar/redrick-react` is the inventory these documents describe; `@patricktabar/redrick-mcp` serves the same two documents as MCP resources.

---

Part of Redrick. MIT.
