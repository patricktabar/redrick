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

## Rules

- **One `h1` per page.** The header owns it; a section heading that needs to look like a title is a `Heading`
  with `role='title-md'`, not a second `h1`.
- **One primary action.** Two solid buttons in a header is a fork, and the reader came here with a job.
- **`tabs` touch the divider** by design: the negative margin is what keeps the rule from floating.
- **`layout='grid'` is auto-fill from 280px.** A board with fixed columns sets its own grid inside `Content`.
