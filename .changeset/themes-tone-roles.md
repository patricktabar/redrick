---
'@patricktabar/redrick-themes': patch
---

Themes: a generated theme emits every tone role the token build ships.

`tone.*.border-quiet` and `tone.*.on-subtle` were in the token build and in the shipped presets, but not
in `ROLE_STEP` — so `generateTheme` left those two declarations out. Inside a generated theme a chip took
its fill from the theme and its border and ink from `:root`: a green tag with a red outline after switching
preset in the Studio.

Both roles now come from the same ramp steps the tokens use (`border-quiet` = step 7, `on-subtle` =
step 10), and a test walks every `--rdk-tone-*` the token build ships and fails if the generator omits one.
