---
'@patricktabar/redrick-react': minor
---

Three things franco's consumer report asked for, and one it would have asked for next.

**`PromptInput.allowsEmptySubmit`** — a composer that carries attachments has a valid send with no text: an image and
nothing to say about it. The guard was `if (!text || isBusy || disabled) return`, which made that path impossible and
sent every consumer back to a hand-built composer. The prop names the exception; `onSubmit` keeps its signature.

**`FileInput`** — a file field that is a field. `FileTrigger` opens the picker and owns no `name`, so it cannot be the
file input of a form that posts a file. `FileInput` is a native `<input type="file">` — clipped to a pixel but still
focusable and still submitted — wrapped in a label whose drawn area is also the drop target. A dropped file is
assigned to `input.files`, so the rest of the form cannot tell a drop from a pick. Part of the `FileTrigger` family,
documented on its page.

**`--rdk-textarea-min-height` now works on both paths.** The base rule read it; the `[data-auto-resize]` rule
hardcoded two control heights instead, so a product that set the variable got its number when auto-resize was off and
64px when it was on. One line, and the lever means what it says.

**`--rdk-select-min` and `--rdk-space-control-height` are documented on the Select page** — they were already the
sanctioned levers, in a CSS comment. A lever nobody can find is not a lever.
