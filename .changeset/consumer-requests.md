---
'@patricktabar/redrick-react': minor
---

Toast announcements, labels and offset are configurable; `NavTabs.Link` can render a framework link.

- `ToastContent.role` (`'alert' | 'status'`): the toast root is `role="status"` for neutral/accent/success/info and `role="alertdialog"` for danger/warning, and the content carries the same `alert`/`status` role — a success toast no longer interrupts as an alert.
- `Toast` props `dismissLabel` (default `Dismiss`), `moreLabel` (string or `(count) => string`, default `+N more`) and `offset` (CSS length, sets `--rdk-toast-offset`, default `--rdk-space-400`).
- `NavTabs.Link` accepts `asChild`: the single child element (e.g. `next/link`) receives the tab props (`className`, `aria-current`, `data-rdk-part`, `data-rdk-focus`, rest props), staying a client-side link.
