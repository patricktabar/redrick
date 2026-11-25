# AGENTS.md

Rules for anyone — human or agent — changing this repository. Read this before writing code; it encodes
decisions that were argued over, so re-litigating them costs more than following them.

## Commands

```bash
pnpm install                  # pnpm workspaces + turbo
pnpm build                    # turbo: tokens → packages (dependsOn ^build)
pnpm check                    # turbo typecheck + test, then the coverage gate
pnpm check:coverage           # fails if React Aria exports something unstyled
pnpm docs                     # Storybook on :6006
pnpm format                   # prettier
```

Node ≥ 26, pnpm 12, turbo 2. Test runner is **Vitest** (jsdom + Testing Library). Bundler is **Rsbuild**
(libraries and Storybook via `storybook-react-rsbuild`) — not Vite, not Turbopack.

## Non-negotiables

1. **Components read semantic tokens only.** `var(--rdk-color-neutral-7)` in a component stylesheet is a bug;
   add a semantic alias instead. Component variables (`--rdk-button-bg`) default to semantic ones.
2. **State is published as `data-*`**, never re-derived in React: `data-emphasis`, `data-tone`, `data-size`,
   plus RAC's own `data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled`, `data-invalid`.
3. **No literal design values.** Colours, spacing, radii, type, shadows, durations and z-index all come from
   `--rdk-*`. A hex or `12px` in component CSS fails review.
4. **Cascade layers decide ordering**, not specificity:
   `@layer rdk.tokens, rdk.theme.family, rdk.theme.variant, rdk.base, rdk.components, rdk.overrides;`
5. **Consumer `className` goes last**, so an equal-specificity consumer rule wins.
6. **Logical properties only** (`padding-inline`, `inset-block-start`) — RTL is free, retrofits are not.
7. **Motion is tokenised and reduced-motion is enforced once**, at token level. Only `opacity`/`transform` animate.
8. **Behaviour comes from RAC.** Never re-implement focus traps, typeahead or keyboard handling; never wrap RAC
   hooks just to rename them.
9. **Buttons are buttons, links are links.** `Link` is the navigation family; `Button` never takes `href`.

## The appearance model

Emphasis is loudness, tone is meaning; both map to steps of a 12-step scale.

| Emphasis  | Fill        | Hover       | Text               | Border      |
| --------- | ----------- | ----------- | ------------------ | ----------- |
| `solid`   | `tone.9`    | `tone.10`   | computed on-colour | —           |
| `soft`    | `tone.3`    | `tone.4`    | `tone.11`          | —           |
| `surface` | `neutral.2` | `neutral.3` | `neutral.12`       | `neutral.6` |
| `outline` | transparent | `neutral.3` | `neutral.12`       | `tone.7`    |
| `ghost`   | transparent | `neutral.3` | `tone.11`          | —           |

Tones: `neutral`, `accent`, `danger`, `success`, `warning`. Shape is a theme facet (`radiusScale`), never a prop.
The emphasis matrix must survive greyscale — if two emphases look identical without colour, the recipe is wrong.

## Token tiers

```
primitive  --rdk-color-neutral-1 … -12, --rdk-space-400      (authored, DTCG JSON)
semantic   --rdk-color-bg-canvas, --rdk-font-size-control     (components may read)
tone       --rdk-tone-accent-solid …                         (derived: 5 tones × 7 roles)
component  --rdk-button-bg                                    (consumers may override)
```

Sized tokens are `calc(<value> * var(--rdk-scale-space|radius|font))` so density stays adjustable.
A dark theme re-points the **primitive ramps** inside its block; semantics follow through `var()`.

## Adding a component family

1. `pnpm gen <family>` (or copy `src/components/button`).
2. Wrap the RAC exports; mirror RAC's part graph — do not invent an API.
3. Write CSS in `@layer rdk.components` with `--rdk-<family>-*` variables.
4. Test with the shared harness: `expectConformant` + keyboard/aria assertions.
5. Document it: `<family>.stories.tsx` **and** `<family>.mdx` with the eleven sections (Purpose, Anatomy, Usage,
   Emphasis & tone, Sizes, States, Tokens, Accessibility, Composition recipes, Do/Don't, Related) — at least
   three real recipes.
6. Set the registry row to `status: 'tested'` with its documented `vars`.
7. `pnpm check` must stay green; the coverage gate must stay ok.

## Testing

- Vitest + Testing Library + `user-event`. Assert roles, accessible names, `aria-*` wiring and RAC state.
- **Do not assert computed styles** — jsdom does not resolve custom properties. Visual judgement happens in
  Storybook, in light and dark.
- Tokens and themes are tested as strings/values (`buildCss()`, `generateTheme()`), not snapshots.

## Git

Semantic commits, imperative, scoped:

```
feat(button): add loading state
fix(tokens): keep semantic aliases out of primitive paths
docs(button): add destructive-confirmation recipe
chore: bump turbo
```

One commit per significant block; never commit `dist/`, `.hermes/` or `storybook-static/`.

## Known traps in this repo

- **Style Dictionary 5**: `$value` tokens need `usesDtcg: true` on the config _and_ on `formattedVariables`,
  or every variable emits `undefined`.
- **Theme overrides are merged in JS**, not by listing two source files — duplicate paths make SD emit the
  declaration twice.
- **Rsbuild + Storybook**: stories need the automatic JSX runtime; `apps/docs/tsconfig.json` (`jsx: react-jsx`)
  and `apps/docs/rsbuild.config.ts` exist for that reason. Without them you get `React is not defined`.
- **Dark mode in Storybook** needs the theme CSS imported in `.storybook/preview.tsx`, not just the attribute.
- **`node_modules` sits on a 9p Windows mount**: installs and Vitest are slow; do not interpret slowness as a hang.
- If `git` reports `dubious ownership`, the workspace ACL changed — `git config --global --add safe.directory <path>`.

## Where the decisions live

- `.hermes/specs/2026-11-25-design-language.md` — the design-language contract (not committed; local working copy).
- `.hermes/plans/2026-11-25_120325-*.md` — roadmap and task list (local).
- `docs/decisions/` — ADRs, once written.
