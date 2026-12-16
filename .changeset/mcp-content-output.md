---
'@patricktabar/redrick-mcp': patch
---

`turbo.json` declares `content/**` as a build output, so a turbo cache hit restores the documentation the server
ships instead of only the compiled JavaScript.

The defect it fixes was invisible from a working tree: after a cache hit the build log still said *"162 files
shipped with the server"*, while the disk had no `content/` at all. A fresh clone with a warm cache packed an MCP
tarball with no docs, patterns or parity analysis. `release.mjs verify` refuses that tarball, so it failed closed —
but at the moment a release was being prepared, and only because a second check knew what the first had claimed.

Found by running the gate in a throwaway worktree, which is the only place the stale state is absent.
