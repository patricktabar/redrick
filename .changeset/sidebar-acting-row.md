---
'@patricktabar/redrick-react': minor
---

A sidebar row can act, and the collapse toggle can be handed over.

- **`Sidebar.Item` without `href` renders a button.** Same box, tokens, radius and `data-rdk-part` as a link row; no
  `aria-current`, because an acting row is not a destination. «Notifiche» and «Proponi una modifica» open a panel, and the
  only ways to do that before were a lookalike `Button` or an anchor that lies about being a link.
- **`showCollapseToggle` on `Root` or `Footer`** (default `true`). An app whose collapse control lives in the top bar sets it
  `false` and keeps the footer's layout and pinning instead of composing a replacement div.
- **`RowStates` story**: current, current-plus-focus, hover (as a specimen) and an acting row, side by side in both schemes —
  the three treatments are accent-adjacent and prose could not settle them. Docs carry the same table.

Hover is shown by setting the attribute the stylesheet keys on, because a rendered story cannot hold a pointer; everything
else is the real component.
