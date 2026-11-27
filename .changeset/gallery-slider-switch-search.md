---
'@patricktabar/redrick-react': patch
---

Three more defects found by the component gallery in `apps/example`:

- **Slider thumbs floated 8px above the track.** Redrick's `translate: -50% -50%` was applied on top of
  the `transform: translate(-50%,-50%)` React Aria already writes inline, doubling the offset. The
  component no longer declares its own translate; the thumb sits centred on the track.
- **Off switches had no visible boundary.** The track fill is `bg-inset`, roughly 1.1:1 against a card,
  below the 3:1 WCAG 1.4.11 requires for a control indicator. The track now carries an inset ring from
  `--rdk-color-border-default` (overridable as `--rdk-switch-track-border`), like every other control.
- **Search fields were a fixed 240px and clipped their placeholder.** The field is now block-level and
  fluid with the old value as a minimum, matching how every other single-line control fills a form.
