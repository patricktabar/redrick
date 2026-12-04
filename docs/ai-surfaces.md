# AI surfaces, a code editor, and a Persona — analysis for Redrick

Written 2026-12-03. Four requests: a lightweight code editor, a Persona component, distribution of
`AGENTS.md` / `DESIGN.md`, and a set of components for AI chat surfaces modelled on shadcn.io.

The rule this document follows is the one the roadmap already uses: **a component earns a family only when
nothing we ship can carry it.** Everything else is a mode, a variant, or a pattern built from what exists.

---

## 1. CodeEditor

### What was asked

A thin wrapper, pre-styled by theme, over CodeMirror — with `@uiw/react-codemirror` named as the binding.

### The two paths

| | CodeMirror 6 directly | `@uiw/react-codemirror` |
| --- | --- | --- |
| What it adds | nothing — we write the React binding | a React wrapper, ~30 kB, plus its own release cadence |
| Theme | `EditorView.theme()` from our tokens | same, through its `theme` prop |
| Extensions | our list, in our order | our list, passed through |
| Risk | one binding to maintain (~120 lines) | a third-party layer between us and a version we do not control |
| Cost of a bug | ours to fix | a bug report upstream, then a fork |

**Recommendation: CodeMirror 6 directly.** Our charter already says we own the version of a dependency a
consumer never sees (Recharts is re-exported for exactly this reason). A wrapper whose whole job is
`useEffect` + `new EditorView()` is not worth a dependency we cannot patch. The binding is small enough to
read in one sitting, and it keeps `@codemirror/*` as our only direct surface.

### Shape of the component

```
CodeEditor        value, onChange, language, readOnly, height, lineNumbers, wrap, extensions
CodeEditor.Field  the same, as a labelled form field (message, invalid, required)
```

- **Tokens, not a second palette.** The editor theme is built from `getComputedStyle` on mount and rebuilt
  on theme change; colour names come from the same `--rdk-syntax-*` the `CodeBlock` already uses, so a code
  block and an editor in the same page cannot disagree.
- **Languages** are opt-in imports (`@codemirror/lang-json`, `-javascript`, `-python`, `-markdown`, …); the
  package ships none by default, because a chat composer that pulls sixteen grammars is not lightweight.
- **Read-only diff mode** reuses the `CodeBlock` diff contract (`added` / `removed` / prefixes), so the same
  patch reads the same in both components.
- **Form integration**: `CodeEditor.Field` wraps ours in `Form.Field`, so the existing label, description
  and error plumbing applies with no new pattern.
- **Size**: CM 6 core is ~130 kB min+gzip with one language; the wrapper adds ~1 kB.

**Decision D1** — CodeMirror directly, or `@uiw/react-codemirror`.

---

## 2. Persona

### What was asked

One component, several sizes and configurations, to make it easy for users to compose blocks.

### What it is (from Fluent)

Avatar + primary text + secondary text + optional presence badge, laid out in a row, at a fixed set of
sizes (`extra-small` → `huge`), with optional secondary-line and tertiary-line slots, and an optional
`presenceOnly` rendering for avatar-only contexts.

### Relationship to what we have

`avatar` exists and is good: image, initials, fallback, tones, sizes. Persona is **composition**, not a new
primitive — the same argument we used for ActionButton. But unlike ActionButton it carries layout decisions
that a thousand consumer screens would otherwise each re-invent (gap, alignment, when the secondary line
truncates, what happens when the name is two lines).

| | Extend `Avatar` | New `Persona` family |
| --- | --- | --- |
| Where the layout lives | in every consumer | in one place |
| Avatar stays honest | yes | yes — Persona renders an Avatar |
| Cost | a growing Avatar with text slots it should not own | one small family, ~80 lines |

**Recommendation: a `Persona` family that composes `Avatar`.** Sizes `xs | sm | md | lg | xl`, `layout`
`horizontal | vertical`, slots `name`, `description`, `meta`, `trailing`; `presence` (`online | away | busy |
offline`) drawn on the avatar, never colour-only — the word is in the accessible name.

**Decision D2** — a `Persona` family, or `Avatar` gains text slots.

---

## 3. `AGENTS.md` and `DESIGN.md`

### What was asked

How we create, distribute and install them with the library and/or the MCP, if we consider it necessary.

### The two documents are not the same thing

| | `DESIGN.md` | `AGENTS.md` |
| --- | --- | --- |
| Reader | a model asked to *design* a screen | a model asked to *write code* in this repo |
| Content | tokens, type ramp, radii, spacing, per-component recipes | install, imports, package layout, do-not rules, verification |
| Standard | the getdesign.md format (YAML front matter: `colors`, `typography`, `rounded`, `spacing`, `components` with `{colors.x}` references) | ours — no standard exists |
| Who consumes it | design tools, agents, humans comparing systems | coding agents |

### Yes, both are necessary — but they are generated, not hand-written

A hand-maintained `DESIGN.md` rots the first time a token changes. Ours is a **build artifact**:

- Style Dictionary already has every value we would write by hand. A `design-md` format added to the token
  build emits `dist/DESIGN.md` in the getdesign schema, with `components` filled from the same recipes the
  stylesheets use. One source, two outputs.
- `AGENTS.md` cannot be generated from tokens, but it can be generated from **the registry**: package list,
  export entries, tier, a11y contract per family. Most of it is already in `registry.ts`, and the MCP
  already serves that knowledge. The prose sections (do-not rules) stay hand-written in the template.

### Distribution: three channels, one artifact each

