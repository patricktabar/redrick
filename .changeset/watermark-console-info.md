---
'@patricktabar/redrick-react': patch
---

The console watermark prints with `console.info`, not `console.log`.

`printBanner` wrote through `target.log`; the watermark is a notice, so it now goes to `info` (and `BannerOptions.target` is `Pick<Console, 'info'>`). A console filter that hides verbose logs still shows it.
