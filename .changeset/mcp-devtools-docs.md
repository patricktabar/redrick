---
'@patricktabar/redrick-mcp': patch
---

`get_docs("devtools")` resolves to the DevTools guide.

`RedrickDevTools` is a subpath entrypoint documented as a guide, not a registry family, so `get_docs` answered `unknown family "devtools"`. When the id is not a family, `get_docs` now falls back to the guide of the same name and returns it with `kind: "guide"`.
