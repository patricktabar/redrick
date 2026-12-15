---
'@patricktabar/redrick-tokens': patch
'@patricktabar/redrick-react': patch
---

`fg.subtle` moves from step 9 to step 10. Measured across all fourteen presets in the light scheme, step 9 reads
4.14–4.21:1 on the canvas and 3.88–3.92:1 on a sunken surface — under the 4.5:1 floor for text, and under it by
the same two hundredths in every theme, which is what made it an alias defect rather than a theme one. Step 10
measures 5.22–5.28 and 4.86–4.92, still dimmer than `muted` (6.42) and far dimmer than `default` (17:1), so the
hierarchy survives the correction.

A test now computes that floor for every preset and both schemes, so the next alias that slips below it fails
where it is introduced.
