---
title: SplitButton
---

# SplitButton

One primary action, and the menu of the things beside it.

<Canvas name="Playground" family="split-button" />
<!-- controls: Playground -->

## Two controls, one silhouette

The halves are one control to the eye and **two to the accessibility tree**: the primary button says what it
does, the toggle is a menu button with its own name ("More actions"). Merging them into one "button with a
menu" makes the default action unguessable for a screen reader.

The seam is a hairline of the toggle's own ink — not a border colour — so it survives both emphases.

## When not to use it

- **When the menu is the common case.** Then it is a menu, with the first item as the action.
- **When there is one secondary action.** Two buttons side by side say more.
- **In a toolbar.** A split button is a page-level action; in a dense row it becomes two ambiguous halves.
