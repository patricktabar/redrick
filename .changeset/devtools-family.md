---
'@patricktabar/redrick-react': minor
'@patricktabar/redrick-mcp': minor
---

Catalogue `devtools` as a family and export its stylesheet.

`RedrickDevTools` is now a registry family like every component family: `list_families`, `get_family` and
`get_docs` resolve it, the docs page `content/docs/components/devtools.md` ships with the MCP server, and
`@patricktabar/redrick-react/devtools/styles.css` is an exported entry point so the catalogue's import
specifier resolves. The MCP tests guard that every exported family (`tabs-nav` and `devtools` included)
is catalogued.
