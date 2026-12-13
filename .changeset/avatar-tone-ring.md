---
'@patricktabar/redrick-react': minor
---

`Avatar` gains `tone` and `variant`, and draws itself as ring → gap → fill.

The fallback used to be `tone-neutral-subtle` on the page canvas: two greys a few points apart, so an
avatar without a photograph read as an empty circle with a smudge in it, and no family accent could reach
it. Now:

- `tone` — `accent | info | success | warning | danger | neutral` (default `neutral`).
- `variant` — `subtle` (default) fills with the tone's wash and inks `*-text`; `solid` fills with the tone
  and prints `on-solid`.
- The circle is three layers: a **ring** (`box-shadow`, so nothing can clip it), a **2px gap** in the
  surface behind the avatar (`--rdk-avatar-gap-color`, default `bg-surface`, override it on another
  surface), and the **fill** — the photograph or the initials.
- The ring width scales with the size (1px at xs/sm, 1.5px at md/lg, 2px at xl): a 1.5px ring on a 20px
  circle is a smudge, and a 1px ring on 56px disappears.
- `Avatar.Group` keeps its overlap, now with the gap colour between the circles instead of a border.
