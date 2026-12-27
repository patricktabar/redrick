---
'@patricktabar/redrick-react': patch
---

Card: the header→body step is a fixed 12px.

`.rdk-card__body` took its top padding from the inner-parts rhythm (`--rdk-space-150`, 6px; the
`header + body` rule narrowed it to 4px), so a `Card.Header` title sat almost on top of its content and a
consumer could not widen it without a rule of its own. The body now uses `--rdk-space-300` (12px) on the
block start, with the bottom padding unchanged and the step independent of `--rdk-card-pad` — `padding="lg"`
widens the card edges and leaves the title-to-body distance at 12px.

Measured on the rendered DOM (header's last line box to body's first line box): title + paragraph 12px,
title + form 12px, both also 12px with `padding="lg"`; the header carries no bottom padding. Tests in
`css-contract` pin the rule and guard against a header + body override.
