# 0011 — Five surface roles, spaced and tinted

- **Status:** accepted
- **Date:** 2026-12-05
- **Refines:** 0009 — four background roles, resolved per scheme

## Context

0009 gave the system four background roles, but two of them landed on the same ramp step: in light,
`raised` and `surface` were both `neutral.1`; in dark, `sunken` and `canvas` were both `neutral.1`. A
card inside a card therefore needed a border to read as a third level, and the ADR's own sentence —
"dark has no step below the canvas" — described a ramp that was too coarse to spend on surfaces.

The same pass showed a second problem: the neutral ramp was a grey with a violet cast regardless of the
family's accent, so a red theme had cool grey cards and a tighter, greyer page than its accent.

## Decision

**Five roles, on four finely spaced ramp steps, tinted by the accent.**

| role      | light | dark | what it is                                     | families that use it                                              |
| --------- | ----- | ---- | ---------------------------------------------- | ----------------------------------------------------------------- |
| `raised`  | 1     | 4    | overlays, and a card inside a card             | dialog, sheet, popover, menu, toast, tabs, close-button           |
| `surface` | 2     | 3    | cards, tables, toolbars                        | 32 families                                                      |
| `canvas`  | 3     | 2    | the page                                       | the page, and anything that paints a full backdrop                |
| `sunken`  | 4     | 1    | wells: table headers, code blocks, inset panels | table, code-block                                                 |
| `field`   | 3     | 4    | the fill of a single-line control              | text-field, select, combo-box, number, date, search, tags, token   |

- The first four steps of the ramp are spaced 0.023–0.027 in lightness (they were 0.036), which is what
  makes four levels usable without falling back to a border.
- `SURFACE_LADDER` in `@patricktabar/redrick-themes` is the single source of the mapping: the generator
  and the token build both read it, so a theme produced in the studio and a shipped preset agree.
- The neutral ramp leans toward the accent hue by 35% and the first four steps carry extra chroma, so
  surfaces read as paper tinted by the family rather than as neutral grey. Borders lean with them: a pink
  card next to a violet border is two greys pretending to be one.
- `inset` stays as the *component-local* name for a control's own well (slider track, segmented control),
  and is an alias of `field`. `subtle` stays an alias of `surface` for tinted decorative panels.

## Rules for consumers

1. Choose the role by **what the container is**, never by how far it should look from the page.
2. Three nested levels is the ceiling: page → card → raised. A fourth level is a layout problem, not a
   token problem.
3. Never compensate with a shadow: on a dark scheme a shadow carries nothing, and at 200% zoom it carries
   nothing anywhere.
4. A hover or active state steps one further (`hover`, `active`); it never changes role.

## Rejected alternatives

- **Six or eight Material-style container roles.** Four levels of real hierarchy exist in the product;
  more names would be unused in every preset and guessed at in every review.
- **Keeping the coarse ramp and telling people to use shadows.** Shadows cannot be read in dark schemes or
  at high zoom, and they are the reason the earlier light theme looked flat.
- **Tinting only the page.** A tinted page under grey cards reads as a mistake; the tint has to hold
  across the ladder, including borders.

## Consequences

- Every preset regenerates: the first four steps move, so every surface value in every family changes.
  Before 1.0 that is a visual change with a changeset, not a migration.
- `:root` carries `redrick-light` itself, copied from the emitted variant at build time: importing
  `tokens.css` alone gives the system's default, and `data-rdk-theme` is for choosing another one.
  `DESIGN.md` reads both schemes from the emitted variants, so the document and the fallback agree.
- Meters and progress bars fill with **neutral ink** by default. With a red accent, an accent-filled
  gauge reads as a warning about itself; brand colour stays available as `tone='accent'`.
- The studio's contrast audit covers text and boundaries, not surface separation. Judging a ladder is
  what the guide's live example is for.
