---
'@patricktabar/redrick-react': minor
---

`Disclosure.Actions` adds a header action slot inside `Disclosure.Heading`, beside the trigger. Actions are siblings of the trigger, not nested in it: pressing them (pointer or keyboard) never expands or collapses the section, and they keep their own tab stops. Existing `Disclosure` and `Disclosure.Group` APIs and stories are unchanged. Bright/dimmed header appearances are not a Disclosure prop — use the existing `variant` for the header surface and the action component's own emphasis for the control.
