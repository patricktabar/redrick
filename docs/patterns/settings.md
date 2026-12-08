# Settings — a page of decisions

intent: settings preferences preference configuration configure account profile admin options toggles notification notifications permissions members billing
when: the user changes how the product behaves. Nothing here is content; everything is a decision with a consequence.
priority: the decision that is most often changed first, then the ones with consequences, then the ones nobody touches.
sections:
1. Page.Header — the scope of the settings ("Workspace settings", not "Settings"), and nothing else. No primary action at the page level.
2. Section per area — a heading, one line of what the area controls, then rows.
3. Row — label, one line of consequence, control at the end. The control never floats away from its label.
4. Destructive area — last, separated by a hairline, never next to a save button.
rhythm: between sections 40px (space-1000), between rows 0 with a 1px border-subtle and 16px inside, label to description 2px.
type: section heading title-sm, row label body medium, description body-sm in fg-muted, values in mono only when they are identifiers.
avoid: a card per setting; a save button per row when a page-level save is available; a switch that needs a modal to explain itself; settings that save silently with no confirmation of what changed.
sources: nng-form-space, govuk-patterns
checklist:
- Every row says what changes if the switch flips.
- Saving is either per page or per row, never both on one screen.
- Destructive actions ask for the object's name, not "are you sure".
- The page works without JavaScript-driven banners for its own errors.

## Why

Settings are read far more often than written. Rows with visible consequences mean the user does not have
to toggle something to learn what it does. One save point per page keeps "what have I changed" answerable.

## What the family gives you

`Switch`, `Checkbox`, `RadioGroup`, `Select`, `TextField` for the controls; `Form` for the page-level save;
`Dialog` for the destructive confirmation; `Separator` between areas.
