---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': minor
---

Four background roles instead of two: `--rdk-color-bg-canvas`, `-surface`, `-raised` and `-sunken`,
resolved per scheme at build time (light 2/1/1/3, dark 1/2/3/1). Dialogs, sheets, popovers, menus,
toasts, selects and combo boxes move to `-raised`; table headers to `-sunken`; the page is the canvas
and cards are surfaces. Previously canvas and surface held one value, so hierarchy could only come
from borders. See ADR 0009.
