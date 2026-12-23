---
'@patricktabar/redrick-mcp': patch
---

The MCP server's dependency tree no longer carries a known-vulnerable `hono` in this repository. `@modelcontextprotocol/sdk`
declares `hono: ^4.11.4`, and the lockfile had resolved 4.13.22 — below the fix for GHSA-fchq-xxfc-3c5m (the AWS Lambda adapters
put the `Host` header into the request unsanitised; patched at 4.13.26). The workspace override pins `^4.13.26`; 4.13.27 is what
resolves.

Stated precisely, because an earlier draft of this note was too broad: a consumer installing the package fresh was never stuck —
the caret range lets npm resolve the current 4.x. What was stale was a lockfile created before 4.13.26, which is the consumer's
to refresh. The override exists so this repository's audit gate — `audit-surface.mjs`, which walks what actually ships — stays
honest rather than waved through, and so no lockfile here carries the old version forward.

The four overrides above it in `pnpm-workspace.yaml` are tooling; this one is in the product.
