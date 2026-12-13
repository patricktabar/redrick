# The octopus

Two assets, for two different jobs. The rule comes from a rendered test at 16 / 22 / 26 / 40 / 64px.

| file | what it is | use it at |
| --- | --- | --- |
| `octopus.png` | the photograph, cropped to the subject and keyed on alpha, so it keeps its own shading | **large only** — docs hero, watermark, empty states, covers (≥ 40px tall) |
| `octopus-ink.png` | one flat ink, alpha only | any size, as a `mask-image` so CSS tints it with `--rdk-color-accent-9` |

## Why the size rule

The subject is **2.2:1** wide and the arms are thin lines. Below ~40px the arms fall to one or two pixels and
the animal becomes a smudge: at 22px, tinted with the accent, it does not read as an octopus at all. For the
chrome (Storybook header, studio topbar, favicon) a **square, simplified silhouette** is needed — not this
photograph.

## Provenance

**Unresolved.** The source photograph has not been cleared for redistribution. These files are here so the
layout can be judged; they must be replaced by an image the project owns, or removed, before the package or the
site is published.
