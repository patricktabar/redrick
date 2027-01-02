---
title: MCP
sidebar_position: 3
---

<!-- Raw HTML on purpose: Docusaurus resolves Markdown images against the source tree, and this one is a static
asset served from /redrick/img. The resolver cannot see it, and would fail the build.

The mark, set as type: the octopus the console banner prints, captured from the workshop page that renders it
(`tools/capture-wordmark.mjs`). It replaces the illustrated adventurer, who was a face for a product that has a
mark already. -->
<img src="/redrick/img/wordmark.png" alt="Redrick, set as type" width="720" />

The catalogue is not a site to browse: it is a service. Two packages make it readable by an agent, and they read
the same files this page is rendered from.

## Install

<InstallCard snippet="mcp" />

The first is the server, wired into whatever agent you use; the second is the written half — `AGENTS.md` and
`DESIGN.md`, into your repository. Both run through the package runner (`npx`, `yarn dlx`, `pnpm dlx`, `bunx`),
so you can try them before adding a dependency. For a client that reads a config file:

```json
{
  "mcpServers": {
    "redrick": { "command": "npx", "args": ["-y", "@patricktabar/redrick-mcp"] }
  }
}
```

Claude Code, Cursor, Windsurf and anything else that speaks MCP read that block the same way. The server is
stdio: no port, no daemon, nothing to keep running.

## What the server answers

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

Three of them are worth understanding rather than skim-reading:

- **`check_snippet`** takes JSX and answers whether the parts and `var(--rdk-*)` tokens in it exist. This is the
  tool that catches an invented `Dialog.Close` prop or a token that was never emitted — before the code is
  written, not after the review.
- **`get_parity`** lists what the library deliberately does not do, which is the question that otherwise becomes
  a workaround: reordering is yours, a container query cannot restyle its own container, a table's filtering is
  the app's job.
- **`audit_theme`** returns every contrast pair in a theme with the ratio attached, so "does this pass AA" stops
  being an opinion.

## The written half

`redrick-agents` is the same catalogue, rendered as prose an agent reads without a protocol:

```bash
npx -y @patricktabar/redrick-agents init   # writes AGENTS.md and DESIGN.md
```

- **`AGENTS.md`** — the rules: chrome words are props, tokens not pixels, `accent-9` is a fill and `accent-11`
  is the ink, React Aria owns behaviour, no local overrides of library internals.
- **`DESIGN.md`** — the families and their parts, in the shape an agent needs when it has to choose one.

Commit both. They are regenerated from the catalogue at each release, so they cannot describe a version you are
not using, and a reviewer can see what the agent was told.

## What it will not do

It will not write your application, and it will not pretend to know a component it has not been given. When the
catalogue has no answer, the tools say so — that refusal is the feature: a model that guesses produces an
`accent-9` heading and a `removeLabel` that does not exist, and both of those cost more than the question.
