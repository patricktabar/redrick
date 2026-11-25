# Contributing

Redrick is developed locally: no Jira, no hosted CI. The gates below are the contract instead.

## Setup

```bash
pnpm install
pnpm build
pnpm check        # must be green before and after your change
pnpm docs         # Storybook on :6006
```

Node ≥ 26 and pnpm 12. If `pnpm install` warns about ignored build scripts, allow `esbuild` — the bundler
needs its binary.

## The one workflow that matters: adding a family

A "family" is one component namespace (`button`, `dialog`, `table`). Every family is the same shape, which is
why the coverage gate can tell you what is missing.

```bash
pnpm --filter @patricktabar/redrick-react test   # baseline
```

1. **Scaffold.** Copy `packages/redrick-react/src/components/button/` to `<family>/` and rename, or run the
   generator once it lands (`tools/scaffold.ts`).
2. **Wrap, don't invent.** Mirror React Aria's part graph (`Table.Root/Header/Body/Row/Cell`). If RAC exports
   twelve parts, that is the shape.
3. **Style with tokens.** Component CSS lives in `@layer rdk.components`, declares `--rdk-<family>-*` variables
   whose defaults are semantic tokens, and never contains a literal colour, size, radius or duration.
4. **Test the contract**, not the markup:
   - `expectConformant(<Button>Save</Button>, { role: 'button', name: 'Save' })`
   - keyboard path (`user-event`), disabled behaviour, `aria-*` wiring, consumer `className` last.
5. **Document it.** Two files:
   - `<family>.stories.tsx` — `Playground`, `Sizes`, `States`, `EmphasisMatrix` (+ greyscale twin), `InContext`,
     `Accessibility`.
   - `<family>.mdx` — eleven sections: Purpose, Anatomy, Usage, Emphasis & tone, Sizes, States, Tokens,
     Accessibility, Composition recipes (≥3 real ones), Do / Don't, Related.
6. **Register it.** In `src/registry.ts`, set the row's `status` to `'tested'` and list its documented `vars`.
7. **Green gate.** `pnpm check` — typecheck, tests, and the coverage gate.

## Gates

| Gate     | Command                              | Fails when                                                           |
| -------- | ------------------------------------ | -------------------------------------------------------------------- |
| Types    | `pnpm typecheck`                     | any TS error                                                         |
| Tests    | `pnpm test`                          | any failing test                                                     |
| Coverage | `pnpm check:coverage`                | a React Aria export is neither wrapped nor allowlisted with a reason |
| Tokens   | `pnpm build`                         | a reference does not resolve, or a theme file fails to emit          |
| Docs     | `pnpm --filter docs build-storybook` | a story or MDX page fails to compile                                 |

Never allowlist a real component to make the coverage gate pass. Allowlist entries are for contexts, providers
and RAC internals, each with a one-line reason in `tools/coverage.allowlist.json`.

## Style

- Prettier decides formatting (`pnpm format`); `tsc` decides correctness. There is no ESLint yet, deliberately.
- TypeScript strict, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`; import `.ts`/`.tsx` extensions.
- CSS: logical properties, `@layer`, custom properties, no nesting, no `!important`.

## Commits

Semantic and scoped — `feat(table): add row selection`, `fix(tokens): resolve tone aliases`,
`docs(button): add destructive-confirmation recipe`. One commit per significant block; keep the tree green at
every commit so a bisect is meaningful.

## Accessibility bar

WCAG 2.2 AA, keyboard-complete, visible focus on everything interactive, no colour-only signalling. If RAC
already provides the behaviour, test it rather than reimplementing it.

## Reporting work

Say what changed, what you verified (command + result), and what is left. No process narration.
