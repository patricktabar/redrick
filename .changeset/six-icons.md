---
'@patricktabar/redrick-react': minor
---

Six glyphs join the base set — forty-one to forty-seven — each one asked for by a consumer whose product needed a
meaning the set did not carry:

| Name | Lucide | Meaning it was missing |
| --- | --- | --- |
| `IconDragHandle` | `GripVertical` | the grab handle a reorderable row affords |
| `IconLock` | `Lock` | immutable — the state a signed record enters |
| `IconSignOut` | `LogOut` | leaving, as opposed to identity |
| `IconPackage` | `Package` | a work order, which is neither a folder nor a file |
| `IconMoreVertical` | `EllipsisVertical` | an overflow that opens downwards, not sideways |
| `IconDanger` | `OctagonAlert` | a consequence that already happened, not an error to read |

`IconError` stays a circle: an error is a thing to read, an octagon is a thing that stopped.

Decision 0012 records why each one earned its place, and a new test reads the source to pin which glyphs default to
the dense size — the list is a design opinion, so it is listed rather than implied by whoever added the last glyph.
