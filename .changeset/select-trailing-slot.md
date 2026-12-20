---
'@patricktabar/redrick-react': minor
---

`Select.ItemDetail`, and one trailing edge for an option.

The multi-select tick moves from `::after` to a real element in a slot the family owns, so a consumer's detail and the tick
can be ordered: detail first, tick after it. `Select.ItemDetail` is the detail — muted, `label-sm`, tabular numerals so a
column of counts lines up.

The tick is rendered in every variant and hidden until selected, so a filter that grows from single-select to multiple keeps
the same markup instead of moving its children around.
