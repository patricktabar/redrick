# 0013 — The site deploys itself, after the release, and only once it can be verified

Date: 2026-12-22
Status: accepted

## Context

Publishing the nine packages and publishing the docs were two acts on two clocks. `release.yml` published, wrote the tag and the
GitHub Release; then a person ran three commands on their own machine and remembered to look at the site afterwards.

That worked exactly as often as someone remembered. 0.25.1 was published, `main` was green, npm had all nine packages — and the
live site still said 0.25.1 was the newest while documenting the version before it. Nobody looking at the registry could tell.
The deploy was also the only place `[deploy] pushed to gh-pages` was ever verified, and that sentence is about a git remote:
GitHub Pages builds from that branch on its own clock, so for a short window after a successful push the site is still the old
one, and "it deployed" and "it is live" are different claims.

An earlier decision kept deploys out of Actions entirely, on the ground that the site build needs Storybook, Playwright and the
card captures — a runner doing all that is slower and duplicative when one machine has the toolchain already.

## Decision

`deploy-site.yml` runs when the release workflow completes successfully, on the tip of `main`.

That last word is the amendment, dated the first real release that used this: it began by building the commit the release
*ran* on, which is not the commit that documents the new version — the release writes a `docs: snapshot <version>` commit
afterwards, so 0.27.0's deploy built a tree whose `versions.json` still led with 0.26.0 and the preflight refused it, correctly.
The tip is right because it contains the snapshot, and the preflight is what keeps "the tip" from meaning "anything": the site
must document a version that all nine packages on the registry agree with.

It builds the same way a person does — Storybook, then the card art, then the site — and then runs `tools/site-preflight.mjs`,
which must pass before `gh-pages` moves:

- all nine packages are on the registry at this version;
- `versions.json` leads with it;
- Storybook is built and its index lists the families;
- every documented family has a card art file that reads as a PNG;
- the built page carries the version.

Then `tools/deploy-site.mjs` pushes, unchanged from the local path, and `tools/verify-pages.mjs` waits for two authorities to
agree: the Pages build for *our* commit reports `built`, and the served HTML contains the version. A run that pushes and does
not go live fails.

The trigger is `workflow_run`, not `release: published`. The GitHub Release is created with `GITHUB_TOKEN`, and GitHub does not
start workflows from events caused by that token — a `release` trigger would never fire, and would do so silently.

## Consequences

- **A broken build is no longer a live build.** The preflight is ordered so nothing is pushed until the artefact is sound; the
  first time it ran it refused a deploy over six card images that needed checking, which is the behaviour wanted.
- **Publish failures and site failures are different reds.** The deploy can be re-run alone from the Actions tab without
  republishing anything, because it never touches npm.
- **Deploy takes the runner's time.** Storybook, a Chromium install and 121 captures are roughly ten minutes on `ubuntu-latest`.
  That is the price of the check; it is paid on release, not on every commit.
- **The local path stays.** `pnpm site:cards && pnpm site:build && pnpm site:publish` still works from a laptop, and is what to
  use when the site needs to go out without a release — the same scripts, so the two cannot drift.
- **The registry check is a wait, not a proof of intent.** It fails a deploy if a package is missing, which catches a publish
  that half-succeeded; it cannot catch a wrong version being published, which is `release.yml`'s gate to answer.
