---
'@patricktabar/redrick-mcp': patch
---

The MCP server's dependency tree no longer carries a known-vulnerable `hono`. `@modelcontextprotocol/sdk` pins 4.13.22, below the
fix for GHSA-fchq-xxfc-3c5m (the AWS Lambda adapters put the `Host` header into the request unsanitised); the workspace override
moves it to 4.13.27, the patched 4.x line.

This is not a dev-only advisory, which is why it could not be waved through: it reaches a production install of the published
package by two paths, and `audit-surface.mjs` — the gate step that walks what actually ships — refused every release until it
was bumped. The four overrides above it in `pnpm-workspace.yaml` are tooling; this one is in the product.
