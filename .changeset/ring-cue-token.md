---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': patch
---

The `current` cue ring is a token now, and the clearance it needs is stated instead of implied.

`--rdk-elevation-ring-cue` (3px, 14% accent-9) and `--rdk-elevation-ring-cue-soft` (7%, for an already-bordered field),
plus `--rdk-elevation-ring-cue-width` so a surface that borrows the recipe can read the number it has to clear. `Stepper`
and `Editable` use them; `Avatar`'s double ring stays as it was and its file now says why — it is a mask between stacked
faces, not a state.

No pixels changed: the shadows keep the 3px they always had. What changed is that the width appears once, the docs say
8px of air rather than 2 (a 3px ring needs 3px, not 2), and a test fails if a shadow stops referencing the width token.
