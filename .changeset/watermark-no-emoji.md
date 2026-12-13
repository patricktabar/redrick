---
'@patricktabar/redrick-react': patch
---

The console watermark prints no emoji.

The rendered banner settled on three things — the wordmark, the version, the repository URL — and the
octopus only survived as a conditional: on a machine with an emoji font it was prepended to the link, so the
same module printed two different lines on two operating systems, and the one with the glyph was the one the
design had rejected. `emojiSupported()` stays exported with its per-family probe and its canvas check, as the
guard for the next time an icon is wanted; the watermark no longer consults it.
