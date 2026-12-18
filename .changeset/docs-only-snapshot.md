---
'@patricktabar/redrick-tokens': patch
'@patricktabar/redrick-themes': patch
'@patricktabar/redrick-fonts': patch
'@patricktabar/redrick-formats': patch
'@patricktabar/redrick-data-table': patch
'@patricktabar/redrick-react': patch
'@patricktabar/redrick-react-charts': patch
'@patricktabar/redrick-agents': patch
'@patricktabar/redrick-mcp': patch
---

Docs only. The site serves `/docs` from the last release's snapshot, so the Charts section page — and the gallery that
now lists the seven chart families at all — does not exist at the path readers land on until a release carries it. This
patch publishes no runtime change: the tarballs differ from 0.20.0 in the version string and the changelog, and the
site's `next` snapshot becomes the default.
