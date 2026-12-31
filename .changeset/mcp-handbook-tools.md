---
'@patricktabar/redrick-mcp': minor
---

Expose AGENTS.md and DESIGN.md as MCP tools and point every client at them.

`get_agents_md` and `get_design_md` return the two handbook documents as tools, so clients that only surface tools (not resources) can read them. The server's `initialize` instructions and the `build_screen` prompt now start with both documents, and the MCP guide documents the tools, the `redrick://AGENTS.md` / `redrick://DESIGN.md` resources and the handbook-first flow.
