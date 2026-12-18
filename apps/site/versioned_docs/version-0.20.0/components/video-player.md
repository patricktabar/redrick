---
title: VideoPlayer
---

# VideoPlayer

A video in the system's frame, with the browser's controls.

<Canvas name="Playground" family="video-player" />
<!-- controls: Playground -->

## Why the native controls

They are accessible, translated, keyboard-operable, and already know about picture-in-picture, casting and
playback rate. A custom control bar is a project, not a component — and the first thing it loses is the
keyboard.

What this component owns is the frame: aspect ratio, radius, border, poster, `playsInline`, and the captions
tracks. Nothing that would make the player worse.

## Rules

- **`ratio` is the frame's, not the file's.** A file that does not match is letterboxed (`object-fit: contain`),
  never stretched.
- **Captions are a prop, not an afterthought**: `captions=[{ src, lang, label, default }]`.
- **`preload='metadata'`** until the video is actually played; a poster should not cost a megabyte.
