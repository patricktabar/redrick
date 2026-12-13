---
'@patricktabar/redrick-react': minor
---

Prop vocabularies are exported, so a story can declare the same list the component accepts.

Every family that owns a closed set of string values now exports it as a `const` array and derives its
type from that array — `BUTTON_TONES` / `type Tone`, `BADGE_EMPHASES` / `type BadgeEmphasis`,
`TEXT_ROLES` / `type TextRole`, `CONTROL_SIZES` / `type ControlSize`, and so on. The docs stories import
those arrays for their Storybook `argTypes`, so a control cannot drift from the union.

The new values are additive; the type aliases keep their names and their members.
