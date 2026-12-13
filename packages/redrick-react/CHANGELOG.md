# @patricktabar/redrick-react

## 0.6.0

### Minor Changes

- d0eed6e: The text ramp is three steps, not two names for the same grey.
  
  `--rdk-color-fg-subtle` moves from neutral-10 (5.3:1 on the canvas) to **neutral-9 (4.2:1)** and becomes the
  tertiary step for **large text only** — 24px and above, or 18.66px bold, where AA asks 3:1. The ramp now
  reads 16.4 → 6.4 → 4.2, and each step is visibly its own.
  
  Everything smaller that used `fg-subtle` — 52 declarations across 29 component stylesheets, almost all of
  them 11–12px meta text — now uses `fg-muted`, because 4.2:1 is under the 4.5 small-text floor. The
  `Text` tone API keeps `tone="subtle"`; that is what the token is for, and it is the caller's job to use it
  at a size where it is legible.
  
  The audit gains a pair — `tertiary text on canvas (large)` at 3:1 — so the rule is measured rather than
  described, and `auditTheme` now rejects a tertiary step below that floor.

### Patch Changes

- Updated dependencies [3c3e30c]
- Updated dependencies [a1e6b37]
- Updated dependencies [d0eed6e]
  - @patricktabar/redrick-tokens@0.6.0

## 0.5.0

### Minor Changes

- 6564bc0: `Schedule` — a month, week and day surface for events, deadlines and anything else with a start.
  
  The family is one hook and a set of parts. `useSchedule` owns the window, which day an event lands on,
  where a block sits vertically and which lane it takes when two blocks share a slot; the parts —
  `Schedule`, `.Header`, `.Title`, `.Nav`, `.ViewSwitcher`, `.Views`, `.MonthGrid`, `.WeekGrid`,
  `.AllDayRow`, `.EventBlock` — render only what it returns. The pixels per hour are declared once, in the
  hook (`hourHeight`), and the grid reads the same number: a scale in CSS and positions in JS is how a
  calendar drifts half an hour on the first density change.
  
  Two events in one slot have one rule: different starts → side by side; the **same** start → the second
  stacks over the first as glass, because a 50/50 split of two identical starts leaves neither title
  readable. `maxPerDay` turns the rest of a day into «+n altri», and `weekDays` collapses the week to the
  three days that fit a phone.
  
  Blocks carry `data-tone`, `data-lane`, `data-short`, `data-selected`; the surface is textured, never the
  canvas. Radix-free, RAC-free: it is a grid and a time scale, and the consumer's event model does not need
  to be a calendar date.

### Patch Changes

- @patricktabar/redrick-tokens@0.5.0

## 0.4.0

### Minor Changes

- 7942c46: `Page.Header` gains `overflowActions` (and `overflowLabel`): the actions that are not the one primary are
  rendered behind an icon-only menu trigger, so a long title keeps its measure at 400px instead of being
  painted over by a second button. The primary stays in `actions`; everything else is `Menu.Item` children.

### Patch Changes

- da80470: The default theme on `:root` moves into `@layer rdk.theme.default`. It was written unlayered, and
  unlayered styles win over every layered one, so the `[data-rdk-theme]` variants could never override it:
  a consumer importing `redrick-react/styles.css` (which imports `tokens.css`) got redrick-light and no
  scheme switch, whatever the attribute said. Measured in the docs Storybook: with
  `data-rdk-theme="redrick-dark"` on `<html>`, `--rdk-color-neutral-2` still resolved to `#fff4f1`.
  
  `layers.css` now declares `rdk.theme.default` between `rdk.tokens` and `rdk.theme.family`, so importing
  tokens.css alone still gives redrick-light and a variant still wins over it. A test in the tokens package
  asserts the block is layered, and the css contract asserts the order.
- e98de4e: `Table.Root` wraps the table in its own scroll container. A table cannot shrink below its columns'
  min-content width, so at a narrow viewport it widened the **page** instead of scrolling itself: the
  real-content story measured a 449px table in a 390px viewport with the document at 465px. The wrapper
  (`.rdk-table__scroll`) takes `overflow-x: auto`; the table keeps `.rdk-table` and its ref, so selectors and
  `scrollIntoView` are unaffected.
- ea6479e: The toast region renders inside its stack again. RAC 1.22 portals `ToastRegion` to `<body>`, which left
  `.rdk-toast__stack` an empty box and moved every toast to the end of the document — invisible on any page
  taller than the viewport, and outside the theme scope it was raised in. `UNSAFE_PortalProvider` points the
  portal back at the stack, so the fixed geometry, the fold counter and pause-on-hover work as written.
  
  `react-aria` joins the dependencies at the version `react-aria-components` already resolves (3.53.1); the
  module was in the bundle already, so nothing new is downloaded.
