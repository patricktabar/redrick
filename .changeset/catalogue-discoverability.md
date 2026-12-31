---
'@patricktabar/redrick-react': minor
'@patricktabar/redrick-mcp': minor
'@patricktabar/redrick-agents': patch
---

Catalogue discoverability: aliases, when-to-use, ranked search, suggestions and the CLI `init` fix.

- Every family in the registry now carries 2–5 search aliases and a `whenToUse` line contrasting it with its nearest neighbour; `list_families` returns the aliases and `get_family` returns both.
- `search_docs` adds family id/name/alias hits and ranks them above page sections, so "tabs navigation links" reaches `tabs-nav`.
- `get_family` and `get_docs` unknown-family errors include `didYouMean` with the closest ids.
- `@patricktabar/redrick-react/README.md` points at `@patricktabar/redrick-agents` and the MCP tools/resources from the first lines.
- `@patricktabar/redrick-agents` CLI: `init` is recognised as the subcommand instead of being used as the target directory, and a missing target folder is created.
