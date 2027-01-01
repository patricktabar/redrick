---
'@patricktabar/redrick-react': minor
---

Adds the `Block` family: a sortable block wrapper with a left gutter (`+` add below and a grip), a
`Sortable` primitive with pointer drag, an explicit drop line and keyboard reorder (Move up/Move down
menu items plus Ctrl/Cmd + Arrow), list semantics and a live announcement. The grip opens a `Menu`
whose Turn into is a `Menu.Submenu`; changing type preserves the block's id, DOM node and content.
Composes with `Editable` for text; gutter reveals on hover, `:focus-within`, open menu and
`pointer: coarse`. Parts: `Root`, `Gutter`, `Add`, `Handle`, `Content`, `DropIndicator`, `List`,
`Live`.