| Channel | What ships | Why |
| --- | --- | --- |
| npm (`@patricktabar/redrick-agents`) | `DESIGN.md`, `AGENTS.md`, a `redrick-agents init` bin | works without our MCP, and with any tool that reads files |
| MCP (`@patricktabar/redrick-mcp`) | the same two documents as resources | an agent that has the MCP does not need to find a file |
| Repo root | `DESIGN.md` and `AGENTS.md`, generated and committed | a human reads them in the checkout |

`init` copies the files into the consumer's repo and prints what it wrote; it never edits a file it did not
create. That is the whole CLI — no prompts, no config.

**Decision D3** — generate `DESIGN.md` from tokens and `AGENTS.md` from the registry, and ship them through
npm + MCP.

---

## 4. AI chat surfaces

### What shadcn ships, and what we already have

| shadcn | Ours today | Verdict |
| --- | --- | --- |
| `bubble` | — | **new**, small: the box + variants + align |
| `message` | `comment` is close but is a *thread* item | **new**, layout only |
| `message-scroller` | `scroll-area` | **new** — the anchoring logic is the component |
| `message-branch` | — | **new**, small: arrows + count between siblings |
| `prompt-input` | `text-area` + `tags-input` + `file-trigger` | **new** composer; the parts exist |
| `attachment` | `tag-group`, `file-trigger` | **new** — file chip with upload state |
| `artifact` | `floating-panel`, `sheet`, `tile` | **new** panel; no `card` family yet |
| `trace` (steps) | `timeline` | **new** `trace`, timeline is chronological, trace is causal |
| `plan` | `timeline` | **variant of `trace`**, not its own family |
| `reasoning` | — | **variant of `trace`** (one line, folds) |
| `chain-of-thought` | — | **pattern** on `trace` + `code-block`, no family |
| `commit` | — | **new**, tier D |
| `checkpoint` | — | **new** `marker` (the rule + label), checkpoint is a pattern |
| `confirmation` | `info-state` | **pattern** on `info-state` + `button` |
| `agent` | — | **new**, composed of `accordion` + `badge` + `code-block` |
| `canvas` | `split-view`, `masonry` | **new**, and the only real dependency question |
| `audio-player` | `video-player` | **new**; shares the transport contract |
| `speech-input` | — | **new**, small: mic + level meter |
| `stack-trace` | `code-block` + `disclosure` | **pattern**, not a family |
| `context` / `environment-variables` | `description-list` + `code-block` | **patterns** |

Fourteen of the twenty-two resolve into seven new families plus six documented patterns. That ratio is the
argument for doing this at all: the surfaces are new, the primitives are mostly ours.

### The seven new families

| Family | Tier | Composes | Why it is its own family |
| --- | --- | --- | --- |
| `bubble` | C | — | alignment + variant is a layout nobody should re-derive |
| `message` | C | `avatar`, `bubble` | the row around the bubble: name, time, actions, side |
| `message-scroller` | C | `scroll-area` | anchor-on-send, follow-on-stream, jump-to-end are behaviour |
| `prompt-input` | C | `text-area`, `attachment`, `menu` | the composer contract: Enter sends, Shift+Enter breaks |
| `attachment` | D | — | file chip + upload state, used in two places at once |
| `trace` | C | `disclosure` | one line per step, status + folded output; `plan` and `reasoning` are modes |
| `artifact` | D | `code-block` | the panel that holds a work product, with its own actions |

`marker`, `commit`, `agent`, `audio-player`, `speech-input` follow in later waves; `canvas` last, because it
is the only one that may want a graph library.

### Roadmap

| Wave | Contents | Outcome |
| --- | --- | --- |
| **H** — the thread | `bubble`, `message`, `message-scroller`, `prompt-input`, `attachment` + `Guides/AI chat` | a working chat with attachments, ours |
| **I** — the work | `trace` (with `plan`, `reasoning` modes), `marker`, `artifact`, `commit`, `confirmation` pattern | the agent's process is legible |
| **J** — the extras | `agent` card, `audio-player`, `speech-input`, `stack-trace` + `context` patterns | the remaining surface |
| **K** — the board | `canvas`, behind decision D4 | node editors, if we want them |

Every family here ships with the same obligations as the last seventy-eight: `data-*` state attributes, a
token reference test, a story in both schemes, and a measured shot.

### Decision D4 — Canvas

`@xyflow/react` is 45 kB, mature, keyboard accessible, and does everything. shadcn.io deliberately does not
use it and rebuilds a reduced canvas. For us the question is: does Redrick ship a *board* (nodes, edges,
pan, zoom, connect) or does it ship a *node card* and let the consumer bring React Flow?

**Recommendation: ship the node card (`CanvasNode` family) and document React Flow as the engine.** A board
is an application, not a component; owning pan/zoom/edge routing is a second product.

### Decision D5 — one `trace` family or four

`plan`, `reasoning` and `chain-of-thought` are the same geometry: a stack of lines with status, folding to
their output. **Recommendation: one `trace` family with `variant: 'steps' | 'plan' | 'reasoning'`, and
`chain-of-thought` stays a pattern** — four families here would be one idea wearing four names.

---

## What I would do first

Wave H. It is the only wave that produces something a person can use end to end, and every family in it
reuses parts we already trust. `trace` can wait for wave I without blocking it.

The three side requests have no dependencies on the waves, and can be done in parallel: `Persona` is a
morning, the CodeEditor is a day, the `DESIGN.md` generator is a day plus the npm/MCP wiring.
