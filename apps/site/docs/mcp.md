---
title: MCP
sidebar_position: 3
---

The server is how an agent asks instead of guessing. Ten tools, one source: the documentation, the tokens and
the registry this site is built from.

```bash
npx -y @patricktabar/redrick-mcp
```

| Tool | The question it answers |
| --- | --- |
| `list_families` | what exists, by tier and status |
| `get_family` | parts, axes and variables for one family |
| `search_docs` | which page talks about this problem |
| `get_guide` | the guide for a job that spans families |
| `get_token` | the token, and what it is for |
| `audit_theme` | every contrast pair in a theme, measured |
| `generate_theme` | a theme, contrast checked before it is returned |
| `check_snippet` | whether a snippet uses parts and tokens that exist |
| `get_parity` | what the library deliberately does not do |
| `diff_families` | what changed between two versions |

`redrick-agents` ships the written half: `AGENTS.md` and `DESIGN.md`, generated from the same catalogue.
