# Record page — one object, everything about it

intent: record detail single view profile entity overview summary inspect object review approve send share edit close archive quote client
when: the user is looking at one object with no list beside it: a customer, an order, a server, a contract.
priority: identity and state, then the actions, then the attributes that change decisions, then history.
sections:
1. Page.Header — the object's name, its status, breadcrumb to its parent, and its actions (one primary, destructive last).
2. Summary block — the three to five attributes that identify it (owner, created, plan, region). DescriptionList, not cards.
3. The object's own content — whatever the thing actually is: fields, settings, items, logs.
4. Related records — links to what it touches, as a compact table or a list, never as another full page embedded.
5. History — an audit timeline, collapsed by default when it is long.
rhythm: header to summary 24px (space-600), summary to content 32px (space-800), between blocks 32px, inside a description row 4px (space-100).
type: object name title-lg, status chip label, summary key label-sm in fg-muted, summary value body, section heading title-sm.
avoid: a page of cards for six attributes; an edit form always open beside the record; actions that scroll away from the object's name; history above the content.
checklist:
- The object's identity is visible at every scroll position (sticky header or a repeated title).
- Every attribute that can change a decision is in the summary, not buried in content.
- The edit path is one action, and it does not replace the read view.
- Destructive actions live in the header, last, with the object's name in the confirmation.
sources: nng-hierarchy, nng-proximity, redrick

## Why

A record page answers one question — "what is this thing and is it healthy?" — before any other. That is why
identity and status come first and why history is below: history explains what happened, not what is true now.

## What the family gives you

`Page` for the shell and sticky header, `DescriptionList` for the summary, `Status` and `Badge` for state,
`Tabs` when the object has distinct facets, `Timeline` for history, `ActionButton` for row-level actions.
