---
title: Carousel
---

# Carousel

A strip that snaps, scrolled by the browser.

<Canvas name="Playground" family="carousel" />
<!-- controls: Playground -->

## Native scrolling, not a transform

A track moved with `translateX` loses the trackpad's inertia, native touch scrolling, and the ability to
select text across slides. Here the track is a real `overflow-x: auto` container with
`scroll-snap-type: x mandatory`; the arrows and the dots call `scrollTo`, they do not own an index.

## What a screen reader gets

| Element | Role |
| --- | --- |
| wrapper | `region`, `aria-roledescription="carousel"`, named by `label` |
| each slide | `group`, `aria-roledescription="slide"`, named "2 of 5" |
| dot | a button named "Go to slide 2", `aria-current` on the active one |

`label` is required. A carousel with no name is a strip of pictures nobody can ask about.

## Rules

- **One slide per view on a phone**, whatever `slidesPerView` says — the media query wins on purpose.
- **`Bare` is a valid carousel**: the strip scrolls and snaps with no chrome at all.
- **Not for critical content.** Anything a user must find belongs in the page, not behind two arrows.
