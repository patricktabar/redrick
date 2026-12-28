---
'@patricktabar/redrick-react': patch
'@patricktabar/redrick-mcp': patch
---

The brand assets live in one folder, and every surface uses them.

- `brand/`: lockup (colour, dark, mono, white), wordmark (same four), mark (engraving, ink, white, and the tentacle **curl** for small sizes), the sheet, and a README with colours, rules and where each file is used.
- The mark's small cut is the curl (`octopus-curl*.png`), not the head: the spiral and its suckers read at 24px and below; the head read as a grey lump.
- Storybook manager and home, the docs navbar (lockup), the home headline (wordmark), the favicon (curl) and social image (sheet), the theme studio topbar (wordmark), and the devtools launcher (curl) all point at `brand/`; the duplicate `octopus.png` copies under `apps/*/static/img` are gone.
- The Brand page (`content/docs/foundations/brand.md`) documents the files and the rules, served by the site, Storybook and the docs corpus.
