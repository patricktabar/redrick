---
'@patricktabar/redrick-react': minor
---

CanvasNode grows up for vertical flows: a `position` axis (`horizontal`, `vertical`, `all`) with a
documented port contract (`left`/`right`/`top`/`bottom` ids), the consumer anatomy as parts (`Root`,
`Kicker`, `Title`, `Meta`, `Status`, `Footer`), and the tone axis (`default`, `selected`, `done`, `money`,
`pending`). Breaking: the card is now a compound component — `CanvasNode.Root` — and the `input`/`output`
handle slots are replaced by `renderPort`, so the engine's `Handle` receives its id from the card instead of
being hand-wired. The family moves to `tested`.
