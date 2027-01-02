---
title: Page
---

# Page

The shell every screen sits in.

<Canvas name="Playground" family="page" />
<!-- controls: Playground -->

## What it decides, and what it does not

It decides the **measure** (1200px by default, `wide` 1600px, `full` none), the **outer padding**, and one
**gap** between header and content. It decides nothing about what goes inside.

| Part | Job |
| --- | --- |
| `Page.Header` | breadcrumbs, title, description, metadata, actions, tabs |
| `Page.Content` | `stack` for prose and forms, `grid` for cards and boards |

## The title is the screen's name

`Page.Header` renders an `h1` in the **headline** family — the serif role — at `headline-md`. It is the one
heading in the system allowed to be that loud: everything under it is a section, and a section is `title-*`
in sans.

## The eyebrow names the page, the trail names the path

`eyebrow` renders a label above the title — the section, the record type, the workspace. It is deliberately not a
breadcrumb: a page can carry both, and they answer different questions ("where am I in the app" versus "what is this").
It is uppercase, tracked `0.08em`, and it takes `--rdk-color-fg-label`, the family's **support colour**: a quieter second
voice computed from the palette's own accent, never a semantic tone. A family whose accent is a neutral (graphite) takes a
step of its own ramp instead.

The eyebrow never becomes the `h1` and never repeats it: if the label and the title say the same word, the label is
decoration.

## Rules

- **One `h1` per page.** The header owns it; a section heading that needs to look like a title is a `Heading`
  with `role='title-md'`, not a second `h1`.
- **One primary action.** Two solid buttons in a header is a fork, and the reader came here with a job.
- **`tabs` touch the divider** by design: the negative margin is what keeps the rule from floating.
- **`layout='grid'` is auto-fill from 280px.** A board with fixed columns sets its own grid inside `Content`.

## Under 34rem the actions go under the title

The header measures itself against **the page**, not the viewport: `Page` is the container, so a shell that narrows the
content — a rail, a split view, a phone — narrows the header with it. Below 34rem the title row becomes a column: the title
keeps its line, and the buttons sit under it and wrap.

That threshold is a measurement, not a taste. At 390px a three-line title and two buttons on one line means the buttons take
the title's line and the title runs underneath them, which reads as a broken page. Above 34rem the row is what it always was.

Nothing here is a prop: a consumer cannot fix this without naming `.rdk-*` classes, so the family owns it. If you need a
different threshold, override the container (`container-type` on an ancestor) rather than the rule.

