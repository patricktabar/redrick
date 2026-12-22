---
'@patricktabar/redrick-react': patch
---

Tabs: a selected tab outside the visible run is scrolled into view, and the underline never leaves the bar.

Three defects behind one symptom. The list never scrolled on selection, so an arrow key could select a tab past the edge and
leave focus on an invisible element. The indicator's measurement added `list.scrollLeft` although the indicator is a sibling
of the scroller, in the bar's coordinates — the underline drifted by exactly the scroll amount. And nothing re-measured on
scroll, so a manual scroll left the marker where the tab used to be.

Now: selection and focus both reveal the tab (`scrollLeft`/`scrollTop` adjusted by the overlap, not `scrollIntoView`, which
would move the page too), the hook re-measures on `scroll` and adds the offset only when the indicator really is inside the
scroller (`offsetParent === list`), the bar clips its inline axis, and the indicator fades out when the selected tab is
entirely outside the list.

Guarded by `e2e/tabs-overflow.spec.ts`, measured: after five arrow keys the selected tab is at 215–287 inside a list of
29–287 with the underline at 215–287; scrolled away the underline leaves with the tab and drops to opacity 0.
