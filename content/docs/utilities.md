---
title: Utilities
sidebar_position: 5
---

# Utilities

Not everything in a design system is a control. Nine families carry the surfaces, the light and the small
pieces a screen is made of, and they live in the same package as the buttons — which is the point: a product
does not adopt a look by adding a dependency, it adopts it by using the surface that is already there.

| Family | What it is |
| --- | --- |
| **Surfaces** | The three elevations. A surface is not a shadow: it is a background, a border and a radius that agree with each other, so two adjacent panels never disagree about depth. |
| **Gradients** | The two brand ramps, usable as a background or as a `mask`. The accent ramp is the mark's own gradient — the one thing that must never be re-invented by hand. |
| **Effects** | The optical layer: noise, bloom, glass. Deliberately few, because an effect that appears twice is a style and one that appears everywhere is a habit. |
| **Icons** | 47 glyphs, drawn on one grid. Each one earned its place — a set grows by argument, not by request. |
| **Colour scheme** | The switch and the hook that make light and dark a runtime decision while keeping the tokens the only source of colour. |
| **CodeBlock** | Code, addressed as a surface: a line, a highlight, a diff, a filename. Read code, not a wall of monospace. |
| **Form controls** | The primitives behind the field families — label, description, error — so a new field is a composition and not a fourth opinion about spacing. |
| **Console watermark** | The banner Redrick prints in the browser console: the version, the theme, and where the docs are. It is how a bug report says which version it is about. |
| **Theme Studio** | The editor: fourteen presets, twelve OKLCH steps, and the contrast of every pair computed before you choose it. It reads the same token files the packages ship. |

## Why they are documented here and not one by one

Each of these has a workshop story — the playground is the reference for its API. What this page exists for is the
inventory: a reader who is about to build a surface from scratch, or paste a gradient as a literal, should find
that the system already said something about it.

The families that carry a component contract — a controlled value, a keyboard model, a set of labels — are
documented one by one under [Components](/docs/components). The rest are here, with their stories.
