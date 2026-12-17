---
'@patricktabar/redrick-mcp': patch
---

The guide ids no longer carry an extension: `list_guides` answered `accessibility.md` where an agent expects
`accessibility`, so a request by name — `forms`, `data-tables` — matched nothing. Both `.md` and `.mdx` are
handled, and there is a test that asks for the two guides by name.

Two dependency advisories that reached this package are gone: `cross-spawn` (critical, through the MCP SDK) is
pinned to its fixed minor, and `zod` moves to 4, which the SDK already accepts, leaving one copy in the tree.
