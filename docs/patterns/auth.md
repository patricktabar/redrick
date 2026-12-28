# Auth — sign in, sign up, reset

intent: auth login sign signin signup register password reset forgot verify otp one time code sso session
when: the user has no session and needs one. The page has exactly one job and no navigation.
priority: the field the user must fill, then the one action, then the alternative (another provider, another mode).
sections:
1. Brand and title — the product, then the task ("Sign in to Redrick").
2. Form — one column, fields in reading order, password with `revealable`, errors under the field.
3. One primary action, full width of the column.
4. Secondary — the other mode ("Create an account"), the provider buttons, the reset link. All ghost, all below.
rhythm: 32px from title to form, 16px between fields, 8px from field to its error, 24px to the secondary actions.
type: title title-lg, labels label, helper body-sm in fg-muted, error body-sm in danger.
avoid: two primary buttons; a remember-me checkbox that changes the security model without saying so; errors that appear only at the top of the page; a password field with no reveal.
sources: nng-form-space, wcag-name-role
checklist:
- The error sits under the field it belongs to and the field keeps the user's input.
- The primary action is disabled only while a request is in flight, never until the form is "valid".
- Rate-limit and lockout messages are worded as reversible.
- The page works with a password manager (real form, real labels, autocomplete attributes).

## Why

Auth is the only page where the user is already suspicious. One job, one action, errors where the mistake
was made. Every extra control is a question they have to answer about the product's competence.

## What the family gives you

`Form`, `TextField` with `revealable`, `PinInput` for a one-time code, `Button` with `isPending` for the
submit, `Banner` for the one system-level message.
