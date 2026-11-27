---
'@patricktabar/redrick-react': patch
---

`TagGroup.Tag`, `ListBox.Item` and `GridList.Item` now default `textValue` to their string children.
Redrick wraps labels in a span, so React Aria saw non-plain children and warned that type-to-select
was unsupported on every plain-text item. Consumers no longer need to repeat the label in `textValue`;
pass it explicitly only for rich children.
