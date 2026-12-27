---
'@patricktabar/redrick-react': patch
---

Content components measure their container, not the window.

Seven component sheets still broke on viewport width: schedule (720px), split-view (767px), carousel (640px),
description-list (640px), action-button (640px), transfer-list (559px) and pagination (480px). A pager in a
442px column of a 1280px window still printed its range line because the window was wide. Each sheet now uses
a container query at the same breakpoint, guarded by `@supports (container-type: inline-size)`; the breakpoints
are unchanged, only what they measure is.

A component query cannot restyle its own container, so split-view, description-list and transfer-list put the
narrow layout on their descendants (panes and items span all columns) and carousel sets the per-view variable on
its track. action-button is inline-sized, so it queries the nearest ancestor container (a page, shell pane or
column) rather than collapsing its own box with inline-size containment. A test greps component sheets for
viewport width `@media` and fails, with app-shell, page and sidebar as the shell-level allowlist.
