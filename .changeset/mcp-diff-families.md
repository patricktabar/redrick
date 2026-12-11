---
'@patricktabar/redrick-mcp': minor
---

`diff_families({ from_version })`: what changed between a released version and the running one — families whose
status flipped, families added or removed, and parts added or removed. The snapshots ship with the package
(`inventory/<version>.json`, generated from the registry as code, not parsed from source) and the release
workflow writes one per release, so the next release can always be diffed against the last.
