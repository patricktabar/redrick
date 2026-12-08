# First run — the empty product

intent: onboarding empty first run getting started setup welcome no data nothing yet zero state sample import invite
when: the account exists and nothing else does. This is not the same screen as "the filter matched nothing".
priority: one action that produces the first real object, then the explanation of what will exist, then the escape hatch.
sections:
1. Page.Header — the product's name and the account, no navigation to places that are empty.
2. The single action — a primary button that creates the first object of the product's core noun.
3. InfoState — what this place will be once the first object exists, in two sentences at most.
4. Secondary paths — import, invite, sample data. Ghost buttons, below the primary one, never beside it as equals.
rhythm: 64px (space-1200) above the block, 16px between title, description and actions, 32px to secondary paths.
type: headline display-md or title-lg, body body in fg-muted, one accent element on the page and it is the primary action.
avoid: a tour with five steps on top of an empty page; a checklist of ten things; an empty table with column headers and no rows; "no data found".
sources: govuk-patterns
checklist:
- The first action is reachable in one click from here.
- The page explains what will appear, not what is missing.
- Sample data is offered, and it is labelled as sample.
- The empty state does not reuse the error state's tone.

## Why

The empty product is the only moment the user has no model of the system. Show the shape of what will
exist, then give one action; a tour teaches the interface for a state the user cannot see yet.

## What the family gives you

`InfoState` for the block, `Button` for the single action, `FileTrigger` for import, `Skeleton` if the
first data is still loading.
