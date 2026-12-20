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

### A fix without a changeset publishes nothing

`release:version` consumes pending changesets; if `main` carries none, it bumps nothing. The release workflow then finds
every package already on the registry, skips the publish, keeps the existing tag, and **exits green** — a run that looks
like a release and shipped nothing. 0.22.0 was dispatched exactly that way; the tag stayed on 0.21.0 and the only trace was
one log line, `every package was already published — this run changed nothing`.

So the work has to carry its note: any pull request touching `packages/<package>/src/` must add a `.changeset/*.md`, and
`tools/changeset-guard.mjs` fails the check job when it does not. The exemption is the `no-changeset` label plus a sentence
in the pull request body explaining why — a click with no sentence is an exemption nobody can read six months later. Tests
(`packages/<package>/test/`) and docs are outside the published surface and need no note.

Before dispatching, `pnpm release:status` must show at least one pending changeset. If it shows none, the version to publish
has already been published and the run would be another no-op.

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

This replaced one thing:

- **Reading a gate run** — the previous version asked the API whether some *other* run on this SHA had passed, which
  is a question with no answer when nobody ran anything. The release now verifies itself, so the guarantee does not
  depend on someone else's trigger staying on.

The push gate on `main` came back the day the repository went public: Actions minutes are free there, and the signal
turns out not to be redundant. A pull request is tested against the base it branched from; a squash-merge produces a
commit **no check has ever seen**. With the push gate on, that commit is verified before a release asks about it —
and if the release's own `pnpm check` disagrees with it, that disagreement is the finding.

If a publish refuses, it refuses on the gate's own output: there is no third party to ask whether this commit was
checked, and no window in which "probably fine" counts as fine.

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
