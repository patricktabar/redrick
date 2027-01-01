---
'@patricktabar/redrick-react': minor
---

Multiple `Select` becomes a parts model: `Select.Tags` (the removable selected tags) and `Select.Field` (one bordered/focus-ring surface for chips + borderless trigger) are independent parts, so the consumer can place tags inside the field, above/below it, or omit them to show the selection only in the dropdown. `Select.Trigger` no longer renders tags itself. The multiple popover now closes on Escape (focus returns to the trigger), on an outside pointer down, when focus moves into a dialog/overlay, and opening another multiple Select closes the previous one. Tag remove buttons follow the tag height ladder (`--rdk-close-size` 18/16/22px for default/sm/lg) instead of the 20px CloseButton spilling past a 20px sm tag.
