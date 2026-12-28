---
slug: /
title: Introduction
sidebar_position: 1
---

Redrick is a React design system written for two readers: the person building the interface, and the agent
building it with them. This page is the map — what the packages are made of, and which decisions shaped them, so
that a choice which looks arbitrary from the outside has its reason written down somewhere.

## What a package is made of

Five ingredients, and each one is somebody's job.

**Behaviour comes from React Aria.** Focus management, keyboard interaction, the ARIA composition of every
composite widget — that is `react-aria-components`, and we do not re-implement it. It is the reason a `Select`
that opens on ArrowDown, returns focus on close and announces its options is a Tuesday rather than a project.
When something here behaves well with a keyboard on the first try, that is where it came from.

**Styles are plain CSS with variables.** Every family ships a stylesheet that reads `--rdk-*` custom properties
and keys off `data-*` attributes (`data-size`, `data-hovered`, `data-invalid`). No CSS-in-JS, no utility class at
every call site: a consumer overrides a token, not a selector, and what they write in their own file stays
theirs. The contract is the variable, not the class name.

**Tokens are DTCG JSON, compiled by Style Dictionary.** Colour, space, radius, type, motion and elevation are
source files, not values typed into components. Twelve steps per palette in OKLCH — which is why `accent-9` is a
fill and `accent-11` is the ink that sits on it, instead of one accent trying to do both jobs badly. Fourteen
presets ship, and each one was checked for contrast pair by pair.

**Type is a curated stack, not a font.** Serif for display, sans for body and controls, mono for identifiers and
code, with the fallbacks named explicitly so a page still looks decided on a machine that has never seen the font.

**The catalogue is data.** A registry of 105 families — parts, axes, variables, status — is the same structure
this site renders, Storybook is grouped by, and the MCP server answers from. Documentation that lives in three
places is documentation that is wrong in two of them.

## Three decisions worth explaining

**Chrome words are props; English is only a default.** A component that writes "No results" and offers no way to
change it is an English string on an Italian page, in an interface nobody can fully translate. Every family that
speaks takes `labels`, and the default is English because something has to be. `Tag.removeLabel` is a function
for the same reason: one string gave five tags the same accessible name.

**The control scale is five steps and does not grow for one consumer.** 24 / 28 / 32 / 40 / 48. A product that
needs 36 does not need a sixth step; it needs a density. `data-rdk-density="spacious"` moves every control in a
subtree to 36 together with the gaps around it, which is the only arrangement in which a 36px row actually aligns.

**Density is a subtree attribute, not a component prop.** One variable, and everything derived from it follows:
control heights, padding, gaps, icon sizes. A dense table and a comfortable form can sit on the same page and
neither has to know the other exists.

## How it is read

The prose you are reading lives in `content/docs` — one folder. Three things render it: this site, Storybook
(which re-inflates the `<!-- canvas -->` markers into live examples), and the MCP server, which ships it inside
the package so an agent can read the same sentences from an install with no repository in sight. There is no
second copy to fall out of date, and a guard in the build fails when someone tries to create one.

## Install

```bash
npm i @patricktabar/redrick-react @patricktabar/redrick-tokens @patricktabar/redrick-fonts
npx -y @patricktabar/redrick-agents init
```

The second command writes `AGENTS.md` and `DESIGN.md` into your repository — the two files an agent reads before
it writes its first component, and the reason it can ask the catalogue instead of guessing.

**Getting started** is the walk-through: the stylesheets in order, the theme attribute on `<html>`, and
`<RedrickDevTools>` mounted at the root in development — it prints the console watermark and opens the inspection
window (`Ctrl+Shift+D`). There is no extra package: `@patricktabar/redrick-react/devtools` is a subpath, and in a
production build it renders nothing but your app.

## Where to go next

- **[Getting started](/docs/guides/getting-started/)** — install, stylesheets, the devtools window, a first component.
- **[Integration](/docs/guides/integration/)** — the stylesheet order in full, RSC, Next.js, Vite, Remix.
- **[Devtools](/docs/guides/devtools/)** — the inspection window, the watermark, the DOM helpers.
- **[Components](/docs/components)** — a family at a time: parts, usage, and the rules it keeps.
- **[MCP](/docs/mcp)** — the ten tools, how to install them, and what they answer.
- **[Studio](/studio)** — the theme generator, live, with contrast measured before you commit.
