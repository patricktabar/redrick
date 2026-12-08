# Wizard — a task with ordered steps

intent: wizard steps multi step onboarding setup flow configure sequence progress
when: the task genuinely has an order, and a later step cannot be answered without an earlier one. Three steps, four at most.
priority: where the user is, what this step asks, the one action forward, and the way back without losing anything.
sections:
1. Page.Header — the task's name and the step indicator ("Step 2 of 4 — Connect a repository"). The indicator names the step, not only the number.
2. The current step — one question group, one column, nothing else from other steps.
3. Validation — inline, and the forward action stays enabled until a request is in flight; blocking it until "valid" hides what is wrong.
4. Actions — back as a ghost, forward as the one primary, cancel in the header.
5. Summary on the last step — what will be created, then "Create", not a second form.
rhythm: header to step 24px (space-600), inside the step 16px (space-400), actions 32px below the content.
type: step title title-md, indicator label-sm in fg-muted, field labels label, helper body-sm.
avoid: a wizard for a form that fits on one screen; steps that can be skipped with no indication; a progress bar that shows percentage instead of position; losing typed input when going back.
sources: nng-form-space, govuk-patterns
checklist:
- The step indicator says the position and the step's name.
- Going back keeps every answer, and coming forward does not re-validate what was already valid.
- The last step shows what will be created before the final action.
- Leaving mid-wizard asks once, and says what will be lost.

## Why

A wizard is a promise that order matters. If it does not — if every step could be answered in any order —
the wizard is a form with extra clicks, and the user is doing the product's work for it.

## What the family gives you

`Form` per step with a parent `Form` for the final submit, `TextField`/`Select`/`RadioGroup` for answers,
`Spinner` or `Button isPending` on the forward action, `Dialog` for the leave confirmation.