- Updated dependencies [da80470]
- Updated dependencies [0c402ae]
  - @patricktabar/redrick-tokens@0.4.0

## 0.3.0

### Minor Changes

- b53d0f6: CanvasNode grows up for vertical flows: a `position` axis (`horizontal`, `vertical`, `all`) with a
  documented port contract (`left`/`right`/`top`/`bottom` ids), the consumer anatomy as parts (`Root`,
  `Kicker`, `Title`, `Meta`, `Status`, `Footer`), and the tone axis (`default`, `selected`, `done`, `money`,
  `pending`). Breaking: the card is now a compound component — `CanvasNode.Root` — and the `input`/`output`
  handle slots are replaced by `renderPort`, so the engine's `Handle` receives its id from the card instead of
  being hand-wired. The family moves to `tested`.
- 57bebb8: `InfoState` gains the `pending` tone — «non ancora»: dashed border, canvas surface, muted title, copy still
  readable. It is a state rather than a semantic tone, so the token layer is untouched and the tone draws
  from existing tokens. The story and the state table name it.
- 29b4b68: The theme runtime moved to where the dependency graph wants it: **`@patricktabar/redrick-tokens/runtime`**
  (`applyTheme`, `applyThemeScript`, `resolveScheme`, `storedScheme`, `setScheme`). It had landed in
  `redrick-themes`, but `useTheme` has to live in `redrick-react`, and making the component library depend on the
  generator would pull `culori` and `zod` into every consumer of a button. `redrick-tokens` is already a
  dependency of both. **`@patricktabar/redrick-themes/runtime` is removed** (pre-1.0, no external consumer).
  
  New: **`@patricktabar/redrick-react/theme`** — `useTheme({ storageKey, attribute? })`, hydration-safe: it starts
  on `system` and applies the stored choice in an effect, so the server and the first client render agree.
- 2cffeac: `ThemeToggle` — the three-state scheme control (light → dark → system), built on `useTheme` and the runtime so
  there is one copy of the state. `storageKey` is required, the accessible name announces both the current state
  and the next action, and `labels` lets the consumer speak its own language. The family ships `tested`, with
  `--rdk-theme-toggle-bg`, `-border` and `-glyph` as its variables.
- 984e58b: Touch floor as a system property. `--rdk-space-touch-floor` (44 px) ships as a token, and under
  `@media (pointer: coarse)` the default and small control heights resolve to it — so every field, select,
  combo box, date field and button reaches the platform's minimum target without a consumer stylesheet
  patching it. `xs` (24 px) stays for dense table rows, which are their own target.

### Patch Changes

- 40b09af: `Spinner` is `tested`: its component variables were already in the CSS (`--rdk-spinner-size`,
  `--rdk-spinner-thickness`, `--rdk-spinner-tone-b`), the registry simply never declared them, so the family
  read `planned` while shipping. Three tests cover the decorative/announced split, the shape/size/tone
  attributes and the part count per variant.
- Updated dependencies [1ddc44b]
- Updated dependencies [29b4b68]
- Updated dependencies [984e58b]
  - @patricktabar/redrick-tokens@0.3.0

## 0.2.0

### Minor Changes

- f46f3f9: New `Avatar` family: `Avatar.Root`, `Avatar.Image`, `Avatar.Fallback` and `Avatar.Group`.
  
  - Sizes are roles (`sm` 24px, `md` 32px, `lg` 40px, `xl` 48px) driven by `--rdk-avatar-size`; shape is
    `circle` for people and `rounded` for workspaces.
  - The root publishes `data-state` (`loading` / `loaded` / `error`): the image stays hidden until it
    loads, and the fallback (initials or an icon) shows while loading and on failure, so a broken URL
    never renders an empty box.
  - `Avatar.Fallback` is always `aria-hidden` and `Avatar.Group` takes an `aria-label`, because the
    person's name belongs in the adjacent text, not in a second announcement.
  - Component variables: `--rdk-avatar-size`, `--rdk-avatar-bg`, `--rdk-avatar-fg`, `--rdk-avatar-ring`.
- 54784fb: Every single-line form family accepts `size` (`sm` / `md` / `lg`), published as `data-size` and mapped
  onto `--rdk-space-control-height-sm|md|lg` — 28 / 32 / 40px, the heights the buttons already use. It
  covers TextField, TextArea, SearchField, NumberField, ComboBox, Select, DateField, TokenField,
  Checkbox, Radio and Switch (the toggles scale their box or track: 14/16/20px, 28×16/36×20/44×24);
  `select`'s `size` prop previously existed but changed nothing.
  
  Inline padding stays at `--rdk-space-control-x` at all three sizes, so the box grows without the
  horizontal rhythm drifting.
