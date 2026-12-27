---
'@patricktabar/redrick-react': patch
---

AppShell: the title lines up with the sidebar trigger in the narrow header.

The narrow layout's trigger floats at the header's 12px inset and is one control tall, so the header has to be
exactly that tall or the trigger stops lining up. The title (an `h1` the consumer writes) was driving the row
with its own line box — 48px at the inherited 1.5 — and its glyphs sat 14px below the trigger's centre. The
header now pins `min-block-size` to the control height plus its padding, and a heading inside it drops its
margin and sets `line-height: 1`. Measured: header 57px (56 + the border), heading box 32px, cap centre 27.5px
against the trigger centre 28px — 0.5px apart, was 14px.
