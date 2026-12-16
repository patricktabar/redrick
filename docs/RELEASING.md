# Releasing Redrick

Nine packages ship together at one version: `tokens`, `themes`, `fonts`, `formats`, `data-table`,
`react`, `react-charts`, `agents`, `mcp`. The changeset `fixed` group enforces the lockstep; `docs`,
`theme-studio` and `example` are private and never published.

The gate runs in CI (`.github/workflows/ci.yml`, the same `pnpm check` on every push and pull request).
The release is still four deliberate commands, and `tools/release.mjs` never publishes on its own.
The `release` workflow (see §4) wraps exactly those commands for the day you would rather press a button.

## 1. What would ship

```bash
pnpm release:status
```

Prints the version every package is on, the changesets waiting, whether the tree is clean, and whether
any package is missing a licence. If versions are not in lockstep, nothing else in this file matters.

## 2. Version

```bash
pnpm release:version
```

Refuses on a dirty tree, off `main`, or with no changesets — the bump should be the only thing in the
diff. Consumes `.changeset/*.md` into versions and `CHANGELOG.md`s, then updates the lockfile.

```bash
git diff --stat     # every package bumped, changelogs read correctly
pnpm check          # the full gate, on the bumped tree
```

## 3. Verify the artefact

```bash
pnpm release:verify
```

This is the step that matters. It runs `pnpm pack` for each package into `.release/` and then reads the
tarball — not the repo — for:

| Check                                                    | What breaks at install time without it                       |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| `README.md`, `LICENSE` in the tarball                    | npm shows an empty, unlicensed page                          |
| `dist/` present when `files` claims it                   | install resolves, import 404s                                |
| every `exports` target exists inside the tarball         | the repo resolves it from `src`, the tarball does not        |
| no `src/`, `test/`, `tsconfig`                           | source and tests land in a consumer's `node_modules`         |
| no `workspace:` ranges, siblings at the released version | `ERR_PNPM_WORKSPACE_PKG_NOT_FOUND` on install                |
| `publishConfig.access: public`                           | a scoped package publishes private and nobody can install it |

All nine packages are MIT: the `LICENSE` file and the `license` field are part of the tarball, and
`verify` fails a package that drops either.

It writes `.release/manifest.json` with the size and sha512 of each tarball. `pnpm size` then compares
each package's gzipped weight against `tools/size-budget.json`; a package without an entry fails, so a
new one has to state its budget instead of inheriting whatever it happens to weigh. Two kinds of finding come
out: **problems** (exit 1, fix them now) and **decisions** (licence, repository URL — questions for a
person; they block `publish` but not the dry run).

## Moving the repository

The URL lives in one place — the root `package.json` — and every package inherits it through `verify`.

```bash
node tools/release.mjs repo https://github.com/<owner>/<name>
git remote add origin https://github.com/<owner>/<name>.git
git push -u origin main --follow-tags
pnpm release:verify
```

`verify` refuses to pass while the URL is missing, so a tarball never reaches npm without a source link.
Two things worth knowing before the first push: the history is 34.5 MiB, of which 37 MB on disk is
`design-shots/` (408 PNGs) — fine for GitHub, but it is review evidence, not library code, so moving it to
release assets later is a legitimate cleanup. And `.hermes/` (plans and decisions in progress) is ignored
on purpose: it is the working notebook, not the record.

### The gate runs inside the release

`release.yml` runs `pnpm check` on the commit it is about to publish, before it builds anything to ship. A red or
unfinished gate therefore stops the release where it can still be stopped: at the release, not after it.

This replaced two things at once:

- **Reading a gate run** — the previous version asked the API whether some *other* run on this SHA had passed. That
  only works if `main` is gated on every push, which is what it was: 175 runs and 693 billed minutes in sixteen
  days, for a signal the pull request had already given.
- **Being gated on every push to `main`** — now a merge is verified by its pull request, `main` gets one nightly
  gate for early warning, and the release verifies its own commit. Same guarantee, once per release instead of once
  per push.

**Cost, measured**: December used 1,822 Actions minutes of a 2,000 allowance, 1,686 of them from `ci` — 408 runs,
233 from pull requests and 175 from pushes to `main`. Removing the push-to-`main` trigger alone removes roughly 690
minutes a month; the release adds back ~4 per publish.

If a publish refuses, the message says which of the three it is: the gate failed, the gate is still running, or —
with the dispatch path — nothing has checked this commit at all. (The last two cannot happen when the release runs
the gate itself, which is the point.)

## 4. Publish

```bash
npm login                        # an account that owns @patricktabar, with 2FA available
pnpm release:publish             # dry run: prints the plan and stops
REDRICK_RELEASE=1 pnpm release:publish --publish
```

