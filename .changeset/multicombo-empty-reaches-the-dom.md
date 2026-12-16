---
'@patricktabar/redrick-react': patch
---

`labels.empty` on the multiple ComboBox now reaches the DOM. The property was declared on the internal context and
read by the empty state, but the root never accepted it as a prop nor put it in that context, so the option
type-checked and did nothing: every product still saw "No results".

Found by a consumer on the first day of 0.16.0, which is what a release is for. The regression test asserts the word
the product passes rather than the default that happens to be there — the assertion that was missing, and the reason
the defect shipped with a green suite.
