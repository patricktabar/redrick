# 0012 · The base icon set is forty-one glyphs

**Status** — proposed, awaiting review.
**Context** — 17 icons ship today, all of them wrapped lucide: no catalogue, no stroke rule, no reason why one
glyph is in and another is not. Products reach into `lucide-react` directly and the two sets drift.

## The rule

An icon is in the base set when a component in this repository asks for it, by meaning, and that meaning is not
already covered by another glyph. That is the whole criterion. It is why `Star` is in and `Bell` is not: rating
draws a star, and nothing here shows notifications.

## The forty

**Navigation and chrome (9)** — `ChevronDown` · `ChevronLeft` · `ChevronRight` · `ChevronsUpDown` · `ArrowLeft` ·
`ArrowRight` · `ArrowUpRight` · `Menu` · `PanelLeft`

Chevrons belong to a row (select, combo box, submenu, breadcrumb); arrows belong to a page (pagination, back).
`ChevronsUpDown` is the one control whose opening direction is unknown until it opens. `PanelLeft` is the sidebar
toggle we are about to build.

**Actions (12)** — `X` · `MoreHorizontal` · `Plus` · `Minus` · `SquarePen` · `Trash2` · `Copy` · `Download` ·
`Upload` · `Filter` · `Search` · `RefreshCw` (`IconRefresh`)

**Status (9)** — `Check` · `CircleCheck` · `TriangleAlert` · `CircleAlert` · `Info` · `LoaderCircle` · `Clock` ·
`Eye` · `EyeOff`

Two ticks on purpose: `Check` is an answer (a selected item, a completed step), `CircleCheck` is a verdict (the
toast that says it worked). Two alerts on purpose: a triangle warns, a circle has already failed.

**Objects (7)** — `File` · `Folder` · `Paperclip` · `Link` · `Calendar` · `User` · `Image`

**Data and layout (3)** — `List` · `LayoutGrid` · `ArrowUpDown`

**One that did not fit a group** — `Star`.

**The forty-first, added later:** `RefreshCw` → `IconRefresh`. Retry is the first action a chat asks for, and the
`Guides/Chat` example had to use a text button because the set did not carry a refresh glyph. A set is a rule, not
a vow: this is the one entry the rule itself produced after the fact.

## What was considered and left out

| Glyph | Why not |
| --- | --- |
| `ChevronUp` | The down chevron rotated covers every case; a second glyph would need its own optical correction. |
| `Users` | The plural is rare in chrome; `User` plus a count is the pattern we use. |
| `Bell`, `Settings`, `Share2`, `GripVertical`, `Maximize2` | Second wave, when notifications, settings nav, reordering or fullscreen become families. Drawing them first means drawing glyphs nothing uses. |
| `Chrome`, `Figma`, product marks | Never: those are brand, and brand does not belong in an icon set. |

## Stroke and grid

Twenty-four grid, two keyline, one of safe area, **1.6 stroke**, round caps and round joins. 1.6 is the weight
that holds 16, 20 and 24 without thickening; the round caps are the same language as the radii.

Duotone is an axis (`tone='mono' | 'duo'`), not a style: `mono` is the default, `duo` is only honest from 20px up,
and the second tone fills **structural regions** — a band, a panel — never an inner silhouette. Under 20px the
anti-aliasing eats any second tone and the glyph just looks dirty.

## The cost of starting from lucide

The fifteen that already ship are lucide's drawing, not ours. Redrawing all forty on our grid means the fifteen
old ones and the twenty-five new ones exist side by side at different weights until the redraw lands — and that
mixed state is visible. Two ways to spend the work:

1. **Redraw all forty**, ship once, no mixed state. More work up front.
2. **Draw the twenty-five missing ones** on our grid and accept the seam until a second pass.

Recommendation: (1). A set that is half re-drawn is a set that teaches the wrong thing, and the icons are small
enough that the redraw is days, not weeks.

## What has to exist besides the drawings

- A pipeline `.svg` → React component: `viewBox` normalised, `stroke="currentColor"`, no ids, no fill.
- A size matrix at 16/20/24 with a visual baseline per glyph, in both schemes.
- Duotone only where the glyph has a region designed for it.

## Amendment — six more, on a consumer's evidence

The rule held, and the set grew by six because a consumer's product asked for them, one use at a time, with the
reason written down:

| Glyph | Lucide | Why the set could not cover it |
| --- | --- | --- |
| `IconDragHandle` | `GripVertical` | Reordering is deliberately the app's; the handle that affords it is the one thing the app cannot draw from the set. |
| `IconLock` | `Lock` | `IconEye`/`IconEyeOff` answer visibility; nothing answers immutable — the state a signed record enters. |
| `IconSignOut` | `LogOut` | `IconUser` is identity; nothing covers leaving. |
| `IconPackage` | `Package` | A folder is a container and a file is a document; a work order is neither. |
| `IconMoreVertical` | `EllipsisVertical` | `IconMore` overflows sideways (a breadcrumb); a row overflows downwards. The glyph is what tells them apart. |
| `IconDanger` | `OctagonAlert` | `IconError` is a circle because an error is a thing to read. An octagon is the mark that says something already happened. |

**The set is now forty-seven.** The rule for the next one is unchanged: an icon enters when a component needs it
for a meaning the set does not already carry, and the reason is written here.

