---
'@patricktabar/redrick-react-charts': minor
---

Charts follow document direction: under `<html dir="rtl">` the time axis runs right-to-left and the
value axis moves to the right edge, with the plot margins mirrored to match. Direction is read from
the document and re-read if `dir` changes.
