# Pricing and checkout — a decision with money in it

intent: pricing plans checkout payment billing subscription upgrade paywall invoice order cart
when: the user commits to a plan or pays. The page has one job and every element either supports it or gets out of the way.
priority: the price and what it includes, then the commitment terms, then the payment form, then the escape.
sections:
1. Page.Header — the plan's name and the billing period switch (monthly / yearly), nothing else.
2. Plan summary — the price, the interval, what is included, and the renewal date in plain language.
3. Terms — what happens at renewal, how to cancel, what a failed payment does. One short paragraph each, above the payment fields, not hidden in a link.
4. Payment form — one column, real labels, the total repeated beside the submit.
5. One primary action — "Subscribe for €12 / month", never "Submit".
rhythm: summary to terms 24px (space-600), terms to form 32px (space-800), field gap 16px (space-400), total to submit 8px (space-200).
type: price metric or display-md, interval label-sm in fg-muted, terms body-sm, total body-medium, submit label.
avoid: a trial that needs a card with no line saying so; a discount that appears only at the end; a second primary action; a full-page hero above the price.
checklist:
- The total, the interval and the next charge date are visible without scrolling past the form.
- The price is repeated next to the submit, identical to the summary above.
- Cancellation and renewal terms are in text, not behind a link.
- A failed payment is an error message beside the field, not a toast.
sources: govuk-error, m3-spacing, nng-hierarchy, redrick

## Why

Money is the one place where the user re-reads everything. Repetition of the total is not clutter, it is
the cheapest way to prevent a charge they did not expect; terms in text are what make the repetition
believable.

## What the family gives you

`MetricsCard` for the price block, `Form` and `TextField` for the payment fields, `RadioGroup` or
`SegmentedControl` for the interval, `Banner` for a billing problem, `Button` with `isPending` for the submit.
