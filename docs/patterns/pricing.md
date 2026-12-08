# Pricing — the page that explains the plans

intent: pricing plans tiers compare upgrade subscription page marketing packaging freemium
when: the user is deciding whether to pay at all. This is not checkout: nothing is charged on this page, and it has to answer "which plan, and why".
priority: the difference between the plans, then the price, then the one recommended plan, then the questions.
sections:
1. Page.Header — what the product is, in one line, and the billing-period switch.
2. Plan cards — three, four at most, side by side on wide screens and stacked on narrow. The recommended plan is marked with a word, not only a colour.
3. The difference — feature comparison as a table below the cards, not inside them. Rows are capabilities, columns are plans.
4. One primary action per card, the same weight in every card; only the recommended one is accent.
5. Questions — five, as a disclosure group, answering what the comparison cannot: limits, cancelling, invoices.
rhythm: header to cards 32px (space-800), cards gap 12px (space-300), cards to table 48px (space-1200), table to questions 48px (space-1200).
type: plan name title-md, price metric, interval label-sm in fg-muted, feature body-sm, comparison header label-sm.
avoid: four plans with no recommendation; a "contact sales" plan that hides the price of the others; feature lists that differ only in wording; a table that scrolls sideways on a phone.
checklist:
- Every plan states its price, its interval and its limits in the same order.
- The recommended plan says why in words.
- The comparison table uses the same rows for every plan, with a dash where a plan does not have it.
- Nothing on the page charges anything; the paywall is one click away and says so.
sources: nng-hierarchy, govuk-patterns, redrick

## Why

A pricing page is a decision aid under mild suspicion: the user assumes the cheapest plan is hidden behind
the most expensive one. Same rows, same order, same units across plans is what makes the comparison honest;
a recommendation in words is what makes it usable.

## What the family gives you

`Tile` or a plain grid for the plan cards, `Table` for the comparison, `SegmentedControl` for the period,
`Disclosure.Group` for the questions, `Badge` for "Recommended", `Button` for the one action per card.
