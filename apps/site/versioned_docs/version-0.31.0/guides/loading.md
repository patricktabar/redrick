---
title: Loading states
---

# Loading states

There are four honest ways to say "not yet", and one dishonest one (nothing).

| Duration                   | Pattern                                  | Component                     |
| -------------------------- | ---------------------------------------- | ----------------------------- |
| < 200 ms                   | nothing; the flash is worse              | —                             |
| 200 ms – 2 s               | placeholder with the shape of the result | `Skeleton`                    |
| 1 s – 10 s, progress known | determinate bar                          | `ProgressBar` with `value`    |
| unknown, long              | indeterminate bar + text                 | `ProgressBar` without `value` |
| background task            | toast on completion                      | `Toast`                       |

## Rules

- A skeleton must match the final layout: same row height, same count, or the page jumps twice.
- Skeletons are `aria-hidden`; put `aria-busy` and a label on the region that is loading.
- Never show a skeleton that can never resolve — swap it for an error state with a retry.
- Do not block the whole page for one slow panel; load the shell and fill the region.
- Optimistic UI needs a real rollback path, not an apology toast.
