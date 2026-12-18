---
title: AudioPlayer
---

# AudioPlayer

Play, seek, time and volume around a native `<audio>`.

<Canvas name="Playground" family="audio-player" />
<!-- controls: Playground -->

## The element plays, we draw

Decoding, buffering, the platform media session — all the `<audio>` element's. This component owns the
controls and nothing else, which is why a three-second voice note costs no dependency and no bundle.

## Two shapes

| `compact` | Use |
| --- | --- |
| on | a voice message inside a thread: pill, play, seek, remaining time |
| off | a clip on a page: title, description, elapsed and total |

## Keyboard

`K` play/pause, `J` back 10s, `L` forward 10s, `M` mute — from anywhere in the player, except inside a text
field. The seek bar is a native range input: arrows, Home and End already work, and it reads its value as
`0:04 of 0:12` through `aria-valuetext`.

## For a video

Use [`VideoPlayer`](/docs/components/audio-player); the transport contract is the same, the frame is not.
