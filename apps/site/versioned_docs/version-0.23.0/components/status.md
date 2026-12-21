---
title: Status
---

# Status

A dot and a word: what a thing is doing right now.

<Canvas name="Playground" family="status" />
<!-- controls: Playground -->

## The word is the status

A green dot means "fine" only to someone who was told so. `Status` always takes a label, and the dot is
`aria-hidden` decoration — the state is the text, in every scheme and in greyscale.

## Tones

| Tone | Use for |
| --- | --- |
| `success` | running, healthy, passed |
| `warning` | degraded, near a limit, needs attention |
| `info` | the system is telling you something: a notice, a policy, a scheduled change |
| `danger` | failed, down, blocked |
| `accent` | in progress, planned — a thing happening, not a thing wrong |
| `neutral` | unknown, not yet reported |

`accent` is not a notice: maintenance is happening, which is neither good nor bad. `info` is the tone
for a message — it is the sixth tone and the only one that ignores the family, so it stays blue in a red
theme. `neutral`/`accent` stay on the family so a progress dot still belongs to your brand.

## Rules

- **`pulse` only while something is live.** A breathing dot on a settled state is a lie that never stops.
- **Not a badge.** If the state needs a background, it is a `Badge` or a `Tag`; this is a sentence.
