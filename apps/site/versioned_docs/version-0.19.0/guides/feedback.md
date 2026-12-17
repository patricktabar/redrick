---
title: Feedback
---

# Feedback

Four surfaces, four jobs. Choosing between them by severity rather than by lifetime is how apps end up with toasts nobody reads.

| Surface            | Lifetime                    | In layout  | Role                 | Use for                                 |
| ------------------ | --------------------------- | ---------- | -------------------- | --------------------------------------- |
| `Banner`           | until the condition changes | yes        | `status` / `alert`   | trial ending, sync failing, storage 90% |
| `Toast`            | seconds, auto-dismiss       | no         | live region          | "Saved", "Copied", "Moved to trash"     |
| `Dialog`           | until the user decides      | no (modal) | `dialog`             | destructive confirm, short form         |
| inline field error | until corrected             | yes        | `alert` on the field | one wrong value                         |

## Rules

- A toast never carries the only copy of an error the user must act on — that is a Banner.
- A destructive action gets a Dialog with `role="alertdialog"`, the safe action first in DOM order.
- Progress is reported where the work happens; a floating progress bar is a lie about where it belongs.
- Announce success once. A toast plus a banner plus a row highlight is three announcements for one event.
- Empty states are feedback too: say what is missing and what to do next, not "No data".