It publishes the tarballs `verify` produced, in dependency order (tokens → themes → fonts → formats →
data-table → react → charts → agents → mcp), so `workspace:^` ranges are rewritten by pnpm before the
upload and never leak. `--tag-next` publishes under the `next` dist-tag instead of `latest`.

### From GitHub Actions

`.github/workflows/release.yml` runs the same pipeline — status, build, `release-check`, `verify`,
`publish` — and then tags `v<version>` and creates the GitHub Release. It runs only when a person
starts it (Actions → release → Run workflow), only on `main`, and only after typing `publish` into the
confirmation field.

One-time setup, **per package** (nine of them): on npmjs.com, in the package's Settings, a trusted
publisher with provider **GitHub Actions**, organization `patricktabar`, repository `redrick`, workflow
filename `release.yml`, and no environment. Under _Allowed actions_, `npm stage publish` is always on;
check **Allow npm publish** and **Allow npm dist-tag** as well. Keep the publishing access on
"Require two-factor authentication and disallow bypass 2fa tokens" — the OIDC token is not a bypass
token, so the strictest setting is the one that works.

The two checkboxes are what decide the release's shape, so they are worth understanding before a run:
without **Allow npm publish** npm _stages_ the upload and waits for a maintainer's approval, and every
later attempt answers `409 … previously staged version` until someone approves or the version is
burned; without **Allow npm dist-tag** the cleanup step reports the stale `next` tags instead of
removing them. There is no `NPM_TOKEN` in the repository — `id-token: write` on the job is the whole
credential, and the workflow pins an npm new enough to exchange it.

The workflow ends with the same consumer smoke test as below, run against the exact version it just
published, so a broken tarball fails the release instead of a consumer's first `npm add`.

Not enabled: `npm publish --provenance`. Provenance needs a public source repository; while this repo
is private, publishing carries no attestation. Revisit when it goes public.

## 5. After

```bash
git tag v0.2.0 && git push --follow-tags
npm view @patricktabar/redrick-react version
```

Then a real consumer install outside the monorepo, because a tarball check cannot catch everything:

```bash
mkdir -p /tmp/rdk-smoke && cd /tmp/rdk-smoke && npm init -y
npm add @patricktabar/redrick-react @patricktabar/redrick-tokens @patricktabar/redrick-fonts react@19 react-dom@19
printf "import { Button } from '@patricktabar/redrick-react/button';\nconsole.log(typeof Button);\n" > entry.jsx
npx -y esbuild entry.jsx --bundle --format=esm --outfile=out.js --log-level=error
ls node_modules/@patricktabar/redrick-tokens/dist/themes | wc -l      # 27 theme files
```

Bundle it; do not `import` the entry in bare Node. The component entries import their CSS, and Node
cannot load a `.css` file — a bundler is how a consumer resolves them, so an `esbuild --bundle` is the
honest version of this check. (The first publish taught this: the install worked and the bare `node -e`
died on `ERR_UNKNOWN_FILE_EXTENSION` for `spinner.css`.)

## If something is wrong

`npm deprecate` the version with a message pointing at the fix; do not `npm unpublish` — installs that
already resolved the bad version keep breaking, and the tarball stays in caches. Ship a patch.

## What must not change without a major

- any `--rdk-*` custom property name, and any `data-*` attribute the CSS selects on;
- the `exports` subpaths (a family is addressed by its path);
- the shape of `presets.json` (`families[].defaults`, `variants[]`) — switchers read it;
- the shape of `ThemeFacets` and the token JSON;
- the parts a family exposes (`Button`, `Dialog.Root`, …). Adding is fine; renaming is not.

Below 1.0, while nobody consumes the packages, the opposite rule applies: no deprecation layers, clean
breaks. That ends the day the first version is published.

## The docs are snapshotted after the tarball, never before

`tools/docs-version.mjs <version>` writes a `docusaurus docs:version` snapshot and keeps the last **three**
archived versions. It runs from `release.yml`, **after** the smoke test has seen all nine packages on the
registry — never from the versioning step.

The order is the whole point. A snapshot taken before publishing writes a `/docs/<version>` page for a release
that can still fail; 0.17.0 came close. A snapshot taken after is a page that describes something that exists.

What a reader gets once a version exists:

- `/docs` is the newest **released** version, not the newest commit
- `/docs/next` is `main`
- a version dropdown in the navbar, which Docusaurus hides while there is only one entry

Three versions, then the oldest is dropped: past that, a documentation site becomes a museum of its own history,
and the reader looking for very old behaviour is better served by the package's own README.
