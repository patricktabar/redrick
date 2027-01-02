---
title: Agent integration (MCP)
---

# Agent integration (MCP)

`@patricktabar/redrick-mcp` is a Model Context Protocol server over stdio. It exists so an agent can
answer "what does this system ship, how do I import it, which token should I use" without reading
the repository.

## Tools

| Tool             | Answers                                                            | Typical question                   |
| ---------------- | ------------------------------------------------------------------ | ---------------------------------- |
| `list_families`  | every family with tier, status, parts, aliases and import          | "what components exist for dates?" |
| `get_family`     | parts, React Aria exports, axes, CSS variables, aliases, whenToUse | "how do I compose a Select?"       |
| `list_tokens`    | CSS custom properties and their values, filterable by prefix       | "what spacing tokens are there?"   |
| `list_presets`   | the 24 shipped variants with their family and seeds                | "which themes can I offer?"        |
| `get_preset`     | one variant's overridden tokens and its selector                   | "what does kanagawa-dark change?"  |
| `get_token`      | one token's exact value by name                                    | "what is --rdk-space-400?"         |
| `get_docs`       | the MDX page a family ships (purpose, recipes, a11y)               | "how is this used?"                |
| `get_agents_md`  | AGENTS.md: how to write code with Redrick (rules, imports, inventory) | "how should I write this?"      |
| `get_design_md`  | DESIGN.md: tokens, type roles, radii, spacing, recipes             | "which token is this?"             |
| `audit_theme`    | contrast pairs for two brand colours, without CSS                  | "would #7f5af0 pass?"              |
| `check_snippet`  | errors and warnings for a piece of TSX written from memory         | "is this integration correct?"     |
| `generate_theme` | OKLCH ramps, contrast audit and a CSS block from two brand colours | "give me a theme from #4f46e5"     |
| `search_docs`    | section search; family id/name/alias matches rank first            | "what does the system say about focus?" |
| `list_guides`    | the cross-family guides with their titles                           | "what is there to read?"           |
| `get_guide`      | one guide in full (forms, data-tables, parity, accessibility…)     | "how do forms and fields wire up?" |
| `get_parity`     | what other systems do that Redrick does not, per family            | "can this system do a pending button?" |

Start with the handbook. The server's `initialize` instructions point at `AGENTS.md` and `DESIGN.md`;
clients that only surface tools read them with `get_agents_md` and `get_design_md` (the `build_screen`
prompt does both first), and clients that prefer resources find them at `redrick://AGENTS.md` and
`redrick://DESIGN.md`.

Every family carries 2–5 search aliases (`tabs-nav`: “tab links”, “route tabs”, “segmented links”,
“tabs navigation links”) and a `whenToUse` line that contrasts it with its nearest neighbour
(`NavTabs` for link-based route navigation versus `Tabs` for ARIA tab panels). `search_docs` ranks
family id, name and alias matches above page sections, and an unknown family error returns
`didYouMean` with the closest ids.

Resources serve the same data as documents for clients that prefer reading over calling:
`redrick://family/{id}`, `redrick://preset/{id}`, `redrick://tokens/{prefix}` and
`redrick://docs/{id}`. Two prompts (`build_screen`, `audit_palette`) sequence the tools for the two
jobs agents get asked for most.

## Wiring it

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

The server reads the same artifacts the system builds — the family registry the coverage gate uses
and the token stylesheet — so its answers cannot drift from what consumers install. It reads from
disk on first call and caches; restart it after a token rebuild.

## Why not a search index

A design system is small and structured. Exact tools over the registry, the preset manifest and the
token sheet are more reliable than embeddings over prose, and they fail loudly ("unknown family:
datepicker") instead of returning a plausible paragraph.

`search_docs` is the one exception, and it is still exact: it splits every page into `##` sections
and scores literal term matches, heading hits weighing four times body hits. A few hundred
kilobytes are scanned in memory on each call, so the index cannot go stale — the failure mode of
every documentation search is a hit that no longer exists.

## Reading order for an agent

1. `search_docs` for the problem, not the component: "busy button", "form error", "pinned column".
   The answer is usually a paragraph that names both the part and the rule.
2. `get_family` for the API, `get_guide` when the question spans families.
3. `get_parity` before promising a feature. It exists because the honest answer is sometimes "this
   system does not do that yet", and an agent that knows the gap can offer the documented pattern
   instead of writing code that quietly skips it.
4. `check_snippet` last. It now also catches `var(--rdk-...)` names that no token defines.

## Rules for agents using it

- Ask `get_family` before writing a component: the parts list is the API, and inventing a part that
  does not exist is the most common integration bug.
- Ask `list_tokens` with a prefix rather than guessing a variable name.
- Treat `generate_theme`'s `ok: false` as a hard stop: the returned CSS failed a contrast pair.
- Run `check_snippet` on anything you are about to hand back: it catches invented families,
  invented parts, unknown tokens and literal colours.
- Do not describe a capability because a page mentions it in passing: `get_parity` is the list of
  what is real, and the family page is the list of how to use it.

## Verificare che risponda

Il server parla JSON-RPC su stdio, quindi si può interrogare senza un client MCP — utile in CI e quando
"l'agente dice che non risponde":

```bash
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"probe","version":"0"}}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_token","arguments":{"name":"--rdk-space-400"}}}' \
  | node node_modules/@patricktabar/redrick-mcp/dist/bin.js
```

La seconda riga risponde

```json
{"result":{"content":[{"type":"text","text":"{\n  \"name\": \"--rdk-space-400\",\n  \"value\": \"calc(16px * var(--rdk-scale-space))\",\n  \"group\": \"space\"\n}"}]},"jsonrpc":"2.0","id":2}
```

Se `initialize` risponde e `tools/call` no, il problema è nell'argomento, non nel trasporto: i nomi dei tool
sono esatti e un nome sbagliato torna `unknown tool`.

## Risorse e prompt

| Tipo | Nome | Cosa dà |
| --- | --- | --- |
| resource | `redrick://family/{id}` | la pagina di una famiglia, in markdown |
| resource | `redrick://preset/{id}` | i token che un preset sovrascrive |
| resource | `redrick://tokens/{prefix}` | i token sotto un prefisso (`--rdk-space`) |
| resource | `redrick://docs/{id}` | il documento di una famiglia o di una guida |
| prompt | `build_screen` | sequenza i tool per costruire una schermata da una descrizione |
| prompt | `audit_palette` | sequenza i tool per verificare due colori di brand |

## Quando è sbagliato

- **Risponde con dati vecchi**: il server legge dal disco alla prima chiamata e tiene in cache. Dopo un
  `pnpm build` dei token o delle famiglie, riavvialo.
- **`unknown family`**: l'id non è quello della famiglia ma il nome del componente. `list_families` dà gli id.
- **`check_snippet` segnala token inesistenti ma il CSS li ha**: la snippet usa un nome senza prefisso
  (`--space-400` invece di `--rdk-space-400`).
- **Il client non vede il server**: il percorso in `args` è relativo alla directory da cui parte il client,
  non alla radice del progetto. Con `pnpm dlx` o un client GUI conviene un percorso assoluto.
