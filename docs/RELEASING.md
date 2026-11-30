# Releasing Redrick

Six packages ship together at one version: `tokens`, `themes`, `fonts`, `react`, `react-charts`,
`mcp`. The changeset `fixed` group enforces the lockstep; `docs`, `theme-studio` and `example` are
private and never published.

Nothing here runs automatically. There is no CI and no publish pipeline — the gate is `pnpm check` and
the release is a local command you run deliberately.

## Before the first publish

- `npm login` with an account that owns the `@patricktabar` scope, and 2FA available.
- `npm view @patricktabar/redrick-react` should 404 today; after publishing it must resolve.

## The release

```bash
pnpm install                 # lockfile in sync
pnpm check                   # typecheck, tests, coverage, lint, build, docs, release, consumer, e2e
pnpm version-packages        # consume changesets → 0.2.0 + CHANGELOGs
git diff --stat              # review: every package bumped, changelog entries read correctly
pnpm check                   # the gate again, on the bumped tree
pnpm release                 # build everything, then changeset publish
```

`pnpm release` publishes in dependency order (tokens → themes → fonts → react → charts → mcp).
`workspace:^` ranges are rewritten to the released version by pnpm at this point.

## Verify the publish

```bash
npm view @patricktabar/redrick-react version
npm view @patricktabar/redrick-tokens version
# a real consumer install, outside the monorepo:
mkdir -p /tmp/rdk-smoke && cd /tmp/rdk-smoke && npm init -y
npm add @patricktabar/redrick-react @patricktabar/redrick-tokens @patricktabar/redrick-fonts
node -e "import('@patricktabar/redrick-react/button').then(m => console.log(!!m.Button))"
ls node_modules/@patricktabar/redrick-react/dist/components/button   # index.js, index.d.ts, button.css
ls node_modules/@patricktabar/redrick-tokens/dist/themes | wc -l      # 24 variants
```

If a stylesheet import fails, the export map is wrong — that is exactly what `node tools/release-check.mjs`
exists to catch: it now verifies that every export target in the tarball surface resolves on disk.

## After the release

```bash
git tag v0.2.0
git push --follow-tags
```

Then update `ROADMAP.md` ("nothing is on npm yet" → published versions) and this file's first-publish
note.

## If something is wrong

`npm deprecate` the version with a message pointing at the fix; do not `npm unpublish` — installs that
already resolved the bad version keep breaking, and the tarball stays in caches. Ship a patch.

## What must not change without a major

- token names (`--rdk-*`), component variables, part names, `data-*` state attributes;
- the shape of `presets.json` (`families[].defaults`, `variants[]`) — switchers read it;
- the export subpaths per family (`@patricktabar/redrick-react/<family>` and `/styles.css`).
