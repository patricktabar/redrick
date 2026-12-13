# Contributing

Redrick is developed locally: no Jira, no hosted CI. The gates below are the contract instead.

## Setup

```bash
pnpm install
pnpm build          # tokens CSS, react dist, charts, themes, mcp
pnpm check          # must be green before and after your change (builds Storybook, then runs Playwright)
pnpm docs:build     # Storybook build (pnpm --filter docs storybook for the dev server on :6006)
pnpm studio         # theme studio on :3000
```

Node ≥ 24 and pnpm 12 (developed on 26; the tools and suites also run on 24.22). If `pnpm install` warns
about ignored build scripts, allow `esbuild` — the bundler
needs its binary.

### If pnpm rewrites `node_modules`

`pnpm` prints `The modules directory … has to be recreated. This modules directory was created
using a different virtual-store-dir-max-length value` when the same checkout is installed from two
operating systems: the default length is 120 on Linux and 60 on Windows. This repo pins
`virtualStoreDirMaxLength: 60` in `pnpm-workspace.yaml`, so the tree is portable — but a tree created
before that pin is not. Let pnpm recreate it once (`pnpm install`, or delete `node_modules` first if
it refuses), and do not install the same folder from both WSL and Windows afterwards.

### Several projects on different pnpm majors

Corepack is not required. pnpm resolves its own version from the project manifest: `packageManager`
pins one exact version, `devEngines.packageManager` takes a range, and pnpm records the resolved
version in `pnpm-lock.yaml` under `packageManagerDependencies`. When the running binary does not
satisfy the pin, the default `pmOnFail: download` fetches and runs a matching pnpm for that project
only — so a global pnpm 12 can run an older repo pinned to 11, and vice versa.

That switch needs the registry, so a machine behind a mirror-only network can set `onFail: warn`
(the choice this repo makes) and stay on whatever major it has. For a one-off different version,
`pnpm with <version> <command>` runs a single command under another release.

The browser suite needs Chromium once: `pnpm exec playwright install chromium`. If the default install
path is not writable (a read-only home, a container), point it somewhere writable and export the same
variable when running the suite:

```bash
export PLAYWRIGHT_BROWSERS_PATH="$HOME/.cache/playwright"
pnpm exec playwright install chromium
pnpm test:e2e
```

`pnpm dev` runs Storybook on :6006 and the theme studio on :3000; `pnpm dev:docs`, `pnpm dev:studio` and
`pnpm dev:example` start them individually. `apps/example` is the consumer console used as the visual canvas
for the system — run it when you change component CSS, not just Storybook.

### Registry

This project resolves from **npmjs**, pinned in `pnpm-workspace.yaml`:

```yaml
registry: https://registry.npmjs.org/
```

The machine-wide configuration points at a Nexus mirror, and that mirror serves stale or blocked
versions without saying so — a resolved version can differ from the lockfile and the install still
reports success. Pinning the registry in the workspace file makes every command (`pnpm install`,
`pnpm add`, `pnpm dlx`, script-triggered installs) bypass Nexus without anyone remembering a flag.

On a network that can only reach a mirror, override it per command — the flag wins over the file:

```bash
pnpm install --registry https://nexus.example/repository/npm/
```

Check what an install actually used with `pnpm config get registry` from the repo root, and
`node tools/doctor.mjs` for the full picture.

### One toolchain per checkout

Do not install with pnpm inside WSL and then run pnpm on Windows (or the reverse) against the same folder. WSL
creates real symlinks in `node_modules`; Windows pnpm meets them as reparse points it cannot replace and fails
with:

```
[EACCES] EACCES: permission denied, open '...\node_modules\typescript\package.json'
```

Pick one side, then use pnpm's own commands — do not hand-roll this:

```bash
pnpm clean      # removes node_modules in every workspace project, without following NTFS junctions
pnpm ci         # pnpm clean + pnpm install --frozen-lockfile, in one step
```

`pnpm clean` exists in pnpm 12 and is junction-safe by design, which is exactly why a local `rm -rf` is the wrong
tool on Windows. It takes `--lockfile` when the lockfile itself is suspect and `--yes` for scripts.

### If a script looks stuck

Run `node tools/doctor.mjs`. It prints node, pnpm, registry, lockfile and TypeScript with a timing per step, so a
hang turns into a named step. Two very different failures hide behind "pnpm is stuck":

- **`pnpm --version` itself hangs** — the package manager bootstrap is trying to download something. Nothing in
  this repo asks for that any more: Corepack is still enabled globally, or a `packageManager` field was added back.
  `corepack disable` (and `unset COREPACK_HOME`) gets you unstuck.
- **A spinner with no progress during `pnpm install`** — the registry is unreachable from that machine. Run
  `pnpm config get registry`; if it points at npmjs and your network only reaches a mirror, that is the hang.
