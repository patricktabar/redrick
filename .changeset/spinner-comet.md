---
'@patricktabar/redrick-react': minor
---

`Spinner`: `comet` replaces `orbit`, the pulse dot is round and centred, and `variant` loses a value.

**Breaking:** `variant="orbit"` is gone. A ring with a satellite on it read as a gear at 20px rather than
as loading, so `comet` takes its meaning (waiting on something external): one short arc, a head at full
ink and a tail that fades to nothing. `orbit` was the only value removed; `arc`, `dots` and `pulse` are
unchanged. Under 0.x a breaking change lands as a minor, and the changesets fixed group moves the other
packages with it.

- `comet` is a conic gradient masked into a ring — the same machinery as `arc`, so the tail fades *along*
  the arc instead of stepping — with the head dot on the ring's centreline, drawn outside the mask so it
  caps the arc. `tone='duo'` puts the second tone in the tail and keeps the head at full ink.
- `pulse` now renders its dot as a real `.rdk-spinner__core` element instead of `::before`. The old
  percentage height resolved against a second grid row created by the rings, so a 28px pulse drew a
  15.39 × 7.69px ellipse sitting above the centre; the core is square by `aspect-ratio` and placed by
  `place-items: center`. Measured after the fix: 15.39 × 15.39px, centre off the spinner's centre by
  0.00px.
- The reduced-motion block in `spinner.css` had been pasted over itself: it repainted the arc, the dots
  and the orbit ring with the second tone and nested the pulse rules inside a selector list. It now stops
  the animations and hides only the pulse rings.

`tools/size-budget.json`: `redrick-react` js 107.5k → 109.0k, css 83.0k → 84.0k. Main was already 0.4k
over the js budget and 0.1k over the css one before this change; the comet and the pulse core add 0.2k
and 0.4k on top.
