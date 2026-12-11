---
'@patricktabar/redrick-themes': minor
---

`emitThemePair({ id, light, dark })`: one stylesheet for a theme family, with the scheme contract the runtime
will use — `[data-rdk-theme="<id>"]` for light, `[data-rdk-theme="<id>"][data-rdk-scheme="dark"]` for dark,
and `color-scheme` declared in each block. Two files with the same selector cannot be told apart, which is why
every consumer was hand-wrapping the switch. The per-scheme `css` from `generateTheme` is unchanged, so the
two-file output stays available. `GeneratedTheme` also exposes the `primitives` it resolved, which is what
lets the pair emitter rebuild the same declarations.