- **`pnpm --version` is instant but a script hangs** — a long-running task, not a hang: `pnpm dev` prints nothing
  until Storybook finishes its first build (30-90 s on a cold cache), and turbo buffers output until then.
  `pnpm dev:studio` is the faster one to sanity-check the toolchain.

### When Corepack cannot find the pinned pnpm

The root `package.json` pins **pnpm 12.24.0** and `engines.pnpm` is `>=12 <13`. pnpm 11 cannot run this workspace:
the lockfile, the workspace protocol and `catalogs` all assume 12.

If `pnpm -v` prints 11.x, one of these is true:

```bash
# a) let pnpm fetch the pinned version itself (manage-package-manager-versions is on in .npmrc)
pnpm -v          # prints 12.24.0 after a one-off download

# b) install it globally once, so nothing is downloaded per command
npm i -g pnpm@12.24.0
```

Note that `latest` on npm is 12.23.0 — 12.24.0 is published under the `next-12` tag, so an unqualified
`npm i -g pnpm` will _not_ give you the pinned version. `engine-strict=true` in `.npmrc` makes the wrong version
fail immediately instead of half-working.

If Corepack is in the path, it resolves the pin from the configured registry, and behind a Nexus or Artifactory
proxy that does not mirror the `pnpm` package it fails with:

```
[ERROR] No matching version found for pnpm@12.23.0 while fetching it from <proxy>
```

The version exists upstream, so the mirror is the problem. Either:

```bash
# ask the registry what it actually has
npm view pnpm versions --registry https://<your-proxy>/repository/npm-group | tail -5

# or bypass the proxy for the tool itself
COREPACK_NPM_REGISTRY=https://registry.npmjs.org/ pnpm dev
```

With `.npmrc` pointing at npmjs, pnpm's own manager-version handling fetches the pinned pnpm from there, so the
two settings reinforce each other.

If the mirror carries a different pnpm, set `packageManager` to that version rather than removing the pin — an
unpinned toolchain is how lockfile churn starts.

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

| Gate         | Command               | Fails when                                                                        |
| ------------ | --------------------- | --------------------------------------------------------------------------------- |
| Types        | `pnpm typecheck`      | any TS error                                                                      |
| Tests        | `pnpm test`           | any failing test                                                                  |
| Coverage     | `pnpm check:coverage` | a React Aria export is neither wrapped nor allowlisted with a reason              |
| Tokens       | `pnpm build`          | a reference does not resolve, or a theme file fails to emit                       |
| Docs         | `pnpm docs:build`     | a story or MDX page fails to compile                                              |
| Docs runtime | `pnpm test:docs`      | a `--docs` page throws while rendering (missing import, bad `of=`, invalid story) |
| Release      | `pnpm check:release`  | a published package lacks `files`, `types`, or a built `dist`                     |
| Consumer     | `pnpm check:consumer` | a tarball install fails to resolve a subpath, a type or a stylesheet              |
| Browser      | `pnpm test:e2e`       | tree/navigation-tree keyboard contract, real layout, both viewports               |

Never allowlist a real component to make the coverage gate pass. Allowlist entries are for contexts, providers
and RAC internals, each with a one-line reason in `tools/coverage.allowlist.json`.

## Style

- Prettier decides formatting from `@patricktabar/prettier-config` (`pnpm format`); ESLint 10 flat config
  decides style (`pnpm lint`); `tsc` decides correctness. TypeScript is pinned to 6.x because typescript-eslint
  does not support the 7 native port.
- TypeScript strict, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`; import `.ts`/`.tsx` extensions.
- CSS: logical properties, `@layer`, custom properties, no nesting, no `!important`.

## Commits

Semantic and scoped — `feat(table): add row selection`, `fix(tokens): resolve tone aliases`,
`docs(button): add destructive-confirmation recipe`. One commit per significant block; keep the tree green at
every commit so a bisect is meaningful.

## Accessibility bar

WCAG 2.2 AA, keyboard-complete, visible focus on everything interactive, no colour-only signalling. If RAC
already provides the behaviour, test it rather than reimplementing it.

## Releases

The five published packages are **fixed** in changesets: one version, one changelog, released together,
because `redrick-react` and `redrick-react-charts` read tokens `redrick-tokens` writes.

```bash
pnpm changeset          # describe the change, pick the bump
pnpm version-packages   # apply bumps and rewrite changelogs
pnpm release            # build everything, then changeset publish
```

`docs` and the theme studio are private and ignored by changesets. `1.0.0` is the contract freeze; before
that, breaking changes are allowed but must be named in the changeset body.

`redrick-react` publishes compiled output: `pnpm --filter @patricktabar/redrick-react build` runs `tsc` and
copies each family's stylesheet into `dist`, then regenerates the `exports` map from the component folders.
Adding a family never means hand-editing the map — but it does mean rebuilding before Storybook or a
consumer sees it.

## Reporting work

Say what changed, what you verified (command + result), and what is left. No process narration.
