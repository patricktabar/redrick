---
'@patricktabar/redrick-react': patch
---

TextArea's scrollbar track is now transparent (`--rdk-scrollbar-track: rgb(0 0 0 / 0)`), so the scrollbar no longer paints an opaque rectangle over the field's rounded border. `scrollbar-color` covers Firefox/Chromium; WebKit gets the same track, corner and pill thumb through `::-webkit-scrollbar-*`.
