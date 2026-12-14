# @patricktabar/redrick-data-table

## 0.7.1

### Patch Changes

- Updated dependencies [c893c90]
  - @patricktabar/redrick-react@0.7.1
  - @patricktabar/redrick-tokens@0.7.1

## 0.7.0

### Patch Changes

- 4840cc1: Inner surfaces now take their corner from the surface they sit in.
  
  Nested radius is `outer − padding`, so the step is a family, not one number:
  
  - `--rdk-radius-inset-surface` (`radius.surface − space.100`, 8px) for a select or list-box option in
    a 12px popover with a 4px list padding. The two rules used `--rdk-radius-inset` (the 4px control
    step), which is the right arithmetic for a *control* container, not for a popover.
  - Menu items already used `surface − space.100`; unchanged.
  - Enclosed tabs derive the segment from the track (`pill − space.100`) instead of restating `pill`.
  - Menu, table and calendar keep their own expression where the padding is not `space.100`: the
    calendar pads its popover by 12, so its day cells are `surface − space.300` (0px), not a guessed 4.
  - The data table paints a row's highlight on its cells, so the header and the last row carry the
    frame's radius; the highlight no longer depends on the scroll box clipping it into shape.
  
  `tools/size-budget.json`: redrick-react CSS 82.0k → 83.0k. Main was already 0.26k over the old
  budget; this family adds 0.28k (gzip) and the check is green again.
- Updated dependencies [4bd3c74]
- Updated dependencies [66dc27d]
- Updated dependencies [0d45d77]
- Updated dependencies [63ac569]
- Updated dependencies [5c5564e]
- Updated dependencies [dace682]
- Updated dependencies [7db388c]
- Updated dependencies [0cf3303]
- Updated dependencies [ec7fba7]
- Updated dependencies [c80367c]
- Updated dependencies [748a303]
- Updated dependencies [4840cc1]
- Updated dependencies [015fb92]
- Updated dependencies [12847f8]
- Updated dependencies [dfcaad2]
- Updated dependencies [5cf2fb9]
  - @patricktabar/redrick-react@0.7.0
  - @patricktabar/redrick-tokens@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [3c3e30c]
- Updated dependencies [a1e6b37]
- Updated dependencies [d0eed6e]
  - @patricktabar/redrick-tokens@0.6.0
  - @patricktabar/redrick-react@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies [6564bc0]
  - @patricktabar/redrick-react@0.5.0
  - @patricktabar/redrick-tokens@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies [da80470]
- Updated dependencies [7942c46]
- Updated dependencies [e98de4e]
- Updated dependencies [ea6479e]
- Updated dependencies [0c402ae]
  - @patricktabar/redrick-tokens@0.4.0
  - @patricktabar/redrick-react@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [b53d0f6]
- Updated dependencies [57bebb8]
- Updated dependencies [1ddc44b]
- Updated dependencies [29b4b68]
- Updated dependencies [40b09af]
- Updated dependencies [2cffeac]
- Updated dependencies [984e58b]
  - @patricktabar/redrick-react@0.3.0
  - @patricktabar/redrick-tokens@0.3.0

## 0.2.0

### Minor Changes

- f6b032d: New package: `@patricktabar/redrick-data-table`. TanStack Table owns the row and column model, React
  Aria's `Table` owns semantics and keyboard behaviour, and the surface is Notion-style — one hairline
  per row, muted header, sticky header and first column, tinted status pills, initials avatars.
  Ships cell renderers for title, status, number, date, person and code, sorting, column visibility,
  selection with an explicit checkbox column, and an empty state.
  
  Phase one is deliberately read-only: inline editing, row and column drag, grouping and footer
  aggregates are state machines, not styles.

### Patch Changes

- Updated dependencies [7027a05]
- Updated dependencies [f46f3f9]
- Updated dependencies [d8eafe5]
- Updated dependencies [54784fb]
- Updated dependencies [5bc8702]
- Updated dependencies [bb7d752]
- Updated dependencies [ee8e5af]
- Updated dependencies [142ed90]
- Updated dependencies [f4974b3]
- Updated dependencies [f7f9f77]
- Updated dependencies [ba55353]
- Updated dependencies [057359c]
- Updated dependencies [2c49128]
- Updated dependencies [df9a482]
- Updated dependencies [2973463]
- Updated dependencies [e8e1cbd]
- Updated dependencies [384501b]
- Updated dependencies [c750698]
- Updated dependencies [0ef6dea]
- Updated dependencies [370f851]
- Updated dependencies [a658644]
- Updated dependencies [ca802e8]
  - @patricktabar/redrick-tokens@0.2.0
  - @patricktabar/redrick-react@0.2.0
