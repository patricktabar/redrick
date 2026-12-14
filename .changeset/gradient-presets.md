---
'@patricktabar/redrick-react': minor
---

Gradient presets, and a scrollbar that takes the accent quietly.

**New:** five presets, each a complete `background-image` in a variable — `--rdk-gradient-image-{accent,aurora,mesh,scrim,text}`
— plus `data-rdk-gradient='aurora'` as the ergonomic path and `data-rdk-gradient-strength='strong'` for the
saturated sibling. Every preset names its own foreground (`--rdk-gradient-on-*`), so text over a field is a token,
not a guess.

The dark block is the interesting half: the ramp inverts, so the steps that give a pale tint in light give a
near-black wash in dark. Quiet therefore takes the accent at low alpha in dark, where there is no pale step to mix.
A single runtime `color-mix` could not know that — it is why these are authored per scheme.

`.rdk-gradient-text` puts the transparent colour inside `\`@supports\``: outside it, a browser that cannot clip the
background paints invisible text.

**New:** `--rdk-scrollbar-thumb` and `--rdk-scrollbar-thumb-hover`, used by `ScrollArea` and `DataTable`. The accent
at 35% with ink, 42% in dark: the scrollbar is chrome, and a saturated thumb competes with the primary action on
every long page. `data-table` carries the same recipe as a fallback, because it can be used without this package's
base tokens.
