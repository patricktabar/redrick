---
title: TransferList
---

# TransferList

Two panels and one rail: pick on the left, move to the right, and back.

<Canvas name="Playground" family="transfer-list" />
<!-- controls: Playground -->

## The value is one list

`onChange` hands back the keys that have been moved to the target. Two arrays would force every caller to diff
them to answer "what changed"; one list answers it by construction.

```tsx
<TransferList items={people} defaultTargetKeys={['bo', 'dee']} onChange={({ targetKeys }) => save(targetKeys)}>
  <TransferList.Panel side='source' title='Available' />
  <TransferList.Rail />
  <TransferList.Panel side='target' title='Assigned' />
</TransferList>
```

## The panels only select

The rail is the only place with verbs, and it is one object with two segments — four floating buttons read as
debris in the gap between two cards. Each segment is disabled when its side has nothing selected, and its
accessible name carries the count: *Move to the right (3 selected)*. A screen reader user hearing "Move" alone
has been told nothing.

After a move both panels start clean. Keeping the selection would make the next press of the rail repeat the
last move, which is never what the hand means.

## Selection is a state, not a column

The row tints, its dot fills, a tick closes it. A checkbox column is a column of noise in a list of three
hundred permissions, and the same information is already in the row's selection state.

`ListBox` underneath keeps the a11y tree honest: `selectionMode='multiple'`, `aria-selected` on each row, and
arrow keys, Home/End, Space and Shift+Click working as they do everywhere else in the system.

## Search filters, it does not move

A filtered row that is selected stays selected — the query is a view, not a model. The footer says
`1 of 2 available` while a filter is on, so the number never claims to be the total.

## Rules

- **The count lives in the header**, next to the title; the footer counts what the search has left.
- **Empty states name the action.** "Nothing chosen yet — pick on the left", not an empty box.
- **The rail is a group with a name**, so a keyboard user hears what it is before its buttons.
- **Reduced motion:** rows do not fly between panels. They disappear on one side and appear on the other —
  a row that travels is a row the eye has to chase.
