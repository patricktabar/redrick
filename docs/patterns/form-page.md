# Form page — creating or editing one object

intent: create edit form new entry record wizard multi step submit save fields validation
when: the user fills a record. One page per object, one column, no side navigation that competes with the fields.
priority: the fields that decide whether the record is valid, then the optional ones, then the submit.
sections:
1. Page.Header — what is being created, and a cancel that returns where the user came from.
2. Field groups — a heading when the form has more than six fields, otherwise no headings at all.
3. Fields — top to bottom in the order the user thinks about them; required before optional; the longest field last.
4. Submit at the end of the column, aligned with the fields, with the cancel beside it as a ghost.
rhythm: 24px between groups, 16px between fields, 8px between label, control and error, 32px to the actions.
type: page title title-lg, group heading title-sm, labels label, helper and error body-sm.
avoid: a two-column form on a page that fits on one screen; a sticky footer that covers the last field; validation only on submit; a wizard for six fields.
sources: nng-form-space, govuk-error
checklist:
- Every error appears next to its field, and the first invalid field takes focus.
- The submit button says what it does ("Create project"), not "Submit".
- Leaving with unsaved changes asks once, with the change named.
- A server error is a Banner at the top; a field error stays under the field.

## Why

A form is a conversation in a fixed order. Two columns break the order; a sticky bar hides the end of it;
validating only on submit makes the user find their own mistake.

## What the family gives you

`Form` for submission and validity, `TextField`, `TextArea`, `Select`, `ComboBox`, `NumberField`,
`DatePicker` for the values, `FieldError` through the field parts, `Button` with `isPending`.
