---
'@patricktabar/redrick-react': patch
---

Storybook docs pages no longer print their YAML front matter.

Every prose file in `content/docs` starts with `--- title: … ---`, which the site parses and Storybook's
`<Markdown>` does not: the docs page for Link opened on a literal `--- title: Link ---` paragraph. `DocPage`
strips the front matter before it splits the prose on the canvas markers — 150 files checked, all strip clean.
