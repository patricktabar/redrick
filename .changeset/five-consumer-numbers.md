---
'@patricktabar/redrick-react': patch
---

Five of the eight numbers from the consumer report, with the two that did not hold named in the PR.

`Select`'s trigger floor was 180px on every trigger, so a compact picker in a toolbar could not be narrower than a
form field: it is 96px now, overridable with `--rdk-select-min`. `TextArea`'s minimum drops from 80px to 64px, which
is what its neighbours already were. `MessageScroller` takes `labels.jump`, because "Jump to latest" was a visible
string in English. `.rdk-dialog__close` had no base style at all — only the corner X was positioned — so a Close in a
footer rendered as a bare browser button. The multiple `ComboBox` takes `labels.empty` and folds accents when
filtering, so typing "citta" finds "Città". `PromptInput` takes `value` and `onValueChange`.

Not changed, because the report did not hold: the row header exists as `td[role="rowheader"]` (8 measured in the
rendered table, 0 `th[scope="row"]` — the ARIA role governs the cell), and `isBusy` does not disable the field.
