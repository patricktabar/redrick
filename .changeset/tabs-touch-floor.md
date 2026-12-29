---
'@patricktabar/redrick-react': patch
---

The Tabs overflow trigger takes the 44px touch floor on coarse pointers.

`.rdk-tabs__more` (the «Altre» / More button) was sized only by its padding and label-lg font — about 28px tall — while the tabs beside it had been lifted to the 44px floor by the consumer's app (ask-franco#1377). Under `(pointer: coarse)` in `tabs.css`, both `.rdk-tabs__tab` and `.rdk-tabs__more` now take `min-block-size: var(--rdk-space-touch-floor)` (the More trigger also `min-inline-size`), centred explicitly because a block tab pins its text to the top once the box grows past the line. A CSS-contract test pins the block and an e2e measures the rendered boxes under `hasTouch`.
