---
'@patricktabar/redrick-mcp': minor
---

`migrate_classes({ code, consumer })`: the mechanical half of a migration. Reads `className` strings, returns
the imports to add (exact specifier per family, from the same element table `migrate_html` uses), the
class→token substitutions from the consumer mapping, and the classes it could not map — listed separately,
never dropped. The caller applies the diff.
