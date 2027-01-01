# Search results — the answer to a query

intent: search results query find filter browse coupons lookup typeahead no results
when: the user typed something and expects a ranked answer. The page exists to explain why these results, and what to do when there are none.
priority: the query and its result count, then the results, then the way to narrow it, then alternatives when nothing matched.
sections:
1. SearchField — the query, focused on load, with the count beside it ("128 results for 'kiln'").
2. Filters — facets on the left on wide screens, a disclosure above the list on narrow ones. Applied filters are chips, removable one by one.
3. Results — one row per result with the matched term highlighted; the row's most identifying field first.
4. No results — InfoState with the query in the sentence, spelling, a broader term, and one way to browse instead.
5. Pagination — a count of what is shown of what matched, never an endless scroll without a total.
rhythm: field to count 8px (space-200), count to results 16px (space-400), between results 0 with a hairline and 12px padding, filters to results 24px (space-600).
type: query body, result title body-medium, snippet body-sm in fg-muted with the match in fg-default, count label-sm.
avoid: an empty page with no explanation; filters that reload the page; highlighting that changes the line height; "0 results" in the same tone as an error.
sources: nng-hierarchy, govuk-patterns
checklist:
- The query is visible and editable above the results.
- Every applied filter is a chip you can remove without a round trip.
- "No results" names the query and offers at least one way out.
- The count reflects the filters, and the page says how many are shown.

## Why

A results page is an argument: it has to show that the system understood the query. Repeating the query
beside the count is the cheapest proof; a highlighted match is the second.

## What the family gives you

`SearchField` for the query, `Checkbox`/`RadioGroup` facets or `TagGroup` for the applied chips,
`Table` or `GridList` for the results, `InfoState` for none, `Pagination`-style controls via `Button`
and `Text`.

Reference composition: `content/docs/patterns/search-results.md` (`Patterns/Search and results`).