- bb7d752: Dialogs gain `Dialog.Header`, an opt-in `dividers` panel that runs full-bleed rules under the header
  and over the footer, a `glass` panel fill, and a `shade` on the overlay: `flat`, `blend` (top-to-bottom
  gradient) or `glass` (frosted scrim). The title is sans — `title-lg` no longer inherits the headline
  serif, because a dialog title announces a task rather than setting a scene.
  
  Surfaces become shared behaviour: `data-rdk-surface='glass|glass-thin'`,
  `data-rdk-scrim='flat|blend|glass'` and two gradient washes, backed by a real blur scale
  (`--rdk-blur-sm|md|lg|xl`) plus glass fill, glass highlight, and scrim top/bottom stops.
- ee8e5af: `--rdk-color-bg-field` gives single-line controls a fill one step off the surface they sit on (light
  neutral 2, dark neutral 3), so a text field, select, combo box, date field, number stepper, token field
  and text area read as controls before they are focused. Previously they were white on white with a
  single border. Select and combo-box triggers had also picked up the popover surface by mistake and now
  use the field fill.
- 057359c: Iconography is a system concern now.
  
  - `--rdk-icon-size-sm|md|lg|xl` (12/16/20/24px) join the token set, and a `.rdk-icon` utility maps
    them to a data attribute. Icons are always `currentColor`, so a tone on the parent is the whole API.
  - Every hand-rolled SVG and text glyph inside the families is now a Lucide icon: select and combo-box
    chevrons, search magnifier and clear, tag remove, toast and banner dismiss, date-picker calendar,
    calendar navigation and the menu submenu caret. `⋯` in the example's row actions became
    `MoreHorizontal`.
  - Lucide is an internal implementation detail: slots stay typed as `ReactNode`, so consumers can pass
    their own icon set without fighting ours.
- 2c49128: `Menu.Item` gains `icon`, `shortcut` and `emphasis='danger'`, and renders a trailing selection
  indicator whose shape follows the role React Aria assigns (checkbox for multiple, radio for single).
  Rows use the control height so the density scale reaches menus, the highlight radius is derived from
  the surface radius minus the menu inset, presses squeeze 2%, and destructive items take a danger
  hover. `data-rdk-texture='grain'` and `data-rdk-gradient='accent-soft|neutral-soft'` join the shared
  surface utilities.
  
  The icon set now exports from the package root, and includes `IconCopy`.
- 384501b: Selected and disabled states read as states instead of tints:
  
  - A `ToggleButtonGroup` is a track (`bg-inset`, 2px inset) with the selected segment on `bg-surface`
    plus the surface elevation, so a segmented control is legible at a glance. Buttons gained
    `--rdk-button-shadow` for that lift.
  - Untoned tags use `tone.neutral.border-quiet`, matching their toned siblings in the same row.
  - Disabled controls render at 65% instead of 50% opacity, which keeps the label above 4.5:1 while the
    mark stays muted.
  - `space.field-gap` is 8px (was 6), the same step as `control-y`.
- 0ef6dea: Four background roles instead of two: `--rdk-color-bg-canvas`, `-surface`, `-raised` and `-sunken`,
  resolved per scheme at build time (light 2/1/1/3, dark 1/2/3/1). Dialogs, sheets, popovers, menus,
  toasts, selects and combo boxes move to `-raised`; table headers to `-sunken`; the page is the canvas
  and cards are surfaces. Previously canvas and surface held one value, so hierarchy could only come
  from borders. See ADR 0009.
- a658644: Subtle colour surfaces get their own ink: `--rdk-tone-<x>-on-subtle` (ramp step 10) and
  `--rdk-tone-<x>-border-quiet` (step 7). Tags and banners now use them, so a chip reads as tinted
  rather than as near-black text inside a pale box with a loud border. `tone.text` (step 11) stays the
  role for coloured text on the canvas — links, selected rows, validation messages — where 6:1+ on a
  light background is the point. Contrast on the subtle fill: 4.9–5.4:1 for the new ink, 2.0:1 for the
  quiet border, which is decorative and never marks a control boundary.
- ca802e8: Typography: three orchestrated families and a real text-colour scale.
  
  - **`@patricktabar/redrick-fonts` (new).** Self-hosted variable fonts with their OFL licences: Inter for
    UI, Source Serif 4 for prose, JetBrains Mono for identifiers. Import `inter.css`, `serif.css`,
    `mono.css`; the token stack falls back to system fonts when they are absent.
  - **Headings and display roles are now 600** (`ui` profile), so a page title anchors the hierarchy
    instead of just being large.
  - **Text colour has importance levels and tone accents.** `fg-default` / `fg-muted` / `fg-subtle` cover
    primary, secondary and tertiary text, and `fg-accent`, `fg-success`, `fg-warning`, `fg-danger` carry
    meaning. `TextTone` gains `success` and `warning`.
  - **`Text` accepts `family='sans' | 'serif' | 'mono'`**, so prose, UI copy and identifiers share one
    component. `strong` inside text is 600 rather than 700, and body roles use `text-wrap: pretty` to
    avoid widows.

