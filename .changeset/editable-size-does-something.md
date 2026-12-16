---
'@patricktabar/redrick-react': patch
---

`size` on `Editable` now has an effect. The prop was accepted, put on the root as `data-size`, and read by no
stylesheet rule: `sm` and `lg` rendered exactly like `md`.

What it scales is the chrome of editing — the save and cancel controls — and not the text, because the preview and
the field inherit the caller's type on purpose: a title has to stay a title while it is being edited, and a size
that changed the font would make the words jump the moment the editor opened.

Found by an audit of every family that takes `ControlSize`: Editable was the only one of nineteen with no
`data-size` rule at all. The regression test measures the three sizes in the workshop and asserts the control
heights increase while the preview's type stays constant.