### Patch Changes

- d8eafe5: Two defects found by composing the families into a real screen (`apps/example`):
  
  - **Dialog backdrop was invisible.** `dialog.css` read `--rdk-color-overlay`, which no token file ever
    emitted, so the overlay computed to `rgba(0,0,0,0)`. There is now a semantic `color.overlay` token
    (40% of `neutral-12`, 60% of `neutral-1` in the dark preset), exposed on the component as the
    documented `--rdk-dialog__overlay` variable.
  - **Single-line controls disagreed on height.** Text field, number field and search field were 32px
    while select, combo box and date field hardcoded 36px. All of them now read the new
    `--rdk-space-control-height` token (32px at the default scale), so a form's controls share one height.
- 5bc8702: `@patricktabar/redrick-tokens/density.css` ships three density levels — `compact`, `comfortable`,
  `spacious` — as `data-rdk-density` rules that set `--rdk-scale-space` (28px, 32px and 36px controls).
  The rules are unlayered so a theme preset cannot pin the scale back to 1, and they leave type size and
  radii alone. The layer order in `redrick-react/styles.css` now names `rdk.density` for consumers who
  place it inside a layer of their own.
- 142ed90: Single-line controls share one inline padding and one height: text, search, number, select, combo,
  date and token fields now read `--rdk-space-control-x`, and the token field's hardcoded 36px box is
  `--rdk-space-control-height` like every other control. Text areas follow the same inline padding.
- f4974b3: Focus is visible again inside grouped fields. Search, combo box, number field, date field and token
  field drew their ring from `[data-focus-within]`, which React Aria 1.22 does not emit on those
  wrappers — keyboard focus inside them had no indicator. The selectors now match `:focus-within` as
  well, so the ring appears whether or not the data attribute is there.
  
  Sheet and toast close buttons and menu items also gained explicit `:focus-visible` rings, and the
  date-range-picker carries the date-picker trigger rule it was missing because it never imports that
  stylesheet.
- f7f9f77: Three defects the sizes grid surfaced:
  
  - `RadioGroup` never forwarded its size to the options, so a group asked for `sm` or `lg` rendered
    `md` boxes. `Radio` now inherits from the group and may still override it.
  - The search field had no `lg` rule and silently fell back to `md`; the whole control ladder is now
    28 / 32 / 40 like every other single-line field.
  - `NumberField.Increment` and `NumberField.Decrement` were the same component with no `slot`, so
    rendering a number field threw "a slot prop is required".
- ba55353: Three more defects found by the component gallery in `apps/example`:
  
  - **Slider thumbs floated 8px above the track.** Redrick's `translate: -50% -50%` was applied on top of
    the `transform: translate(-50%,-50%)` React Aria already writes inline, doubling the offset. The
    component no longer declares its own translate; the thumb sits centred on the track.
  - **Off switches had no visible boundary.** The track fill is `bg-inset`, roughly 1.1:1 against a card,
    below the 3:1 WCAG 1.4.11 requires for a control indicator. The track now carries an inset ring from
    `--rdk-color-border-default` (overridable as `--rdk-switch-track-border`), like every other control.
  - **Search fields were a fixed 240px and clipped their placeholder.** The field is now block-level and
    fluid with the old value as a minimum, matching how every other single-line control fills a form.
- 370f851: `TagGroup.Tag`, `ListBox.Item` and `GridList.Item` now default `textValue` to their string children.
  Redrick wraps labels in a span, so React Aria saw non-plain children and warned that type-to-select
  was unsupported on every plain-text item. Consumers no longer need to repeat the label in `textValue`;
  pass it explicitly only for rich children.
- Updated dependencies [7027a05]
- Updated dependencies [d8eafe5]
- Updated dependencies [54784fb]
- Updated dependencies [5bc8702]
- Updated dependencies [bb7d752]
- Updated dependencies [ee8e5af]
- Updated dependencies [057359c]
- Updated dependencies [df9a482]
- Updated dependencies [2973463]
- Updated dependencies [e8e1cbd]
- Updated dependencies [384501b]
- Updated dependencies [c750698]
- Updated dependencies [0ef6dea]
- Updated dependencies [a658644]
- Updated dependencies [ca802e8]
  - @patricktabar/redrick-tokens@0.2.0
