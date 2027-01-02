# @patricktabar/redrick-react

## 0.37.0

### Minor Changes

- 2a123ef: Adds the `ActionOverlay` family: a wrapper that reveals an action toolbar over media, avatars, tiles, cards and attachments on hover and `:focus-within`, and keeps it visible on coarse pointers. Parts: `Root` and `Actions` (a React Aria `Toolbar`). Shape options are `rounded`, `pill` and `square`, with a `transparent` option that drops the scrim; hidden actions use `visibility: hidden` so they leave the tab order, the wrapper is focusable by default (opt out with `focusable={false}`), and the overlay leaves the child's own link or menu operable underneath as the alternative path.
- 66ec7cd: Adds `onRetry` to `Attachment`: an `error` row now renders a retry button named `Retry <file>` beside `Remove <file>`, and while the retry uploads the same button becomes `Cancel uploading <file>` so keyboard focus stays in place. Documents the queue recipe — `DropZone` / `FileTrigger` feeding a list of `Attachment` rows with mixed states, progress, retry and removal — with a `Queue` story and an `attachment` test file.
- df1e837: Avatar: `gradient` variant and `Avatar.Generated`, the deterministic Conway glyph (seed + pattern, frozen generator version, optional initials).
- fd21efd: `Badge` takes a leading `icon` and a `dot` shorthand: a decorative glyph or a tone-coloured status dot before the label (both `aria-hidden`; `icon` wins when both are passed). The dot follows the badge's ink, so solid emphasis gets an on-solid dot. Adds the `rdk-badge__icon` and `rdk-badge__dot` parts; no change to tone, emphasis or size.
- 91930ac: Adds the `Block` family: a sortable block wrapper with a left gutter (`+` add below and a grip), a
  `Sortable` primitive with pointer drag, an explicit drop line and keyboard reorder (Move up/Move down
  menu items plus Ctrl/Cmd + Arrow), list semantics and a live announcement. The grip opens a `Menu`
  whose Turn into is a `Menu.Submenu`; changing type preserves the block's id, DOM node and content.
  Composes with `Editable` for text; gutter reveals on hover, `:focus-within`, open menu and
  `pointer: coarse`. Parts: `Root`, `Gutter`, `Add`, `Handle`, `Content`, `DropIndicator`, `List`,
  `Live`.
- 3f349df: `ProgressBar` gains `shape: 'linear' | 'circular'` (default `linear`): the ring draws determinate progress with an SVG circle, an optional value label inside the ring, and a chasing-arc indeterminate mode. Sizes now span `xs` / `sm` / `md` / `lg` for both shapes, with token-driven `--rdk-progress-size` and `--rdk-progress-stroke`; the ring animation stops under `prefers-reduced-motion: reduce`. The root keeps the `progressbar` role and value semantics, and indeterminate rings omit `aria-valuenow`.
- 0882356: Multiple `ComboBox` follows the multiple `Select` model: `ComboBox.Tags` is a separate part (place it inside `ComboBox.Group`, outside it, or omit it for dropdown-only selection), and `ComboBox.Group` no longer renders tags itself. The multiple popover closes on Escape (focus returns to the input), outside pointer down, focus moving into a dialog/overlay, and opening another multi Select or ComboBox closes the previous one.
- 4321adc: Adds the `CommandMenu` family: a caret-anchored slash command menu for text fields, with a configurable trigger, grouped items, fuzzy filtering on label/keywords/description, collision-aware placement, keyboard navigation (ArrowUp/Down, Enter, Escape, Tab), and insertion that strips the trigger and query. Parts: `Root`, `Editor`, `Popover`, `List`, `Empty`.
- 4d589fb: Adds `Menu.ContextTrigger`: a right-click target wrapper that opens the existing `Menu` at the pointer, also on `Shift+F10`, the `ContextMenu` key and platform touch long press. The target is a focus stop by default; Escape and outside clicks dismiss the menu and focus returns to the target. Items, sections, submenus, disabled and destructive states, dismissal and keyboard navigation reuse `Menu` unchanged. `Menu.Trigger` and the rest of the `Menu` API are untouched.
- c82aebc: Adds the `DateTimePicker` family: one field for date and time, single or range, built on the React Aria `DatePicker` / `DateRangePicker` primitives already behind `DatePicker` and `TimeField`. Parts: `Root`, `Label`, `Group`, `Input`, `StartInput`, `Separator`, `EndInput`, `Segment`, `Button`, `Popover`, `Description`, `Error`. Supports `selectionMode='single' | 'range'`, `hourCycle` 12/24, `granularity='hour' | 'minute' | 'second'` for optional seconds, keyboard-editable segments, validation/helper/error text and the control size ladder.
- e084563: `Disclosure.Actions` adds a header action slot inside `Disclosure.Heading`, beside the trigger. Actions are siblings of the trigger, not nested in it: pressing them (pointer or keyboard) never expands or collapses the section, and they keep their own tab stops. Existing `Disclosure` and `Disclosure.Group` APIs and stories are unchanged. Bright/dimmed header appearances are not a Disclosure prop — use the existing `variant` for the header surface and the action component's own emphasis for the control.
- f11d817: Every filled field control now carries the shared sheen (`data-rdk-sheen='true'`): plain TextField control, TextArea, DateField, TimeField, NumberField, SearchField, TagsInput, TokenField, PinInput, DatePicker, DateRangePicker, ColorPicker, PromptInput, CodeEditor, and the Select/ComboBox/SelectPanel triggers and groups, with one sheen inside groups.
  
  Single-line field families take `shape: 'rounded' | 'pill'` (default `rounded`) and `surface: 'solid' | 'glass'` (default `solid`): SearchField, TextField, Select/ComboBox triggers, NumberField, DateField, TimeField and PromptInput; TextArea and CodeEditor are unaffected. `shape` travels to the clear button and addons but not tags/chips. Glass uses the existing glass trio and `--rdk-blur-surface` with the solid `--rdk-color-bg-surface` fallback under `@supports not (backdrop-filter: blur(1px))`, keeps solid ink and a visible focus ring, and publishes `data-shape` / `data-surface` on the field root plus `data-rdk-field-glass` on the painted control.
- 0742b91: Adds the `Filter` family: a type-driven, Notion-style filter builder that emits structured `{ combinator, rules }` data without evaluating it. Parts: `Root`, `Group`, `Rule`, `Field`, `Operator`, `Value`, `Combinator`, `AddRule`, `RemoveRule`, `Bar`, `Pills`, `Pill` and `Builder`. `FILTER_OPERATORS` maps field type to operators and `FILTER_VALUE_EDITORS` maps it to the existing Redrick control (`TextField`, `NumberField`, `DatePicker`/`DateRangePicker`, `Select`, `SelectPanel`, `Checkbox`). Changing a field resets its operator and value; `between` renders range editors; AND/OR appears only when a group holds more than one rule. The bar renders removable active pills whose popover edits field/operator/value live, and `+ Filter` opens a single-rule builder that commits on the first change.
- 63a08d2: Adds the `PropertyGrid` family: typed key/value rows that read-to-edit in place, composed from `DescriptionList`, `Editable`, `SelectPanel`, `Badge`, `DatePicker` and `Calendar`. Parts: `Root`, `Row`; editors: text, select, multi-select, date and relation. The value and editor share one grid cell so the row does not shift; Enter/blur commit, Escape reverts, and focus returns to the value. Read-only, disabled and empty states are supported, with an `aria-label` per row. Also lets `Editable.Input` forward an `aria-label` passed by the caller instead of clearing it.
- 79ed4a0: Multiple `Select` becomes a parts model: `Select.Tags` (the removable selected tags) and `Select.Field` (one bordered/focus-ring surface for chips + borderless trigger) are independent parts, so the consumer can place tags inside the field, above/below it, or omit them to show the selection only in the dropdown. `Select.Trigger` no longer renders tags itself. The multiple popover now closes on Escape (focus returns to the trigger), on an outside pointer down, when focus moves into a dialog/overlay, and opening another multiple Select closes the previous one. Tag remove buttons follow the tag height ladder (`--rdk-close-size` 18/16/22px for default/sm/lg) instead of the 20px CloseButton spilling past a 20px sm tag.
- 7c21b22: Adds the `SelectPanel` family: a button that opens a searchable selection panel with sections, an optional Selected group, rich rows (leading, description, trailing meta), checkboxes for multiple selection and a tick for single. Parts: `Root`, `Label`, `Trigger`, `Popover`, `Search`, `List`, `Footer`. Escape/outside/focus/dialog dismissal and exclusivity are shared with the multiple Select/ComboBox rules.
- 1bc9bce: Adds the `SidePeek` family: a non-modal resizable right-side detail peek over the current view with a header side/center/full mode switch. Side mode is a labelled non-modal dialog (no focus trap, Escape closes and restores focus to the trigger, outside pointer down leaves it open); center mode composes `Dialog`, full mode composes `Page`, and the narrow-screen fallback composes a modal `Sheet`. The left edge is a keyboard-and-pointer `separator` sharing `SplitView`'s behaviour (`ArrowLeft`/`ArrowRight` 2%, Shift 10%, Home/End, double-click reset, `aria-valuenow` in percent). Switching mode preserves the active item and content scroll position. Parts: `Root`, `Trigger`, `Panel`, `ModeSwitch`; `useSidePeek` exposes the active item, mode and scroll-preserving actions.
- 545f539: `Text` and `Heading` take `tone='support'`: the secondary ink between `default` and `muted`, mapped to `--rdk-color-fg-label` (the family's support colour). It is an ink tone only — components with semantic fills (Button, Badge, Status, Tag…) do not take it. Measured ≥4.5:1 on canvas, surface, raised and sunken in both schemes across every preset (lowest 4.67:1).

### Patch Changes

- 292cbe4: Composition pilots for the operational dashboard and search/results archetypes, with reference stories and docs pages. `ActionOverlay.Root` and `PropertyGrid.Root` are now non-enumerable aliases so Storybook's public-name walk can traverse the export graph without overflowing; `search_docs` indexes the pattern pages in `content/docs/patterns`.
- 1475b84: PropertyGrid date editor chrome labels come from a `labels` prop instead of English literals, so the grid can be localised.
- 26d287c: SelectPanel section headers take the label role (`--rdk-color-fg-label`) and the test helper uses `Key`; no visual change beyond the label ink.
- 9c9d76d: TextArea's scrollbar track is now transparent (`--rdk-scrollbar-track: rgb(0 0 0 / 0)`), so the scrollbar no longer paints an opaque rectangle over the field's rounded border. `scrollbar-color` covers Firefox/Chromium; WebKit gets the same track, corner and pill thumb through `::-webkit-scrollbar-*`.
- @patricktabar/redrick-tokens@0.37.0

## 0.36.0

### Minor Changes

- dd4a532: Catalogue discoverability: aliases, when-to-use, ranked search, suggestions and the CLI `init` fix.
  
  - Every family in the registry now carries 2–5 search aliases and a `whenToUse` line contrasting it with its nearest neighbour; `list_families` returns the aliases and `get_family` returns both.
  - `search_docs` adds family id/name/alias hits and ranks them above page sections, so "tabs navigation links" reaches `tabs-nav`.
  - `get_family` and `get_docs` unknown-family errors include `didYouMean` with the closest ids.
  - `@patricktabar/redrick-react/README.md` points at `@patricktabar/redrick-agents` and the MCP tools/resources from the first lines.
  - `@patricktabar/redrick-agents` CLI: `init` is recognised as the subcommand instead of being used as the target directory, and a missing target folder is created.

### Patch Changes

- c72e743: Checkbox and Radio take the 44 px touch floor on a coarse pointer.
  
  Under `@media (pointer: coarse)` the family root (the clickable label) gets `min-block-size` and `min-inline-size` from `--rdk-space-touch-floor`, with the box/circle centred and its 14/16/20 px size unchanged. Desktop is untouched; a touch table row or short radio label can grow to 44 px, which is the floor documented in the Accessibility guide.
- @patricktabar/redrick-tokens@0.36.0

## 0.35.0

### Minor Changes

- d237526: Catalogue `devtools` as a family and export its stylesheet.
  
  `RedrickDevTools` is now a registry family like every component family: `list_families`, `get_family` and
  `get_docs` resolve it, the docs page `content/docs/components/devtools.md` ships with the MCP server, and
  `@patricktabar/redrick-react/devtools/styles.css` is an exported entry point so the catalogue's import
  specifier resolves. The MCP tests guard that every exported family (`tabs-nav` and `devtools` included)
  is catalogued.

### Patch Changes

- @patricktabar/redrick-tokens@0.35.0

## 0.34.0

### Minor Changes

- 21f88d3: `DateRangePicker.Separator` part and `Button`/`ToggleButton` `align` prop.
  
  - `DateRangePicker.Separator` renders the en dash between the two inputs as a documented part (`data-rdk-part="rdk-daterange__separator"`), defaulting to `–`; `--rdk-daterange__separator` overrides its colour (docs and story now use the part instead of a raw class).
  - `Button` and `ToggleButton` accept `align?: 'start' | 'center'` (default `center`), setting `data-align` and aligning icon and label at the start for block buttons and menu triggers without an app-side CSS override.
- e3d4b91: `Icon` family: documented sizes, tones and inks for glyphs.
  
  `@patricktabar/redrick-react/icon` exports `Icon`, which wraps a glyph with the role size (`sm|md|lg|xl` from `--rdk-icon-size-*`), a separate semantic `tone` (`neutral|accent|danger|success|warning`) and ink role (`inherit|muted|subtle`, default `inherit` = 85% of currentColor), plus an optional `label` for non-decorative icons. The `rdk-icon` class is now a documented part instead of something apps write by hand; listed in the registry and MCP docs.

### Patch Changes

- f13894c: Register the Icon family as tested and keep the registry, focus-marker coverage, inventory snapshot and size budgets in step with it.
- @patricktabar/redrick-tokens@0.34.0

## 0.33.2

### Patch Changes

- d10e0f6: Devtools A11y panel: `axe-core` is a regular dependency.
  
  The devtools dynamically imported `axe-core`, which was only a devDependency of the package: in an app that installed only `redrick-react` the import failed and the A11y panel silently showed `N/A` (and Next warned `Can't resolve 'axe-core'`). It is now declared in `dependencies`, so the panel works without a separate install.
- @patricktabar/redrick-tokens@0.33.2

## 0.33.1

### Patch Changes

- 888473f: Devtools final layout and overlay scrollbar polish.
  
  Devtools: identity is the `Tile` component with a support-coloured `ELEMENT` eyebrow, status and alignment sentence on one row above the progress bar (`Standard component` in success green when clean), tabs + table in one `Tile` with standard full-width tabs at size md and the table in the panel, tab notes below the tile, last column aligned to its header, overlay bar inset above the rounded corner and shown on hover. `Table`/`DataTable` overlay bars hide until hover (`autoHide='leave'`); the overlay thumb is translucent; enclosed `Tabs` follow the theme control radius.
- @patricktabar/redrick-tokens@0.33.1

## 0.33.0

### Minor Changes

- 4184fdf: Toast announcements, labels and offset are configurable; `NavTabs.Link` can render a framework link.
  
  - `ToastContent.role` (`'alert' | 'status'`): the toast root is `role="status"` for neutral/accent/success/info and `role="alertdialog"` for danger/warning, and the content carries the same `alert`/`status` role — a success toast no longer interrupts as an alert.
  - `Toast` props `dismissLabel` (default `Dismiss`), `moreLabel` (string or `(count) => string`, default `+N more`) and `offset` (CSS length, sets `--rdk-toast-offset`, default `--rdk-space-400`).
  - `NavTabs.Link` accepts `render`: the callback receives the tab props (`className`, `aria-current`, `data-rdk-part`, `data-rdk-focus`, rest props, `children`) and returns the link element (e.g. `next/link`), staying server-safe.
- 43f4216: The Redrick DevTools inspector: hover highlights a component, click pins it, and the panel reads its tokens, overrides, states, box and accessibility.
  
  - **Panel** — `FloatingPanel` on glass (500px) over an aurora wash with a dot texture; header with the octopus curl, the bicolor wordmark and the version; element tile with `ELEMENT`, the component name, the pin glyph, a `Status` for the override count and the tag line; an alignment `ProgressBar` (`100 × OK / total`, success at 100, warning below, danger under 50); the standard `Tabs` (enclosed, small, full width) `Tokens | States | A11y | Box` with subtle count badges; a `Keyboard` footer for the platform (`Ctrl Alt Shift D` / `⌘ ⌥ ⇧ D`).
  - **Readings** — Tokens (`Property · Token / Value · Source`, ✓/⚠, `STYLE` / `CLASS` overrides), States (`data-*` / `aria-*`), Box (size, margin, padding, border, box-sizing), A11y (role, name, focusability, label association, contrast with WCAG level from `axe-core` loaded on demand).
  - **Activation** — in production the tool turns on with `?rdkDevTools=1` (no storage); the shortcut adds and removes the parameter; `force` stays for Storybook and docs. Default shortcut is now `Ctrl+Alt+Shift+D` (on macOS `⌘⌥⇧D`).
  - Adds `axe-core` as a dependency of `@patricktabar/redrick-react` (imported dynamically only when the inspector opens).
- 7c9550e: Scrollable Table with a fixed header, and a scroll bar that can stay on screen.
  
  - `Table.Root` takes `maxHeight` (any CSS length). The wrapper becomes an overlay scroll area on both axes (`data-scroll='y'`) and the header columns stick to the top of the scrollport, so body rows scroll under a fixed header with its bottom rule kept.
  - `ScrollArea` takes `autoHide` (`leave` default, `never`, `scroll`, `move`) to choose when the overlay bar hides; `never` keeps it visible.
  - `FloatingPanel` header no longer draws a focus ring — it is the drag handle, focusable for arrow-key moving but never outlined.

### Patch Changes

- 28c5613: The devtools tables are the real `Table` component, and `ScrollArea variant='overlay'` scrolls on both axes.
  
  - The devtools Tokens / States / A11y / Box tables were custom divs without `data-rdk-part`. They now render `Table.Root` with `maxHeight='100%'`, so they are a real `<table role="grid" data-rdk-part="table">` with the sticky header, the overlay scrollbar and the note under the table; the compact typography lives in devtools overrides.
  - `ScrollArea` with `orientation='both'` passed `overflow: hidden` on both axes to OverlayScrollbars (`both` matched neither branch), so an overlay area on both axes could not scroll. Fixed.
- 3881d66: Every field control resets the native widget appearance, so a TextField no longer shows the browser's inset shadow on its fill.
  
  `appearance: auto` lets Safari and Firefox draw their own `<input>` bezel — an inset shadow on the field background — even when the border and background come from the tokens. A Select trigger is a `<button>` and was already flat, so the TextField looked shadowed next to it; Chromium hides the difference. `base.css` now sets `appearance: none` once for every field control: text field (control, group, multiline), select trigger, combobox, number, date, time, datepicker, search, pin, prompt, tags input, token field, editable, colour picker. The field surface is the same in every browser and every family.
- 7c9550e: FloatingPanel keeps its header inside the window: dragging, resizing or growing content can no longer push the only handle off screen.
  
  The header can never leave the window top or bottom — the body may hang below the bottom edge when the window is shorter than the panel — and horizontally the panel may hang past an edge by `edgeThreshold` pixels (a new prop, 100 by default). The clamp is re-applied on window resize and when the panel itself changes size (ResizeObserver), not only while dragging.
- 1c051a6: The glow effect is a vertical gradient that follows the element's shape.
  
  `data-rdk-fx="glow"` painted a `radial-gradient(closest-side)` in the band outside the element: in a non-square box that is an ellipse, so the light peaked at the middle of the sides and missed the corners and the halo read as an oval lying under the card. It is now a top-to-bottom `linear-gradient` — constant across the inline axis — masked to the same band, so the halo follows the element's own rounded rectangle: brightest above, gone by the middle, the same on both sides, and subtle (45% of `--rdk-fx-color` at the top, blurred at 1.25× `--rdk-fx-blur`). The pseudo sits behind the element's fill (`z-index: -1`) so the blur no longer tints the top edge of an opaque surface.
  
  Put the attribute on the rounded surface itself: the halo inherits its `border-radius`. The Effects story now does that in both the overview and the in-context card.
- ed1507c: The overlay ScrollArea bar is visible again, and the devtools table header keeps its top border.
  
  - `ScrollArea variant='overlay'` passed `theme: 'rdk'` to OverlayScrollbars, which takes the class name itself: no `os-theme-rdk` class matched, and even with it the theme variables sat inside `@layer rdk.components` while the library ships its `.os-scrollbar { --os-size: 0 }` defaults unlayered. The theme now passes `os-theme-rdk` and its variables live in an unlayered `.rdk-scroll-area--overlay .os-scrollbar.os-theme-rdk` rule, so the bar is 8px wide and themed (e2e pins the width).
  - The devtools table header carries its own `border-block-start`: the table's outside `box-shadow` frame is clipped where the table's top edge meets the scrollport, which read as a missing top border.
- 6547bba: The Tabs overflow trigger takes the 44px touch floor on coarse pointers.
  
  `.rdk-tabs__more` (the «Altre» / More button) was sized only by its padding and label-lg font — about 28px tall — while the tabs beside it had been lifted to the 44px floor by the consumer's app (ask-franco#1377). Under `(pointer: coarse)` in `tabs.css`, both `.rdk-tabs__tab` and `.rdk-tabs__more` now take `min-block-size: var(--rdk-space-touch-floor)` (the More trigger also `min-inline-size`), centred explicitly because a block tab pins its text to the top once the box grows past the line. A CSS-contract test pins the block and an e2e measures the rendered boxes under `hasTouch`.
- @patricktabar/redrick-tokens@0.33.0

## 0.32.1

### Patch Changes

- bd2f764: The brand assets live in one folder, and every surface uses them.
  
  - `brand/`: lockup (colour, dark, mono, white), wordmark (same four), mark (engraving, ink, white, and the tentacle **curl** for small sizes), the sheet, and a README with colours, rules and where each file is used.
  - The mark's small cut is the curl (`octopus-curl*.png`), not the head: the spiral and its suckers read at 24px and below; the head read as a grey lump.
  - Storybook manager and home, the docs navbar (lockup), the home headline (wordmark), the favicon (curl) and social image (sheet), the theme studio topbar (wordmark), and the devtools launcher (curl) all point at `brand/`; the duplicate `octopus.png` copies under `apps/*/static/img` are gone.
  - The Brand page (`content/docs/foundations/brand.md`) documents the files and the rules, served by the site, Storybook and the docs corpus.
- @patricktabar/redrick-tokens@0.32.1

## 0.32.0

### Minor Changes

- 50f085c: `<RedrickDevTools/>` — the development window: launcher, glass floating panel, segmented tabs, overlay scroll.
  
  - Mount once at the app root: renders its children untouched and adds a glass launcher disc (octopus head mark) in the corner that opens a `FloatingPanel` on glass (`surface='glass'`). The panel body is a `ScrollArea variant='overlay'`, so the bar sits above the content instead of moving the layout.
  - Structure: identity tile (octopus detail behind the text), opaque segmented tabs (`Tokens | States | Box | A11y`) and the active pane — panes are empty states until the inspector lands.
  - Gate: in a production build the component returns its children only; `force` renders it anyway (staging, QA, docs). Props: `defaultOpen`, `shortcut` (`Ctrl+Shift+D`, parsed by `parseShortcut`), `tokenPrefix` (`--rdk-`), `themes`, `force`, `hideBanner`, `className`.
  - `console.info` on mount: one line saying the tool is mounted and the chord that toggles it.
  - `data-rdk-devtools-root` marks the tool's own subtree; `highlightParts` and `outlineCustom` skip it (`data-rdk-devtools` stays the overlay's attribute).
  - `FloatingPanel` gains `label`: the dialog's accessible name when `title` is not a plain string (the devtools title carries the version chip).
  - `build.mjs` copies png/svg assets from `src` next to the stylesheets, so the devtools octopus crops ship in `dist/devtools`.
- aebd4f6: Pattern: the reference SVG geometry for the textures, three new variants, and a grain that reads.
  
  - 15 of the 18 textures are now SVG masks carrying the reference patterns' own geometry (percent-encoded data URIs filled with `--rdk-pattern-ink`): `polka-dots`, `tiny-checkers`, `stripes`, `noise`, `texture`, `graph-paper`, `diagonal-lines`, `diagonal-stripes`, `squares`, `plus`, `hideout`, `hexagons`, `rain`, `bank-note`, `eyes`. `grid`, `dots` and `checkers` stay gradients. Each tile keeps its SVG's aspect at `size = 16px` (28×49 hexagons, 100×20 bank notes, 40×1 stripes).
  - New variants: `polka-dots`, `tiny-checkers`, `squares`.
  - `noise` was in the variant list with no CSS rule at all, so the surface rendered empty. It is now fractal noise — `feTurbulence` with `stitchTiles`, the red channel as alpha and a linear contrast boost — turned into a mask in the ink token: a grain that reads at any `size`, and, layered over a gradient with `mix-blend-mode: overlay` and a white or black ink, a grainy gradient.
  - `test/pattern.test.tsx`: every variant has a rule that draws something, the grain uses `feTurbulence`, every mask data URI is a standalone SVG with its namespace and a tile box, and each masked variant keeps its SVG aspect.
  - Registry: `pattern` is tested; inventory snapshot `0.32.0` (106 families, 68 tested, 38 built).
  - Docs: eighteen variants, the grain and grainy-gradient recipe, `GrainOnGradient` story.
- 21fd24f: Select: the invalid state reaches the trigger, and `Select.Error` carries the message.
  
  - `isInvalid` on `Select.Root` now puts `aria-invalid="true"` and `data-invalid="true"` on the trigger, the way `TextField.Control` gets them. React Aria puts `data-invalid` on the root only and its `Button` drops `aria-invalid` in `filterDOMProps`; the trigger reads the state from `SelectContext` and writes both attributes on the node.
  - `select.css` paints `.rdk-select__trigger[data-invalid]` with `--rdk-tone-danger-border` — the same rule `text-field.css` applies to `.rdk-field__control` — placed after the focus rule so an invalid trigger keeps the danger border while focused.
  - New `Select.Error` part: React Aria's `FieldError` in the single root (renders only while invalid; the Select adds its id to the trigger's `aria-describedby`), and the same role by hand in the `selectionMode='multiple'` root, which now accepts `isInvalid` too. The message is `body-sm` at the body-sm line height in `--rdk-color-fg-danger`, no margin — the shared field role.
  - Docs: `Select.Error` in the anatomy table, an "Invalid" section, and an `Invalid` story.

### Patch Changes

- 8cd1ca8: The console watermark prints with `console.info`, not `console.log`.
  
  `printBanner` wrote through `target.log`; the watermark is a notice, so it now goes to `info` (and `BannerOptions.target` is `Pick<Console, 'info'>`). A console filter that hides verbose logs still shows it.
- @patricktabar/redrick-tokens@0.32.0

## 0.31.0

### Minor Changes

- e7996b6: Button: the gradient fill is a glass capsule.
  
  `emphasis='gradient'` now reads as the inset capsule of the reference: the tone at step 9 under a hair
  of black at the top, a bright rim mixed from the same step (`color-mix(in oklab, mid 45%, white)`), a
  glow inside the bottom edge, and a breath of the neighbouring family at the top right. The three-family
  idea stays — accent into info, danger into warning, success into info, warning into danger, neutral into
  a lighter neutral — but now the families read as depth instead of two corners.
  
  Ink flips by scheme (`--rdk-gradient-on` is `neutral-1`). Measured on the rendered sheet at 2×, white on
  the capsule floor never drops below 6.3:1 (accent 6.83, neutral 6.34, danger 10.79); dark-scheme ink
  clears 5.5:1 on every tone. Step 9 stays the ceiling for a light stop.
- 4ef95f2: `status` now says what a family **is**: `built` (it exports parts) or `tested` (it also has its own
  `packages/redrick-react/test/<id>.test.tsx`). The old vocabulary (`planned` / `styled`) is gone — a
  family with no documented CSS variables was reading as "not built", so 52 of 106 families looked like
  they did not exist.
  
  Documented CSS variables stay where they already were: `vars` on the family, `variables` in
  `get_family`. An empty list is a documentation statement, independent of status: `page` reports
  `status: 'built'` with `vars: []`, and the two fields disagreeing is the correct state.
  
  `plan_page` now blocks a slot only when **no family fills it** (`no family exists for this slot yet`);
  it no longer blocks a slot because its families are `planned`. A dashboard plan returns `Page.Header`
  unblocked. `list_families` describes and filters the new vocabulary (`built | tested`), and the
  coverage gate counts built/tested families instead of styled. A new inventory snapshot, `0.31.0.json`,
  records the 67 tested / 39 built split without rewriting the older snapshots; the loader picks the
  newest snapshot for diffs.
- 2a8d061: PromptInput: a `rows` prop for the starting height, and the send icon shares a centre line with the text.
  
  - `rows` (1 by default): the field opens that many lines tall and still grows to `maxRows`. `maxRows` never caps
    below `rows`.
  - `.rdk-prompt__textarea` padding 6px → 3px: one line is now 30px, the send button's height, so the arrow and
    the text sit on the same centre line. At 6px the button bottom-aligned 3px below the text line.
  - The height math accounts for the 6px total padding (`rows × 24 + 6`).
- 2a8d061: SearchField gains a visible `Label` part.
  
  `SearchField.Label` renders a label above the field in the same shape as `Select.Label` and
  `TextField.Label`, and RAC associates it with the searchbox (`htmlFor`/`id` plus `aria-labelledby`).
  `SearchField.Root` and `SearchField.Control` expose the compound form while the flat
  `<SearchField label='…' />` stays for dense toolbars; when a visible label is rendered it is the
  accessible name and the `label` prop does not shadow it. With neither, the input keeps the default
  name `Search`. The field stack takes `--rdk-space-field-gap` and the label carries the full label-md
  role, matching the other field families.
- 2a8d061: NavTabs: a server-safe navigation module in its own subpath.
  
  `@patricktabar/redrick-react/tabs-nav` exports `NavTabs.Root` and `NavTabs.Link`: a `<nav>` of real
  `<a href>` links for route switches, with no `role="tab"`, no `aria-controls` and no panel. The current
  link carries `aria-current="page"`, and the active underline is painted from that attribute in the shared
  `rdk-tabs__*` stylesheet, so the module has no `'use client'`, no hooks and no state — a Server Component
  can render it without promoting the page. It shares the `Tabs` bar geometry (horizon, gap, padding, sizes)
  through CSS rather than importing the client component. No overflow `moreLabel` in this cut.

### Patch Changes

- 2a8d061: AppShell: the title lines up with the sidebar trigger in the narrow header.
  
  The narrow layout's trigger floats at the header's 12px inset and is one control tall, so the header has to be
  exactly that tall or the trigger stops lining up. The title (an `h1` the consumer writes) was driving the row
  with its own line box — 48px at the inherited 1.5 — and its glyphs sat 14px below the trigger's centre. The
  header now pins `min-block-size` to the control height plus its padding, and a heading inside it drops its
  margin and sets `line-height: 1`. Measured: header 57px (56 + the border), heading box 32px, cap centre 27.5px
  against the trigger centre 28px — 0.5px apart, was 14px.
- a789af9: Badge: 8px of side padding instead of 6px, and 6px instead of 4px on `xs` and `2xs`.
  
  At 6px a side the label sat nearly against the pill's rounded ends (a 45px word in a 59px pill, 6px of
  padding and the 1px border). The matrix story also asked for `--rdk-space-250`, which is not in the scale
  (4 / 6 / 8 / 12 / 16 / 24 …), so its rows had no gap at all: they now use `--rdk-space-300` (12px), and the
  pills in a row sit 8px apart (`--rdk-space-200`). The same missing token was fixed in the agent, commit and
  message-scroller stories.
- 5cb9321: Button: an outline button hovers in its own tone.
  
  Its border is `--rdk-t-border` — the tone's — while the hover fill was `--rdk-color-bg-hover`, a neutral
  grey, so the two read as different materials. The hover is now `--rdk-t-subtle`: the same step the soft
  fill sits on, in the button's tone, no new token. Ghost keeps the neutral hover for now — its ink is the
  tone's, its fill is not.
- cf37cd9: Calendar: the day cells sit under their weekday initials again, and a range band stays continuous.
  
  `.rdk-calendar__cell` lands on the pressable `div` React Aria renders inside the `<td>` — not on the
  cell — while the `<td>` is the whole column. The 32px day square hugged the column's leading edge and
  the weekday initials drifted right of the days whenever the table was wider than seven cells; and a wide
  table opened a gap between the squares, which broke the range band painted by the cells into separate
  squares. The calendar now caps its own width at seven cells plus its padding, and the cell fills its
  column (`inline-size: 100%`) with the number centred on both axes. Measured at a 760px container: the
  calendar is 248px wide, header centre 53 / 85 / 117px equals cell centre 53 / 85 / 117px, cells 32px
  wide with a 0px gap between them.
- 882514b: Card: the header→body step is a fixed 12px.
  
  `.rdk-card__body` took its top padding from the inner-parts rhythm (`--rdk-space-150`, 6px; the
  `header + body` rule narrowed it to 4px), so a `Card.Header` title sat almost on top of its content and a
  consumer could not widen it without a rule of its own. The body now uses `--rdk-space-300` (12px) on the
  block start, with the bottom padding unchanged and the step independent of `--rdk-card-pad` — `padding="lg"`
  widens the card edges and leaves the title-to-body distance at 12px.
  
  Measured on the rendered DOM (header's last line box to body's first line box): title + paragraph 12px,
  title + form 12px, both also 12px with `padding="lg"`; the header carries no bottom padding. Tests in
  `css-contract` pin the rule and guard against a header + body override.
- e217ec8: Tooltip: the house caret is one ray of the star, softened — not the star.
  
  `arrow='star'` drew a five-point star under the bubble; it read as a badge glued to the tooltip rather
  than as a pointer. The caret is now a single ray of that star, fitted to the reference tail's silhouette
  (167 × 68 → 2.46 : 1, so 22 × 9), curves only: each side is a single cubic that leaves the bubble edge
  on a horizontal tangent, flares into the slope and runs tangent-continuous into the quadratic cap — no
  corner at the base and none where the side meets the point. Width profile against the reference:
  0.015 rms across the height.
  
  The arrow gap follows the ray's drawn height (9px instead of 19px for the 24px star box), so the point
  meets the trigger. `rounded` and `wedge` are unchanged.
- 2a8d061: CodeBlock: the Copy button's icon sits in the icon slot, so the button gap separates it from the label.
  
  The icon was passed as a child, which lands inside `.rdk-button__label` — a span that is not a flex container —
  so the icon and "Copy" touched. `startIcon` renders `.rdk-button__icon` beside `.rdk-button__label` inside
  `.rdk-button__content` (gap `--rdk-space-100`, 4px).
- 4a4cd0f: Content components measure their container, not the window.
  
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
- 2a8d061: CreditCard: a face that reads as an object — bigger chip in its own corner, two circles, contactless arcs, a
  hairline border with a lit rim.
  
  - The chip moved out of the top row into the trailing corner of the bottom row, above the two circles, and grew
    from 30 × 22 to 44 × 34 (13% of the card's width on the 340px card): a pad and two grooves, not a badge.
  - A hairline of the card's own ink (`color-mix`) with a lit top rim and a shaded bottom edge, so the slab has a
    thickness instead of a flat fill.
  - Two overlapping circles in the card's ink — a network mark that never claims a brand's colours.
  - A contactless mark (three arcs) in the trailing corner of the top row.
- 83c3b2a: Dialog: the corner close button sits at the top beside the title on a `dividers` panel.
  
  `.rdk-dialog__panel[data-dividers='true'] > :not(.rdk-dialog__header, .rdk-dialog__footer)` gave every
  other child `margin-block: var(--rdk-space-300)` — including the absolutely positioned corner X, which
  then landed 12px below the title it sits beside (29px from the panel's top instead of 17px). The close
  button is excluded from the dividers' rhythm; measured on the rendered panel: title box top 17px, close
  button top 17px.
- 18950a8: Editable: the submit and cancel controls are square icon buttons.
  
  `Editable.Submit` and `Editable.Cancel` were two text buttons of different widths ("Save" / "Cancel").
  They are now a matching pair of square icon buttons — a check and a cross — sized from the control
  ladder (24 / 28 / 32px with `size` sm / md / lg). The words stay as the accessible name: a string child
  (`<Editable.Submit>Save</Editable.Submit>`) or an `aria-label` names the button, the defaults are `Save`
  and `Cancel`, and a non-string child is still rendered as the content.
- 1aaea17: Field: one vertical rhythm for every field family.
  
  Seven of the ten field families stacked label, control and message with `--rdk-space-100` (4px) written by
  hand while the `.rdk-field` stack used `--rdk-space-field-gap` (8px), so two fields side by side in a form
  sat at different heights. select, combo-box, date-field, pin-input, tags-input, token-field and
  scroll-field now take the field-gap token, and their labels carry the full label-md role — line-height and
  letter-spacing included, which the `.rdk-field` label already had. Measured side by side: label top 22px
  in both, control top 46px and 32px tall in both, description top 102px in both.
  
  The message under a field is one typographic role in every family too: body-sm at the body-sm line
  height, margin 0, muted ink, with the error in `--rdk-color-fg-danger`. An invalid field turns its own
  hint to the danger ink (`[data-invalid]` on the field root), so a consumer does not need a second element
  to say what went wrong.
- 34ab3aa: Label typography is one contract per size role.
  
  Every `__label` rule declaring a `font-size` — 21 across the component sheets, in three roles — now takes its
  line-height, letter-spacing and font-weight from one shared class in `styles/base.css` that the part composes:
  `.rdk-label--md` for the form label (14 rules), `.rdk-label--sm` for a caption on a mark (6), and
  `.rdk-label--lg` for the dropzone label (1). The three properties are declared once per role instead of copied,
  so the hardcoded `font-weight: 500` and `600`, the two literal letter-spacings and the missing declarations on
  five labels are gone; every label gets the role's token line box and weight.
  
  `label-sm` and `label-lg` remain distinct roles, named as exceptions in the test. The test walks the
  stylesheets, enumerates the 21 rules and their roles from `font-size`, and fails on a literal weight, a missing
  declaration or a copy of the role properties in a component sheet. A mixed row of a TextField label and a
  Select label measures both labels at top 16px with the same 15.996px line box, 0.504px tracking and 500 weight.
- 2a8d061: Message: the avatar is centred on the name and time line instead of sitting 2px below it.
  
  The header is one 16px line (label-sm at 11px × 1.455); the picture was pinned to the top of the turn with a
  2px nudge, so a 32px avatar hung below the name. It is now shifted by half a line minus half of itself
  (`translate: 0 calc(line-height × font-size / 2 - 50%)`), whatever size the avatar is — and only when a header
  is rendered (`:has(.rdk-message__header)`), so a headerless turn keeps the picture at the content's top. The
  header itself centres name and time (`align-items: center`) and both carry the label-sm line height.
- baea99d: Select and ComboBox: give the multiple popovers the shared overlay surface and right-align the multiple
  ComboBox tick.
  
  The multiple popovers (`MultiSelectPopover` and `MultiComboBoxPopover`) now carry `rdk-popover` alongside their
  own class, so they get the same border, radius, raised background and overlay shadow as the single variants
  instead of painting transparent. The ComboBox item is a flex row, so the selected tick's `margin-inline-start:
  auto` pushes it to the trailing edge instead of sitting next to the label.
  
  Rich options are documented and shown in new Storybook examples: `Persona` inside `Select.Item` and
  `ComboBox.Item`, with `textValue` carrying the plain name so `Select.Value` and the ComboBox input show the
  name rather than the concatenated children. `Select.Value` now renders `selectedText` by default (falling back
  to the item's rendered children when no text value exists), plain-text `Select.Item`s derive a `textValue`, and
  the multiple ComboBox accepts `renderItem` for rich option content.
- f1c6b6c: Pagination: both step chevrons render at the same size.
  
  `IconChevronLeft` is now registered at `'sm'` beside `IconChevronDown` and `IconChevronRight`, and
  `Pagination` passes its own `size` prop to both step icons, so Prev and Next stay matched at `md`
  (16px) and `sm` (12px) instead of drifting when a default changes.
- 76e6453: ProgressBar: the `info` tone, the sixth tone the rest of the system carries.
  
  `PROGRESS_TONES` was `neutral | accent | success | warning | danger` while Badge carries `info` too, so a
  caller mapping a status tone onto a progress bar had to fall back to `accent`. `info` now fills with
  `--rdk-tone-info-solid`.
- 2a8d061: Schedule: the chip's tooltip is the system Tooltip, the dot stays on the first line when the chip wraps, and the
  now line stays above a hovered block.
  
  - Month and all-day chips and the event block were spans/divs carrying a native `title` attribute — the browser's
    own bubble, square and without the house caret. They are now React Aria `Button`s wrapped in `Tooltip.Trigger`
    with `Tooltip.Root` (400 ms delay, as the tooltip docs ask), so the value opens on hover and on keyboard focus
    in the system's tooltip. Button chrome is reset in CSS (`border: 0`, `font-family: inherit`, `text-align: start`).
  - `.rdk-schedule__chip-dot` is centred on the chip's first line (`align-self: flex-start; margin-block-start:
    calc(0.625em - 3px)`): on hover the chip goes two lines and `align-items: flex-start` left the dot at the top
    edge. Measured: dot centre 9.88px from the chip top = first-line centre 9.88px, in one line and in two.
  - `.rdk-schedule__now` z-index 2 → 7, above the hovered/selected block (z 6): hovering an appointment no longer
    hides the time line. Verified with the pointer over the block: `elementsFromPoint` on the line returns the
    now marker first.
- 2a8d061: Schedule header: the nav controls are one joined group, and the view switcher stands 16px from it.
  
  - `.rdk-schedule__nav` is the group now — a single hairline around prev / today / next, one seam between
    neighbours, outer corners at the control radius (the ActionButton group's mechanism) — instead of three
    separate bordered boxes with a 4px gap. Focus rings draw inside the button (`outline-offset: -2px`) because
    the group clips at its border.
  - `.rdk-schedule__nav` carries `margin-inline-end: var(--rdk-space-200)`, so the granularity switcher sits
    16px from the group (the header's 8px gap plus 8px). Measured in Chromium: nav→switch 16px, seam 1px,
    buttons 32 / 42.6 / 32px wide, group 34px tall.
- 2a8d061: ScrollArea: the scrollbar appears on hover.
  
  The default variant's thumb is transparent until the pointer or the keyboard is in the area (`:hover`, `:focus`,
  `:focus-within`), and shows its tinted colour then — the gutter keeps its width, so nothing reflows. The
  `::-webkit-scrollbar` rules carry the same reveal for Safari, which has no `scrollbar-color`. The overlay variant
  already revealed on hover (`autoHide: 'leave'`); the docs now describe both.
- c7099ae: Sheet: the overlay uses the same pale scrim as Dialog.
  
  `.rdk-sheet__overlay` painted `var(--rdk-color-overlay)` — a dark scrim (`color-mix(in oklab, #121010 40%,
  transparent)`) — under a `blur(8px)`, so a sheet greyed the page out to charcoal while a dialog over the same
  page used the pale relative-colour tint. It now declares the same scrim as Dialog:
  `hsl(from var(--rdk-color-fg-default) h 30% 95% / 0.62)`, with `--rdk-color-overlay` kept as the fallback for
  engines without relative colour. Both overlays compute to `color(srgb 0.965 0.935 0.935 / 0.62)` with the same
  blur; `css-contract.test.ts` asserts the two sheets carry the same scrim.
- 2a8d061: SpeechInput: the microphone is Lucide's `Mic` mark, not a capsule and an arc drawn in CSS.
  
  The drawn one was a 7×11 lozenge with a 5px arc under it and no stem: at 16px it read as a lozenge with a
  smile. `IconMic` joins the internal set (`makeIcon(Mic)`), the button renders it at `md` (16px) or `sm` (12px)
  for the small button, and the `.rdk-speech__mic::after` drawing is gone.
- 6ca74d1: Storybook docs pages no longer print their YAML front matter.
  
  Every prose file in `content/docs` starts with `--- title: … ---`, which the site parses and Storybook's
  `<Markdown>` does not: the docs page for Link opened on a literal `--- title: Link ---` paragraph. `DocPage`
  strips the front matter before it splits the prose on the canvas markers — 150 files checked, all strip clean.
- d9a09c5: Tabs: the enclosed variant no longer paints the sliding underline.
  
  `enclosed` marks the selected tab with its own pill, so rendering the indicator doubled the signal and its inline opacity write beat the stylesheet rule meant to hide it. `Tabs.List` now omits the indicator for `enclosed`; `line` and `soft` keep the sliding underline exactly as before. The list divider is already cleared on the filled variants, so no stray line remains.
- 0c0bc09: Timeline: the time, the dot and the title share one line.
  
  Each column carried its own `line-height: normal` and the dot its own 6px offset, so the three centres landed
  at 8.6px, 11px and 7.2px from the top of the row. The time and the title now take their role's line height
  (label-sm at 11px and label-md at 12px both come to 16px in the type scale) and the dot is centred in that
  line box (`margin-block-start: calc((line-height × font-size − 10px) / 2)`). Measured: time centre 37.5px,
  dot centre 37.98px, title centre 37.0px.
- 8d8e5e2: Tooltip: the `arrow` prop is documented — its three shapes, the default and the gap each one leaves.
  
  `star` (default) is one softened ray of the star, 22 × 9; `rounded` is the rotated square; `wedge` is the
  small triangular pointer. The gaps are 9px, 9px and 5px, the drawn height of each shape.
- @patricktabar/redrick-tokens@0.31.0

## 0.30.0

### Minor Changes

- d12d5bd: Button: the soft fill keeps its hue, and the gradient travels between families.
  
  `soft` darkened by laying `color-mix(--rdk-color-fg-default 5%, transparent)` over its fill. The
  foreground ink is neutral, so the tint was greyed rather than deepened: measured on accent, the top band
  carried C 0.0225 against the 0.0787 the ramp has at that lightness — 29% of the chroma. It now walks two
  steps of its own ramp (5 into 3, where `--rdk-t-subtle` sits), which keeps the chroma by construction and
  inverts direction on its own in dark. `soft` no longer takes the sheen at all; `solid` still does.
  
  `gradient` was two stops of one family (10 → 11): a lightness span of 0.022 and one hue, which is a solid
  with a gradient's name. It is now two families travelling across the button — the tone at 10 in one
  corner, a neighbour at 9 in the other (accent → info, danger → warning, success → info, warning → danger,
  neutral → its own dark end) over the tone at 9. Measured: hue 23° → 285°, lightness span 0.034, white ink
  5.19:1 at its worst.
  
  Step 9 is the lightest stop available: white ink reads 4.04:1 on step 8 and 2.69:1 on step 7, so a
  gradient cannot start lighter than the fill without losing the label.

### Patch Changes

- 0985a19: Button: a gradient fill is the tone's own ramp, and the sheen stops tiling into the border.
  
  `emphasis='gradient'` keyed its fill on `data-rdk-gradient`, an attribute that on a surface already
  means a decorative wash (`accent | aurora | mesh | scrim`). Two of the five tone names collided with it:
  
  - `tone='accent'` matched the wash rule — a pale accent surface with dark ink instead of a saturated
    fill with white;
  - `tone='neutral'` matched nothing and fell through to the accent stops, so a neutral control came out
    red.
  
  The fill now lives in the button, keyed on `data-tone`, as step 10 into step 11 of that tone's ramp —
  the same pair for neutral, accent, danger, success and warning. `data-rdk-gradient` on a button no
  longer reaches the wash.
  
  Also fixed, same root:
  
  - a 1px band on the bottom and right edge of every filled button. A background image is sized to the
    padding box and repeated, so with a transparent 1px border the next tile's first stop filled the
    border strip — on a soft accent button the last row measured `rgb(230,227,226)` against a fill of
    `rgb(241,238,237)`. The sheen and the gradient now paint one tile of the border box.
  - a gradient button lost its fill on hover: the hover rule set the `background` shorthand, which resets
    `background-image`. It sets `background-color` now.
- d12d5bd: Calendar: the grid keeps seven equal columns at any width.
  
  A day cell was a flex box with a fixed `inline-size` inside a `table-layout: auto` table. Putting
  `display: flex` on a `<td>` takes it out of the table box model, so its width stopped following the column:
  stretching the calendar left 36px cells inside columns that had grown, the weekday header drifted off the
  days above it, and a date range — painted by the cells themselves — broke into separated squares.
  
  The table is `table-layout: fixed` with `inline-size: 100%`, the cell is a cell again and centres with
  `text-align`/`vertical-align`, and the band survives because neighbouring cells now meet: measured at 560px
  the five range cells abut at 363..429 | 429..495 | 495..561 | 561..627 | 627..694, and the header centres
  match the day centres to the pixel at both 300px and 560px.
- c97de2c: ColorPicker: dragging the handle no longer takes the story down, and the swatch sits against the edge.
  
  `writeColor` read `red`/`green`/`blue` from whatever `Color` it was handed. Once the picker is not in the
  rgb space — hsl, hsb or oklch — React Aria throws `Unsupported color channel: red` on that read, and the
  readout runs on every frame of a drag, so the first pointer move inside the area or on a slider crashed the
  render. It now converts with `toFormat('rgb')` first and reads the channels from that.
  
  The trigger's start padding is 4px instead of 8px (`padding-inline: 4px 8px`): the swatch is a chip against
  the box's edge, and the extra step read as a gap between the two.
- @patricktabar/redrick-tokens@0.30.0

## 0.29.0

### Minor Changes

- 4fe65e1: tokens: a theme is named by `data-rdk-theme`, and only by that
  
  Every scheme-variant stylesheet carried its own declarations twice: once under `[data-rdk-theme="ember-light"]`
  and once, byte for byte, under `[data-rdk-palette="ember"][data-rdk-scheme="light"]`. The second block existed
  for a palette+scheme contract that was never documented and never used — on `main` the attribute pair appeared
  only in `build.mjs` and in a test asserting the two blocks were equal. Because every family's default variant
  *is* its own light and dark, the copy could not diverge; it only cost parse time and bytes.
  
  Removed. `data-rdk-palette` no longer matches, and the `rdk.theme.family` layer is gone from the layer order.
  A consumer that wants to switch by family and scheme maps the pair onto the id `presets.json` already
  publishes. Files are half the size (`ember-light.css` 55.1k → 27.5k) and a theme load parses 427 declarations
  instead of 854.

### Patch Changes

- Updated dependencies [4fe65e1]
  - @patricktabar/redrick-tokens@0.29.0

## 0.28.0

### Minor Changes

- 9a7b2d0: color-picker: formats, alpha, and swatches that know which token they are
  
  The picker stopped being a hex widget with a pretty panel. Three additions, one shape:
  
  **The field writes one format and reads four.** `format` on `ColorPicker.Root` takes `hex`, `rgb`,
  `hsl` or `oklch`. React Aria's `ColorField` cannot do this — with no `channel` it is hex-only, and
  `channel` selects a channel of a colour space, not a format — so the field is ours now: the same label,
  input and invalid state, plus a parser. `parseColorInput` accepts hex (`#rgb` through `#rrggbbaa`),
  `rgb()/rgba()` in both the comma and the space-and-slash syntax, `hsl()` and `oklch()`. The last two are
  converted to `rgb()` before React Aria sees them, because its parser reads hex and `rgb()` only; the
  colour object is identical whichever way the value was typed. What cannot be parsed is refused —
  `aria-invalid`, the colour does not move — and blurring throws the draft away.
  
  **Alpha is a prop, not a philosophy.** `alpha` turns the channel on: the field writes `rgb(186 69 70 /
  0.55)` or `#ba45468c`, and the popover grows an alpha track over a checkerboard. It also changes what the
  contrast readout means, so that readout now composites the colour onto `bg-canvas` before measuring it
  and says `· composited` when it did. Measuring a translucent colour's raw channels would report a ratio
  nobody can see.
  
  **`swatches` carries token identity.** `TokenSwatch = { value, token?, ramp?, step?, label? }` replaces the
  `presets` list. Swatches sharing a `ramp` are grouped under it — the group label appears only when there
  is more than one ramp — and the panel answers the question a generic picker cannot: the value *is*
  `color.accent.9`, or it is `not a token — free value`. A translucent colour never counts as a token, even
  when its hex matches one, because what you see is the composite.
  
  `ColorPicker.Readouts` is the row for `Value` and `Contrast` on two lines: an `oklch()` string and a
  verdict do not fit side by side in a 248px panel. `Value` complements the field — OKLCH normally, the hex
  when the field already writes OKLCH.
  
  **Switching is in the field, not next to it.** `formats={['hex','rgb','hsl','oklch']}` puts a switch above
  the input; one entry renders nothing. The format is a view of the value, so the colour never changes when
  you switch — only the syntax does.
  
  The swatch block carries an **eyebrow**: the ramp's name when there is one ramp, the caller's
  `swatchesLabel` when the swatches are unnamed, and nothing when two named ramps already name themselves.
  
  **`maxSwatches`** caps what the panel may show, because a twelve-step ramp plus a neutral ladder turns a
  popover into a colour chart. What it hides is counted on the match line (`· +12`) rather than silently cut.
  
  The area is square now, with the corner one step tighter than the panel's: a 12px radius inside a 12px
  inset put two different curves 12px apart. The hue handle is centred on its track — React Aria anchors it
  at the top edge, so it floated 8px above the bar until the CSS said `top: 50%`.
  
  `alphaLabel`, `formatLabel` and `swatchesLabel` are props for the same reason every other string is: a product that
  does not speak English should not inherit ours.
- 55c9cd4: color-picker: a selection token, one mark, and a panel that states its own width
  
  `ColorPicker` gets the redesign #377 asked for, and the token it needed had no home before now.
  
  **The token.** `--rdk-color-selection` aliases `color.fg.default` in DTCG, in the token build and in
  `emit.ts`, so a scoped theme does not inherit the root's value. It is not `neutral-12`: the generator is
  allowed to nudge `fg.default` for contrast, and a ring one increment away from the ink beside it is a
  mistake waiting for a diff.
  
  **One mark.** Cursors and the selected preset now share a ring plus an inner hairline, and the preset
  carries a check — a shape the focus ring does not have, because in graphite `focus.ring` and `fg.default`
  are the same hex and colour alone would not tell them apart. Focus keeps `--rdk-color-focus-ring`.
  
  **The panel.** A stated 248px width with a 2:1 area and an inset ring, so the same component is not a
  letterbox in one container and a portrait slab in another; the hex field stretches instead of being the
  only fixed-width element; three groups (colour, numbers, presets) instead of four equally spaced
  siblings; the dead `orientation` declaration is gone.
  
  **Two readouts, computed here.** `ColorPicker.Value` prints OKLCH (read-only: the field is the editable
  one) and `ColorPicker.Contrast` prints the ratio against the canvas with its WCAG verdict, from fifteen
  lines of relative luminance — no colour library.
  
  **Presets as a prop.** `presets?: { value, label }[]` on `ColorPicker.Root`, rendered by the popover
  with their step and job, and bound to the picker's colour so a preset is a real choice. Alpha is out of
  scope by decision: the ramps are opaque and a picker that emits alpha would produce a value the theme
  cannot store.

### Patch Changes

- Updated dependencies [55c9cd4]
  - @patricktabar/redrick-tokens@0.28.0

## 0.27.1

### Patch Changes

- 611b5fd: The ActionButton centres its icon. The square rendered its icon inside the button's label box, which carries the control's
  line-height, and an inline SVG in a line box sits on the text baseline — leaving the descender space empty below the glyph. The
  icon therefore painted 4.7px high at `xs` and 6.9px at `xl` (measured as the gap above minus the gap below, at device pixel
  ratio 3), which reads as a button whose glyph has slipped.
  
  It now asks the button for its icon slot (`isIconOnly`), which has `line-height: 0` and a block SVG, and the gap is equal at
  every size: 4/4 at `xs`, 6/6 at `sm`, 8/8 at `md`, 12/12 at `lg`, 16/16 at `xl`. No CSS offset was added and nothing about the
  square's box changed — the icon was in the wrong slot, not in the wrong place.
  
  The `extended` pill is untouched: it has real text, so it keeps the icon in the leading slot.
- 7dce9bf: A composed DatePicker paints one focus ring, on the field container.
  
  The group's `:focus-within` rule set the border colour and a 1px box-shadow, and the input inside it kept
  its own `:focus-within` box-shadow from `date-field.css` — the suppression rule beside it cleared only
  `outline`, so a focused picker drew a 1px square ring inside the group's rounded one. The group now clears
  the input's box-shadow and border colour too, the same shape `text-field.css` already used. A standalone
  DateField (no group around it) is its own control and keeps its ring.
- @patricktabar/redrick-tokens@0.27.1

## 0.27.0

### Minor Changes

- b9e33af: Six domain glyphs a consumer had already drawn from another set: `IconHardHat` (a building site — the work, where `IconBuilding`
  is the firm), `IconWallet` (cash flow), `IconUsers` (a collection of people), `IconFiles` (a pile of documents), `IconUserCog`
  (a collaborator and what they may do) and `IconClipboardList` (work planned, against `IconOrderCheck`'s order confirmed).
  
  The pairs are the point, not an accident: the singular is a *subject* and the plural is a *collection*. `IconUser` is one person
  («assegnato a»), `IconUsers` is the list («contatti»); `IconFile` is one document, `IconFiles` is the pile («documenti»). The
  consumer had reached for both distinctions in one rail, drawing from the DS and from lucide at once — the two sets in one
  navigation failure that shrinks only when these exist.
  
  All six join `DOMAIN_ICONS`, the coverage gate and the specimen sheet, on the same 24-unit box and 2px stroke as the twelve that
  were there. Two drawings were settled by rendering them at 16px rather than by argument: `IconUserCog`'s gear has six teeth (four
  read as a sparkle, eight pool into a blob) and `IconClipboardList` has two lines and no bullet dots (at 16 the dots and the lines
  merge into a texture).

### Patch Changes

- bbaba7a: A group label is one role with one colour. The list box, tree, grid list and menu section headers took `fg-muted` — and the menu
  took the accent — while the page eyebrow and the rail's section label took `fg-label`, so a search dialog that puts a grouped
  result list on a page with an eyebrow showed the same role in two colours, and a consumer could not fix it without overriding DS
  parts. All six take `--rdk-color-fg-label`.
  
  The menu section header is the one that needed the ruling: it used the accent on the argument that colour was doing structural
  work separating «Publish to» from the destinations it names. That argument predates a label colour, and inside a menu the accent
  already means *selected / interactive* — a header wearing it claims a state it does not have.
  
  `label-role.test.ts` enumerates the selectors out of the stylesheets instead of naming them, so a seventh surface fails the test
  rather than choosing a fourth colour. `.rdk-card__eyebrow` and the sidebar's `sectionLabelTone` variants are recorded as adjacent
  roles and left alone.
- @patricktabar/redrick-tokens@0.27.0

## 0.26.0

### Minor Changes

- 742a1f3: Stepper: two marker sizes, a `marker` slot, and a connector that joins the indicators.
  
  The 12px marker put an 11px digit against its border — the circle could not hold what it was asked to hold. `md` (default)
  is 28px, the smallest that reads at `label-md` with air around it, and `Step` now takes a `marker` slot for an icon, a short
  word or a state glyph (`complete`/`error` keep their own glyph unless one is passed). `size='sm'` is a 10px dot with no
  inside: the fill and border carry the state, for ribbons where labels live elsewhere.
  
  The connector was a flex sibling of the title, so it could only occupy the width a label left over: long titles shortened
  it and the last stretch before each marker stayed empty. It is now positioned on the marker's centre line, from the marker's
  edge to the next step's marker. That is also why the horizontal layout puts the title under the indicator — a line at marker
  height cannot pass a title that sits on the same row.
  
  Vertically the gutter line now belongs to the step above the one it reaches, so it runs from a marker's bottom edge to the
  next marker's top edge including the gap. The old rule measured backwards from the step below, could not know the previous
  step's height, and drew a segment that started late and ended inside the marker.
  
  Measured: horizontal line centre matches the marker centre within 1px at every step; marker 28px at `md`, 10px at `sm`;
  vertical segment height equals the distance from one marker's bottom to the next marker's top within 1px.

### Patch Changes

- ec0e9a4: Tabs: a selected tab outside the visible run is scrolled into view, and the underline never leaves the bar.
  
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
- @patricktabar/redrick-tokens@0.26.0

## 0.25.1

### Patch Changes

- d36b76b: Guards the page header's container query in `@supports`, and the support-floor test no longer reads comments.
  
  An ignored container query is the worst outcome available: an engine that drops the query keeps the desktop row on a 390px
  page, which is exactly the bug the rule exists to fix. Wrapping it in `@supports (container-type: inline-size)` makes the
  degradation explicit — below the floor the header is what it always was — and satisfies `test/support-floor.test.ts`.
  
  That guard was also matching its own prose: it stripped `@supports` blocks before scanning, so a comment that named the
  at-rule was cut mid-sentence and left `@container` behind. It now removes comments first.
- bfc2f2c: `Page.Header` stacks its actions under the title below 34rem.
  
  At 390px the row kept the buttons beside the title, and a three-line title with two buttons beside it means the buttons take
  the title's line and the title runs underneath them. The page is now the container the header measures itself against
  (`container-type: inline-size` on `Page`), so a shell that narrows the content narrows the header with it — the viewport was
  never the right proxy. Under 34rem the title row becomes a column and the actions wrap under the title; above it nothing
  changed.
  
  Guarded by `e2e/page-header-narrow.spec.ts`: 390px stacks (actions' top at or below the title's bottom) and 900px keeps them
  side by side, measured geometrically rather than by reading the stylesheet.
- @patricktabar/redrick-tokens@0.25.1

## 0.25.0

### Minor Changes

- bb1edb9: `data-rdk-focus` on every part that draws a ring, and a test that keeps the list honest.
  
  #327 marked the five compound controls. This extends the marker to every part that draws or suppresses a focus ring, so
  `:where(:focus-visible):not([data-rdk-focus])` is the complete consumer rule: an app's global outline then paints exactly
  its own markup, with no Redrick-scoped selector and no family list to keep in step.
  
  `data-rdk-focus="control"` now sits on every single control we ship — button, link, checkbox, radio, switch, slider, tab,
  menu item, tree item, segmented option, a table row that takes focus, a select/date/number/time/search field with no group
  — as well as on the inner part of a compound control, which is where #327 started. `data-rdk-focus="container"` is
  unchanged: the five wrappers that draw one ring for their children.
  
  The list is derived, not remembered. `test/focus-marker-coverage.test.ts` reads every `src/components/*/*.css`, keeps the
  selectors that paint an `outline` other than `none` on `:focus-visible` (or React Aria's `[data-focus-visible]`), takes the
  class on the element the pseudo sits on, and asserts the same element carries `data-rdk-focus` in the sibling `.tsx`. A new
  family that writes a ring and forgets the marker fails by name.
  
  `guides/integration.md` states that the one selector is now the whole answer; `test/focus-marker.test.tsx` gains the
  single-control case (a button and a link). Cost: +728 B gzipped js on `redrick-react` (153,266 → 153,994), which puts the
  package 394 B over its 153,600 B budget — that number is left for review (see the PR).
- 1c6608f: sidebar: the section heading is the label role, and the rail's chip covers the footer
  
  **The section label is ochre by default.** A `Sidebar.Section` heading is now painted in
  `--rdk-color-fg-label`, the support ink the page eyebrow has used since `#297`, instead of
  `--rdk-color-fg-subtle`. This is a visible change for every product that says nothing: the rail's group
  headings turn from grey to the family's support colour, and they now agree with the eyebrow above them.
  That is why this is a `minor` and not a patch.
  
  `Sidebar.Root` gains `sectionLabelTone?: 'label' | 'accent' | 'subtle'` (default `'label'`), applied as
  `data-section-label-tone` on the heading. `subtle` restores the old grey for anyone who wants the heading
  to recede; `accent` is there for a product that reads the group as the accent's territory. It is
  deliberately not the existing `tone`, which chooses the rail's *surface*.
  
  Measured at `label-sm` on the rail's own surface, which is sunken in light and the scheme-flipped raised
  surface in dark — not the canvas: 4.45:1 light (`#a45133` on `#e9e6e6`), 6.54:1 dark (`#e1957a` on
  `#252323`).
  
  **The collapsed rail's chip now covers `footer` rows.** The hover/focus handlers lived on the body
  element, so a row in `footer` — a sibling of the body — never reached them and the chip stayed empty.
  The handlers are now on the rail itself, and the offset is measured against the rail (the chip's own
  containing block) for any row, read off the row with `closest`, so a footer row and a nav row produce the
  same chip with the same text. Nothing changes for the nav.

### Patch Changes

- b91ad31: `schedule` is now a family the catalogue can describe. The registry row shipped in 0.23.0 with no
  variables and the status `planned`, so `get_family` reported a shipped family as unstyled and
  variable-free, and `list_families { status: 'tested' }` left it out. It now carries the variables its
  stylesheet reads — `--rdk-schedule-hour-height` (the scale `useSchedule({ hourHeight })` writes),
  `--rdk-schedule-columns`, `--rdk-schedule-gutter`, and the `--rdk-schedule-tone-surface` /
  `--rdk-schedule-tone-ink` pair each event block overrides by tone — reports `tested`, and keeps
  `Components/Schedule` as its docs page.
  
  The MCP gains `test/families.test.ts`. It reads the resolved `@patricktabar/redrick-react`'s
  `dist/components/` directory and fails, naming them, on any family `list_families` does not know, on any
  catalogued row the package no longer ships, and on any row without its `./<family>` and
  `./<family>/styles.css` exports. `redrick-mcp/dist` cannot be grepped for family names — the server
  imports the registry rather than inlining it — which is why the gap this guards was invisible to a
  bundle search.
- Updated dependencies [a095948]
  - @patricktabar/redrick-tokens@0.25.0

## 0.24.0

### Minor Changes

- 57e7075: `data-rdk-focus`: a marker that lets an app exclude Redrick from a global `:focus-visible` outline without naming a class.
  
  Every part that takes part in a focus ring now carries the attribute. `data-rdk-focus="container"` is the part that draws the
  ring for everything inside it — the field group, the combobox group, the tags-input frame, the pin frame, the token-field
  shell. `data-rdk-focus="control"` is a part that owns a ring and sits inside one of those: the field control, the combobox
  input and toggle, the tags entry, the pin input.
  
  An app that keeps a global outline can now write `:not([data-rdk-focus])` instead of `:not(.rdk-…)` — which the system
  forbids, and which would break on the first rename. The winner is stated in the shipped stylesheet: inside a container the
  control paints nothing, because two rings on one field read as an error and the container's ring is the one the label and the
  helper text belong to. The rule ships in `styles/focus-ownership.css`, imported by `redrick-react/styles.css`.
  
  `guides/integration.md` carries the selector and the reasoning; `test/focus-marker.test.tsx` asserts the markers on five
  families and that the shipped stylesheet still states the winner.
- 17cb928: `Pagination.Root` props are now a discriminated union on `mode`. `mode='paged'` — the default — keeps the
  current shape and its DOM, classes, part markers and aria attributes unchanged. `mode='keyset'` takes
  `hasNext`, `hasPrev`, `onNext` and `onPrev`, does not accept `pageCount`, and renders the two steps and
  the size selector with no page numbers, no range line and no goto field, so a cursor endpoint never has
  to invent a total. TypeScript rejects `mode='keyset'` together with `pageCount`.

### Patch Changes

- f8aad1a: Schedule: a month chip and an all-day chip omit `meta` deliberately. The event block keeps the second line
  (`title · meta`); a chip is one line — dot, time when there is one, title — because a month cell has room for
  two or three single-line chips and a second line would cost it one. The value now rides in the chip's native
  `title` attribute instead: `title · meta` on an all-day chip, `title · time · meta` on a timed month chip. No
  layout change and no new DOM node; an event without `meta` renders exactly as before. Documented in
  `content/docs/components/schedule.md`.
- @patricktabar/redrick-tokens@0.24.0

## 0.23.0

### Minor Changes

- 15a9eeb: `@patricktabar/redrick-react/domain-icons`: twelve glyphs for the things a business has.
  
  A second module beside `icons`, so the chrome set stays 47 and a consumer can tree-shake the twelve: `IconBuilding`,
  `IconBriefcase`, `IconBook`, `IconChat`, `IconShield`, `IconQuote`, `IconInvoice`, `IconReceipt`, `IconDelivery`,
  `IconCertificate`, `IconUserPlus`, `IconOrderCheck`. The settings menu, the document families and the two actions that needed
  a name now have one glyph each.
  
  The contract, written down and tested rather than left to the next author: **24-unit box, 2px stroke, round caps and joins, no
  fill** — Lucide's geometry, because these sit in a row with the 47 and a 16-grid/1.5px glyph reads heavier at 16px than every
  control in the library. The 16px rule is an optical check, not another grid. Interior joins never turn tighter than 2 units.
  `currentColor` only: colour belongs to the label and the state, not the glyph.
  
  Two collisions ruled, and enforced by test where a name can carry it: **permissions is a shield, never a lock** (a lock is a
  state), and **import is `IconUpload`** (download stays files leaving).
  
  `content/docs/foundations/iconography.md` carries the contract, the twelve, the rulings and what is deliberately absent;
  `Foundations/Domain icons` renders all twelve at 16/20/24 in both schemes beside six chrome icons as the weight reference.
- 8a18626: `Menu.SectionLabel` and `Menu.SectionDetail`, and a section header that lays out as a row.
  
  Two children in one header used to flow inline with nothing between them — an account name and a recovery prompt read as
  `PATRICKAGGIUNGI UN INDIRIZZO` — because the block had padding and type but no layout. The header is now a flex row with a
  gap and `space-between`, and the two slots name themselves: the label keeps the accent, the size and the tracking, the detail
  drops the tracking and case and uses tabular numerals.
  
  A bare string as the only child still reads as a label, so existing markup keeps working; the parts are what makes a second
  child a detail rather than more label.
- 7c84276: The `overline` type role, and the two eyebrows that disagreed about it.
  
  `overline` is a label for what follows: the line above a page title, a card's eyebrow. It is `label-sm`'s family, size and
  weight, with `text-transform: uppercase` and `letter-spacing: var(--rdk-letter-spacing-overline)` — a new token at `0.08em`,
  almost twice `label-sm`'s `0.046em`, because caps have no lowercase to carry the eye between letters.
  
  It exists because `text-transform` is a transformation, not a value: no design token can carry it, so the role has to live in
  CSS. That is also what stops each place that wants an overline from inventing its own numbers — `Page.Header` used weight 600
  and `0.08em`, `Card.Header` used 500 and `0.04em`. Both now use the role.
  
  `Text` accepts `role='overline'`; `TEXT_ROLES` includes it. Visible change: a card's eyebrow is now heavier and more tracked
  than it was — the two headers agree, which is the point.
- 6c53749: `Select.ItemDetail`, and one trailing edge for an option.
  
  The multi-select tick moves from `::after` to a real element in a slot the family owns, so a consumer's detail and the tick
  can be ordered: detail first, tick after it. `Select.ItemDetail` is the detail — muted, `label-sm`, tabular numerals so a
  column of counts lines up.
  
  The tick is rendered in every variant and hidden until selected, so a filter that grows from single-select to multiple keeps
  the same markup instead of moving its children around.
- bde30c7: A sidebar row can act, and the collapse toggle can be handed over.
  
  - **`Sidebar.Item` without `href` renders a button.** Same box, tokens, radius and `data-rdk-part` as a link row; no
    `aria-current`, because an acting row is not a destination. «Notifiche» and «Proponi una modifica» open a panel, and the
    only ways to do that before were a lookalike `Button` or an anchor that lies about being a link.
  - **`showCollapseToggle` on `Root` or `Footer`** (default `true`). An app whose collapse control lives in the top bar sets it
    `false` and keeps the footer's layout and pinning instead of composing a replacement div.
  - **`RowStates` story**: current, current-plus-focus, hover (as a specimen) and an acting row, side by side in both schemes —
    the three treatments are accent-adjacent and prose could not settle them. Docs carry the same table.
  
  Hover is shown by setting the attribute the stylesheet keys on, because a rendered story cannot hold a pointer; everything
  else is the real component.
- 4c192fc: A support colour per family, and the eyebrow that uses it.
  
  Every preset now carries `color.support.10` — a quieter second voice resolved from its own accent (+40° on the warm side
  at the eyebrow's lightness, nudged clear of the semantic ramps), and a step of its own ramp where the accent is a neutral.
  `--rdk-color-fg-label` aliases it, so a label belongs to the family it is printed in instead of borrowing the accent or a
  semantic tone.
  
  `Page.Header` gains an `eyebrow` slot, and `.rdk-page__eyebrow` is the overline style: sans, `label-sm`, `0.08em`
  tracking, uppercase. `Avatar` and the tone roles are untouched.

### Patch Changes

- 2547c83: An icon-only button centres its icon.
  
  `isIconOnly` routed its child through the label box, which carries the control's `line-height`. An inline SVG sits on that
  line's baseline, so the icon was drawn about 2px above the centre of the square (measured at 28px: `-2.08px`, and the
  character `⋯` was 0.9px low for the same reason — its ink box is not its layout box). The child now goes into the icon slot,
  which has no line box and centres the SVG by geometry: measured offset `0`.
  
  No API change. A `Button` with children and a label is untouched; only the `isIconOnly` branch differs, and it still needs
  `aria-label`.
- f014f4f: Three defects a consumer surfaced, each fixed where it was reported rather than in the app that hit it.
  
  `TextField`: a focused control inside a `Field.Group` painted its own 1px `box-shadow` ring on top of the group's rounded one, so one control showed two rings — the family's focus language saying two things. The group rule clears the control's `border` and `outline` but now also its `box-shadow`, and the `[data-focus-visible]` variant is restated beside it so the suppression reads as deliberate if the rules are ever reordered.
  
  `Schedule`: the month grid rendered `allDay` events as timed chips at `00:00`, while week and day views sent the same event to the all-day lane — one event, two readings depending on the view. The time is now computed only for timed events and the `title` attribute follows. `schedule.md` gains the half prose can prevent: an all-day event's `end` is **exclusive** (`start: D 00:00`, `end: D+1 00:00`), and `end = start` is a zero-length entry.
  
  `TextField`: autofilled controls wear their own background again. Chrome ignores `background` for autofilled fields, so the cover is a 1000px inset shadow filled with the control's own colour, with the `:focus` and `[data-focus-visible]` variants listed so the ring survives autofill — and Firefox's instant-transition half offered only under `prefers-reduced-motion: no-preference`.
- Updated dependencies [7c84276]
- Updated dependencies [4c192fc]
  - @patricktabar/redrick-tokens@0.23.0

## 0.22.0

### Patch Changes

- 51a58d8: The `current` cue ring is a token now, and the clearance it needs is stated instead of implied.
  
  `--rdk-elevation-ring-cue` (3px, 14% accent-9) and `--rdk-elevation-ring-cue-soft` (7%, for an already-bordered field),
  plus `--rdk-elevation-ring-cue-width` so a surface that borrows the recipe can read the number it has to clear. `Stepper`
  and `Editable` use them; `Avatar`'s double ring stays as it was and its file now says why — it is a mask between stacked
  faces, not a state.
  
  No pixels changed: the shadows keep the 3px they always had. What changed is that the width appears once, the docs say
  8px of air rather than 2 (a 3px ring needs 3px, not 2), and a test fails if a shadow stops referencing the width token.
- Updated dependencies [51a58d8]
  - @patricktabar/redrick-tokens@0.22.0

## 0.21.0

### Minor Changes

- 66c9a8c: Every part of a component now says which part it is: `data-rdk-part` next to its class, written by a `part()` helper so
  the two cannot drift.
  
  The sweep is complete: **every family** — all 105, 792 part sites — carries the attribute, and a test renders each family
  and fails on an `rdk-` class that is neither a modifier nor marked. The value is the class token without its prefix —
  `card__header`, not `header` — so a portal'd part keeps its family.
  
  The devtools pair is the point of the attribute: `highlightParts()` boxes every marked part and labels it; `outlineCustom()`
  draws everything inside a part that is not one and lists it in the console, which is the answer to "what did the product
  add inside our tree?". Both return a cleanup function and add nothing to the page but one overlay.
  
  No visual change and no API change; the DOM gains an attribute per part.

### Patch Changes

- @patricktabar/redrick-tokens@0.21.0

## 0.20.1

### Patch Changes

- 9ad9eb1: Docs only. The site serves `/docs` from the last release's snapshot, so the Charts section page — and the gallery that
  now lists the seven chart families at all — does not exist at the path readers land on until a release carries it. This
  patch publishes no runtime change: the tarballs differ from 0.20.0 in the version string and the changelog, and the
  site's `next` snapshot becomes the default.
- Updated dependencies [9ad9eb1]
  - @patricktabar/redrick-tokens@0.20.1

## 0.20.0

### Patch Changes

- Updated dependencies [38772be]
  - @patricktabar/redrick-tokens@0.20.0

## 0.19.0

### Minor Changes

- fcb7a34: `PromptInput.labels.hint` — the keyboard sentence under the field was the last hardcoded English in the family, and
  the only reason a product could not ship an Italian composer: `labels` carried `send` and `stop`, and the line was a
  literal. CSS could hide it, but hiding copy is the override the brief forbids, and a product that cannot translate a
  sentence ends up rebuilding the field.
  
  It is a `ReactNode`, not a string: the sentence is a different length in every language, and the `<kbd>` markup around
  "Enter" is not necessarily the right markup. `false` removes the line — the sanctioned way to say "this product does
  not need it".
  
  Two tests, because both halves are easy to get wrong: a custom hint replaces the English, and `false` renders nothing.

### Patch Changes

- @patricktabar/redrick-tokens@0.19.0

## 0.18.0

### Minor Changes

- 8170738: Three things franco's consumer report asked for, and one it would have asked for next.
  
  **`PromptInput.allowsEmptySubmit`** — a composer that carries attachments has a valid send with no text: an image and
  nothing to say about it. The guard was `if (!text || isBusy || disabled) return`, which made that path impossible and
  sent every consumer back to a hand-built composer. The prop names the exception; `onSubmit` keeps its signature.
  
  **`FileInput`** — a file field that is a field. `FileTrigger` opens the picker and owns no `name`, so it cannot be the
  file input of a form that posts a file. `FileInput` is a native `<input type="file">` — clipped to a pixel but still
  focusable and still submitted — wrapped in a label whose drawn area is also the drop target. A dropped file is
  assigned to `input.files`, so the rest of the form cannot tell a drop from a pick. Part of the `FileTrigger` family,
  documented on its page.
  
  **`--rdk-textarea-min-height` now works on both paths.** The base rule read it; the `[data-auto-resize]` rule
  hardcoded two control heights instead, so a product that set the variable got its number when auto-resize was off and
  64px when it was on. One line, and the lever means what it says.
  
  **`--rdk-select-min` and `--rdk-space-control-height` are documented on the Select page** — they were already the
  sanctioned levers, in a CSS comment. A lever nobody can find is not a lever.

### Patch Changes

- @patricktabar/redrick-tokens@0.18.0

## 0.17.1

### Patch Changes

- 2f345c3: `size` on `Editable` now has an effect. The prop was accepted, put on the root as `data-size`, and read by no
  stylesheet rule: `sm` and `lg` rendered exactly like `md`.
  
  What it scales is the chrome of editing — the save and cancel controls — and not the text, because the preview and
  the field inherit the caller's type on purpose: a title has to stay a title while it is being edited, and a size
  that changed the font would make the words jump the moment the editor opened.
  
  Found by an audit of every family that takes `ControlSize`: Editable was the only one of nineteen with no
  `data-size` rule at all. The regression test measures the three sizes in the workshop and asserts the control
  heights increase while the preview's type stays constant.
- @patricktabar/redrick-tokens@0.17.1

## 0.17.0

### Minor Changes

- 392ae6e: Five families whose chrome was English with no way out now take `labels`, with the English kept as the default:
  
  - `Agent` — `instructions`, `tools`, `schema` (the three headings).
  - `Comment` — `deleted` (the tombstone).
  - `CreditCard` — `holder`, `expires`, `cvc` (the field labels).
  - `Timer` — `start`, `pause`, `resume`, `reset`, `finished`, `name`.
  - `Pagination` — `navigation` joins the existing copy map, so the landmark has a name the product chooses.
  
  A component that writes a word a user reads, and offers no way to change it, is an English string on an Italian
  page. The rule is now the same everywhere: chrome comes in through `labels`, English is only the default.
  
  Each of the five is documented in its story — which is also what the MCP server serves — and covered by a sentinel
  test asserting the product's word rather than the default.
- e0b5b9e: Six glyphs join the base set — forty-one to forty-seven — each one asked for by a consumer whose product needed a
  meaning the set did not carry:
  
  | Name | Lucide | Meaning it was missing |
  | --- | --- | --- |
  | `IconDragHandle` | `GripVertical` | the grab handle a reorderable row affords |
  | `IconLock` | `Lock` | immutable — the state a signed record enters |
  | `IconSignOut` | `LogOut` | leaving, as opposed to identity |
  | `IconPackage` | `Package` | a work order, which is neither a folder nor a file |
  | `IconMoreVertical` | `EllipsisVertical` | an overflow that opens downwards, not sideways |
  | `IconDanger` | `OctagonAlert` | a consequence that already happened, not an error to read |
  
  `IconError` stays a circle: an error is a thing to read, an octagon is a thing that stopped.
  
  Decision 0012 records why each one earned its place, and a new test reads the source to pin which glyphs default to
  the dense size — the list is a design opinion, so it is listed rather than implied by whoever added the last glyph.

### Patch Changes

- f8fad43: `Dialog.Close` in a footer is a control again. It carried `rdk-dialog__close-action` — a name chosen so it would not
  inherit the corner X's absolute positioning — and no stylesheet rule at all, so a footer Close rendered as a bare
  `<button>`: browser border, browser padding, browser font, inside a panel styled down to the last pixel.
  
  It is now a ghost control at the small size: 32px minimum height, the label typography, muted ink, a hover wash and a
  focus ring, with no corner positioning.
  
  Found by a consumer on the first day of 0.16.0. The guard is geometric: an e2e measures the rendered button — height,
  inline padding, border width, radius — because a presence assertion cannot tell a control from browser chrome.
- 2017a3a: `labels.empty` on the multiple ComboBox now reaches the DOM. The property was declared on the internal context and
  read by the empty state, but the root never accepted it as a prop nor put it in that context, so the option
  type-checked and did nothing: every product still saw "No results".
  
  Found by a consumer on the first day of 0.16.0, which is what a release is for. The regression test asserts the word
  the product passes rather than the default that happens to be there — the assertion that was missing, and the reason
  the defect shipped with a green suite.
- @patricktabar/redrick-tokens@0.17.0

## 0.16.0

### Minor Changes

- 45fc543: The development banner names the catalogue: one line under the watermark pointing at
  `npx -y @patricktabar/redrick-agents` and `npx -y @patricktabar/redrick-mcp`, with `quietCatalogue` to turn it off.
  
  A consumer reported six defects the MCP server and `AGENTS.md` already answered, because nothing in their project
  said those existed. Both commands run through `npx`, so a team can try them before adding a dependency — which is
  the step the documentation never crossed.

### Patch Changes

- c2667a4: Five of the eight numbers from the consumer report, with the two that did not hold named in the PR.
  
  `Select`'s trigger floor was 180px on every trigger, so a compact picker in a toolbar could not be narrower than a
  form field: it is 96px now, overridable with `--rdk-select-min`. `TextArea`'s minimum drops from 80px to 64px, which
  is what its neighbours already were. `MessageScroller` takes `labels.jump`, because "Jump to latest" was a visible
  string in English. `.rdk-dialog__close` had no base style at all — only the corner X was positioned — so a Close in a
  footer rendered as a bare browser button. The multiple `ComboBox` takes `labels.empty` and folds accents when
  filtering, so typing "citta" finds "Città". `PromptInput` takes `value` and `onValueChange`.
  
  Not changed, because the report did not hold: the row header exists as `td[role="rowheader"]` (8 measured in the
  rendered table, 0 `th[scope="row"]` — the ARIA role governs the cell), and `isBusy` does not disable the field.
- @patricktabar/redrick-tokens@0.16.0

## 0.15.0

### Minor Changes

- 7ff7bb8: `Carousel`, `PromptInput`, `AudioPlayer`, `Banner`, `FloatingPanel`, `SearchField` and the `TransferList` rail take a
  `labels` prop. Each carried an `aria-label` literal — `Previous slide`, `Stop generating`, `Seek`, `Dismiss`, `Move
  panel`, `Clear search`, `Move between the panels` — with no way to replace it, so a product writing Italian showed
  and announced English.
  
  The defaults are unchanged, so adoption is a no-op until a product passes its own words. The static guard that pinned
  these seven now expects an empty list: a new literal fails the test, which is the moment to add the prop.

### Patch Changes

- @patricktabar/redrick-tokens@0.15.0

## 0.14.0

### Minor Changes

- c5b1f51: `Sidebar` takes a `labels` prop. The rail's chrome spoke English regardless of the product: `Open navigation`,
  `Close navigation`, `Collapse navigation`, `Expand navigation` were literals in `sidebar.tsx`, so an Italian UI
  showed "Collapse navigation" on screen and announced it. `labels={{ open, close, collapse, expand }}` names every
  one of them; the defaults stay English, so adoption changes nothing until a product asks.
  
  `AppShell` actually goes narrow. The container query asked `.rdk-app-shell` to change its own
  `grid-template-areas`, and a container query never matches the container element — the declaration was dropped
  and the frame looked right only because the empty `auto` column collapsed to zero. The header and the content now
  span `1 / -1` at the narrow width, which is a rule the query can apply because they are descendants. An e2e spec
  measures the frame instead of reading the stylesheet.

### Patch Changes

- @patricktabar/redrick-tokens@0.14.0

## 0.13.0

### Minor Changes

- dc42c3a: `IconRefresh` joins the base set: `RefreshCw`, forty-first of forty-one. Retry is the first action a chat asks for
  and the set did not carry it, so `Guides/Chat` had to fall back to a text button.
- 0a826a8: `TagGroup.Tag removeLabel` takes a function as well as a string. A single string is fine for one tag and wrong for
  five: the multi select and multi ComboBox passed the same label to every tag, so a field holding "Idraulico" and
  "Elettricista" rendered two remove buttons both named "Rimuovi il ruolo", and a screen reader listing the buttons
  could not tell which was which. `removeLabel={(textValue) => `Rimuovi ${textValue}`}` names what it removes.
  
  `Link` icons are sized like every other icon: `.rdk-link__icon > svg` now carries the same rule a button has, so an
  icon child stops keeping its intrinsic 24px and growing a glyph twice the size of its own text.

### Patch Changes

- 0a826a8: `fg.subtle` moves from step 9 to step 10. Measured across all fourteen presets in the light scheme, step 9 reads
  4.14–4.21:1 on the canvas and 3.88–3.92:1 on a sunken surface — under the 4.5:1 floor for text, and under it by
  the same two hundredths in every theme, which is what made it an alias defect rather than a theme one. Step 10
  measures 5.22–5.28 and 4.86–4.92, still dimmer than `muted` (6.42) and far dimmer than `default` (17:1), so the
  hierarchy survives the correction.
  
  A test now computes that floor for every preset and both schemes, so the next alias that slips below it fails
  where it is introduced.
- Updated dependencies [0a826a8]
  - @patricktabar/redrick-tokens@0.13.0

## 0.12.0

### Minor Changes

- `AppShell` and `Sidebar` — the chrome every product was assembling by hand and getting slightly wrong.

  **New:** `AppShell` (`Root` / `Header` / `Content`) sets `container-type: inline-size` and decides narrow by the **container**, not the viewport: an app inside a panel is not a phone.

  **New:** `Sidebar` (`Root` / `Section` / `Item` / `Group` / `Footer`) collapses to a **60px rail** rather than disappearing, so every destination stays one click away; the toggle lives in the rail's own footer so it never moves. Collapsed labels are visually hidden and not removed, so they remain the accessible name, and **one** tooltip moves between rows instead of one per row. `Group` opens a `Popover` flyout, because inline expansion is impossible in a rail. Below the container breakpoint the sidebar becomes a `Sheet`.

  Elevation is a surface and not a shadow: `tone='sunken' | 'raised' | 'plain'` — sunken by default in light, raised in dark, because in dark an inset rail disappears into the black. `glass` is gated to a container of at least 1024px with a 70% veil, since a fixed rail with a `backdrop-filter` re-renders on every frame while content scrolls behind it.

- `Pagination` — numbered, with ellipsis, previous/next, page size and a goto field. The window is `2×sibling+1` with both edges always visible, and an ellipsis appears only where a number is missing: `9/20 → 1 … 8 9 10 … 20`, while seven pages or fewer are drawn in full. `nav aria-label='Pagination'`, `aria-current='page'` on the current number, the ellipsis `aria-hidden` and out of the tab order, and the range line in a live region.

- `ActionButton` gains `position`, `offset` and `extended`, and `SpeedDial` composes it with `Menu`. Floating is `position: fixed` at a logical corner, with `env(safe-area-inset-*)` added to the offset and `--rdk-fab-clearance` published so content can keep clear of it. `extended` is the label as a pill and collapses to the square below 640px. The dial is not modal: Enter/Space opens, arrows move, Escape closes and returns focus to the trigger, and Tab leaves the stack instead of being trapped.

- Forty base icons, a Grid, an effects layer and three utilities — the families that were missing rather than the ones that were nice to have.

  **New:** `@patricktabar/redrick-react/icons` ships forty glyphs instead of seventeen. `PATTERN`-style: `ICON_SET` and `ICON_NAMES` are the list, so the gallery and the test read the same source and a name cannot be added to one and forgotten in the other. The rule for membership is in `docs/decisions/0012-base-icon-set.md`: an icon is in when a component here asks for it by meaning.

  **New:** `Grid` — `minColumn`, `maxColumns` (a ceiling expressed as a floor on the width, the only way to cap a count without a media query), `columns` for the cases that must not reflow, `gap` from the scale. Deliberately not CSS `columns`, which flows content down one column and then the next and puts the visual order out of step with the tab order.

  **New:** an effects layer — `data-rdk-fx='glow | border-spin | shimmer'`. No props, no JavaScript: a radial halo masked to the band outside the element, a conic edge on a registered `@property` angle, and a sweep the skeleton now shares instead of keeping a private copy of. Every one of them stops under `prefers-reduced-motion`, verified by frame-diffing.

  **New:** `ColorSchemeScript` — the blocking snippet for `<head>` that writes `data-rdk-scheme` before the first paint. Without it a dark app flashes white for one frame on every cold load, which is the one defect the attribute alone cannot fix.

  **New:** `TextArea autoResize` — `field-sizing: content` where the engine has it, `rows` and scroll where it does not. No JavaScript grower: measured on every keystroke it is a reflow nobody asked for.

  **New:** `useMediaQuery` and `useBreakpoint`, on `useSyncExternalStore` with a server snapshot of `false` and a no-op when `matchMedia` is absent. React Aria in this version does not export its own, which is why products were writing their own with their own numbers; `BREAKPOINTS` fixes the numbers.

  **New:** fifteen pattern textures, typed from one array. Nine are gradients; six are an SVG mask filled with `--rdk-pattern-ink`, which keeps them free of image requests and lets them follow the theme. The Storybook story finally has a select instead of a free-text field.

  **New:** the caret gains a star — a five-point glyph whose lowest point meets the bubble, with a round-joined stroke in the fill's own colour so 24px corners do not look like shards. `Popover.Arrow` shares the geometry and, for the first time, draws something: it had been rendering an empty `OverlayArrow` with a rotation variable nobody set.

- `Stepper` — a wizard sequence with `status` explicit (`complete | current | upcoming | error`), because deriving it from the index makes "go back and fix step one" impossible to express. `announceStep(2, 4, 'Payment')` builds the sentence for the caller's live region.

- `TransferList` — two panels and one rail. The panels select, the rail is the only place with verbs, and the value is one list. Selection is a state and not a column: a checkbox column in a three-hundred-row permissions list is a column of noise.

- `Button` keeps its label inside its own border. `white-space: nowrap` was already there; what was still broken was the inline axis — a 96px box painted the label 17.27px outside the border, over its sibling. The label is now its own element, because a text node in a flex container is an anonymous item and `text-overflow` can never reach it.


## 0.11.0

### Minor Changes- e12dedd: A Card family, multiple selection, and a disabled button that can explain itself.
  
  **New:** `Card` — media, header, body and footer, `vertical` and `horizontal`, five tones, four densities,
  `isSelected` / `isDisabled`, and a whole-surface link that leaves the controls inside pressable. `Card.Media`
  takes `background` to become the card's ground, with a `scrim` for copy over a bright picture. New export:
  `@patricktabar/redrick-react/card`.
  
  **New:** `Select selectionMode='multiple'` and `ComboBox selectionMode='multiple'`. React Aria's Select and
  ComboBox are single by construction, so both are built as a listbox in a popover: the list stays open while
  selecting, the chosen values become tags, `removeLabel` names their remove buttons, and the ComboBox filters on
  what you type and clears the field on every pick. The ComboBox list comes from `items`, because a filter needs
  labels as data rather than as rendered children.
  
  Three failures found while building them, all fixed: RAC's popover took focus on open, so typing went to the
  popover instead of the field (`isNonModal`); a remove button inside the Select trigger was a `<button>` inside a
  `<button>`, so the tags now sit above the trigger; and the size rules pinned the ComboBox group's height, so the
  multiple field grew outside its own border until the selector outranked them.
  
  **New:** `Button isFocusableWhenDisabled` — a native `disabled` button cannot be reached by keyboard or screen
  reader, so a hint explaining why it is disabled reaches nobody (WCAG 3.3.1). The prop renders `aria-disabled`
  instead of the attribute and drops `onPress`. Measured before: `nativeDisabled: true`, `focusable: false`.
  
  **New:** `TagGroup.Tag removeLabel` — the remove button announced "Remove" in every language.

### Patch Changes

- @patricktabar/redrick-tokens@0.11.0

## 0.10.0

### Minor Changes

- 4315834: The console banner draws the octopus, in nine tints, on a plate of its own.

  The art is the mark itself — the engraved octopus — on a 67-step density ramp at 150 columns and 34
  rows, two pixel rows per character. A glyph's place on the ramp is its density, which is what lets the
  banner tint by coverage instead of storing a colour per cell.

  The banner now paints its own ground — cool black at the top into warm black at the bottom, one
  background per row — and computes the tint from the row (hue) and the glyph (lightness). A console in
  light mode therefore renders the same picture as one in dark mode: before the plate, the light ramp
  began near-white and the drawing printed as a ghost with only its credit line legible.

  Runs of one tint collapse into a single style, widening until the message fits a budget of 200 `%c`
  arguments. That budget is the constraint, not taste: a per-cell tint needs ~1,800 on this drawing, and
  a console stops formatting long before that — at 716, Firefox printed the surplus styles as literal
  text under the art.

  Two traps, both handled: a `%` in the text is a format specifier and steals a style argument (the
  densest glyph used to be one), and a trailing newline adds a blank line under the art.

  `line-height: 0.8` keeps the rows tiling; at 1 there is a seam between block glyphs.

  The watermark is **on by default in development**: `<RedrickProvider>` prints it unless `banner={false}`,
  and stays silent in a production build. A developer should see which version they are against without
  asking for it; a shipped app should not write to a user's console on its own.

  **Breaking:** `WORDMARK` is now `ART`. The old name described block letters that no longer exist;
  `ART`, `RAMP`, `ART_TINTS` and `toneIndex` are exported so tests, stories and previews draw the same
  thing.

### Patch Changes

- @patricktabar/redrick-tokens@0.10.0

## 0.9.0

### Patch Changes

- @patricktabar/redrick-tokens@0.9.0

## 0.8.0

### Patch Changes

- @patricktabar/redrick-tokens@0.8.0

## 0.7.1

### Patch Changes

- c893c90: The console watermark prints no emoji.
  
  The rendered banner settled on three things — the wordmark, the version, the repository URL — and the
  octopus only survived as a conditional: on a machine with an emoji font it was prepended to the link, so the
  same module printed two different lines on two operating systems, and the one with the glyph was the one the
  design had rejected. `emojiSupported()` stays exported with its per-family probe and its canvas check, as the
  guard for the next time an icon is wanted; the watermark no longer consults it.
- @patricktabar/redrick-tokens@0.7.1

## 0.7.0

### Minor Changes

- 4bd3c74: `Avatar` gains `tone` and `variant`, and draws itself as ring → gap → fill.
  
  The fallback used to be `tone-neutral-subtle` on the page canvas: two greys a few points apart, so an
  avatar without a photograph read as an empty circle with a smudge in it, and no family accent could reach
  it. Now:
  
  - `tone` — `accent | info | success | warning | danger | neutral` (default `neutral`).
  - `variant` — `subtle` (default) fills with the tone's wash and inks `*-text`; `solid` fills with the tone
    and prints `on-solid`.
  - The circle is three layers: a **ring** (`box-shadow`, so nothing can clip it), a **2px gap** in the
    surface behind the avatar (`--rdk-avatar-gap-color`, default `bg-surface`, override it on another
    surface), and the **fill** — the photograph or the initials.
  - The ring width scales with the size (1px at xs/sm, 1.5px at md/lg, 2px at xl): a 1.5px ring on a 20px
    circle is a smudge, and a 1px ring on 56px disappears.
  - `Avatar.Group` keeps its overlap, now with the gap colour between the circles instead of a border.
- 66dc27d: `Badge` gains a fourth emphasis: **`surface`**.
  
  It is `outline`'s edge and `subtle`'s ink on the page's own surface instead of a transparent or tinted
  fill — the badge for a busy background (a row of coloured pills, a photograph, a tinted panel), where
  `subtle` disappears into what is behind it and `outline` lets the background through.
  
  The same slice closes a gap: `outline` had no `warning` rule, so a warning chip wore the neutral edge.
- dace682: A console watermark you opt into: `<RedrickProvider banner />` from `@patricktabar/redrick-react/devtools`.
  
  It prints the REDRICK wordmark, the version of the package that is actually running, and the repository — once,
  on mount, and only when `banner` is set. Importing the subpath or rendering the provider without the prop writes
  nothing; the entry is not in the barrel, so an app that never asks does not download it.
  
  The block is built to survive the place it lands in:
  
  - **The art carries no colour.** It inherits the devtools foreground, which is the only ink that is readable on
    both a white and a near-black console. The accent goes on the version and the link: `#b3232d` on light,
    `#ff7b7b` on dark, chosen with `matchMedia` and re-printed when the scheme changes.
  - **The octopus is conditional.** Console text has no GitHub mark, so 🐙 is the nearest thing — but it is a
    system font, and a machine without one draws a tofu box that reads as a bug. Each emoji family is checked
    individually (the obvious comma-list `document.fonts.check()` asks for all three at once and reports "no
    emoji" on two of the three platforms) and confirmed with a canvas width comparison; without a real glyph the
    line prints without it.
  - **The version is stamped at build time.** `build.mjs` writes the manifest's version into
    `dist/devtools/version.js`; nothing is typed by hand, so a release cannot ship a banner that names the
    previous one.
  
  `printBanner()` remains available for an app that wants the block on demand, and returns the unsubscribe for
  the scheme listener.
- 0cf3303: Prop vocabularies are exported, so a story can declare the same list the component accepts.
  
  Every family that owns a closed set of string values now exports it as a `const` array and derives its
  type from that array — `BUTTON_TONES` / `type Tone`, `BADGE_EMPHASES` / `type BadgeEmphasis`,
  `TEXT_ROLES` / `type TextRole`, `CONTROL_SIZES` / `type ControlSize`, and so on. The docs stories import
  those arrays for their Storybook `argTypes`, so a control cannot drift from the union.
  
  The new values are additive; the type aliases keep their names and their members.
- ec7fba7: The dialog scrim is pale instead of dark: the family's hue at 30% saturation and 95% lightness, over the
  blur, so the page behind grays out rather than going black. A plain `--rdk-color-overlay` is declared
  first, so a browser without relative colour syntax still gets a scrim.
  
  The corner close button moves to the panel's own padding, so the gap above it matches the gap the footer
  buttons keep from the bottom edge.
- 12847f8: `Spinner`: `comet` replaces `orbit`, the pulse dot is round and centred, and `variant` loses a value.
  
  **Breaking:** `variant="orbit"` is gone. A ring with a satellite on it read as a gear at 20px rather than
  as loading, so `comet` takes its meaning (waiting on something external): one short arc, a head at full
  ink and a tail that fades to nothing. `orbit` was the only value removed; `arc`, `dots` and `pulse` are
  unchanged. Under 0.x a breaking change lands as a minor, and the changesets fixed group moves the other
  packages with it.
  
  - `comet` is a conic gradient masked into a ring — the same machinery as `arc`, so the tail fades *along*
    the arc instead of stepping — with the head dot on the ring's centreline, drawn outside the mask so it
    caps the arc. `tone='duo'` puts the second tone in the tail and keeps the head at full ink.
  - `pulse` now renders its dot as a real `.rdk-spinner__core` element instead of `::before`. The old
    percentage height resolved against a second grid row created by the rings, so a 28px pulse drew a
    15.39 × 7.69px ellipse sitting above the centre; the core is square by `aspect-ratio` and placed by
    `place-items: center`. Measured after the fix: 15.39 × 15.39px, centre off the spinner's centre by
    0.00px.
  - The reduced-motion block in `spinner.css` had been pasted over itself: it repainted the arc, the dots
    and the orbit ring with the second tone and nested the pulse rules inside a selector list. It now stops
    the animations and hides only the pulse rings.
  
  `tools/size-budget.json`: `redrick-react` js 107.5k → 109.0k, css 83.0k → 84.0k. Main was already 0.4k
  over the js budget and 0.1k over the css one before this change; the comet and the pulse core add 0.2k
  and 0.4k on top.
- dfcaad2: `ThemeToggle`'s three glyphs are now one family, and the control takes `icons` and `labels` overrides.
  
  System was a filled half-disc with square corners, light a thin ring, dark a crescent: three stroke weights and
  three fills in a row, reading as three components instead of three states of one.
  
  - **One grid, one weight.** All three are drawn on the kit's 16-unit icon grid, inscribed in a 12-unit box, with a
    single 1.5px stroke (1.714 units at the 14px the control renders), one `stroke-linecap`, one `stroke-linejoin`,
    no fill. The stroke is set once on the `<svg>`; it cannot drift between states.
  - **Light** is a circle with eight rays; **dark** is a crescent whose outer arc is the circle the rays end on
    (r=6); **system** is a screen and its stand, 12 units wide like the other two.
  - They are drawn for 14px, the size the control actually renders — a 24-unit outline shrunk to a third turns its
    rays and its stand to mush.
  
  `icons?: { light?, dark?, system? }` and `labels?: { … }` replace a state at a time: pass `icons.light` and light
  alone changes. Both are optional — with neither, the rendered markup is byte-for-byte the shipped one — and every
  `labels` key is now optional, so a product renaming one word keeps the rest of the defaults.

### Patch Changes

- 0d45d77: The checkbox tick is drawn with a mask instead of a rotated L of borders.
  
  The L was 4×8px with fixed offsets, so it neither scaled with the box nor sat in its centre: at 20px it read
  as a small mark in the corner, at 14px it overflowed. The mask is centred by construction and scales with
  `--rdk-checkbox-size` at any size; the indeterminate bar is now a fraction of the box instead of 2px.
  
  The `size` control in the docs was also missing `lg`, which the stylesheet has always supported.
- 63ac569: `CodeEditor` draws its focus ring on the block, not on CodeMirror's inner editor.
  
  The theme put a 2px outline on `.cm-editor` with `outline-offset: -2px`. That element has no corner radius
  and sits inside a wrapper that clips, so the ring was a square-cornered rectangle cut off inside the
  rounded block: a rounded box with a rectangle floating in it, flush to the border instead of standing
  outside it. The ring is now on `.rdk-code-editor:focus-within` — 2px, offset 2px, following the block's
  `--rdk-radius-md` — and the theme sets `outline: none` on `.cm-editor.cm-focused`.
- 5c5564e: `ColorPicker.Trigger` now opens `ColorPicker.Popover`.
  
  React Aria 1.22's `ColorPicker` is a state provider and nothing more — its props are
  `StatelyColorPickerProps & SlotProps` and it renders the colour/area/slider/field/swatch contexts, with
  no `DialogTrigger` inside it. The trigger was therefore a plain `<button>` that no popover had been
  introduced to: on the built docs, `aria-expanded` was absent before **and** after a click and the
  `[role=dialog]` count stayed at 0. `Root` now owns the pair — open state, the trigger ref, the ids — so
  the trigger reports `aria-expanded`, and the popover is anchored to it and named by it
  (`aria-labelledby`). Measured on the same page after the fix: `aria-expanded="false"` → `"true"` on click,
  one `role="dialog"` element at 122 × 257px, presets at 24 × 24, and Escape returns both to closed.
  
  Wrapping the whole family in a `DialogTrigger` would have been shorter but wrong: its `PressResponder`
  reaches every pressable in the subtree, so the preset swatches inside the popover would have fired the
  trigger's `onPress` as well. Picking a preset now leaves the popover open.
  
  Two defects in the docs examples only became visible once the popover could mount, and are fixed with it:
  `ColorArea` asked for `saturation`/`lightness` and `ColorSlider` for `hue` on an RGB value, which throws
  `Unknown color channel` — both now run in `colorSpace='hsb'`; and `ColorSwatchPickerItem` renders the
  swatch it is handed rather than making one, so each story item now carries a `ColorPicker.Swatch` (the
  preset row was three 0 × 0 empty boxes).
- 7db388c: `DateField`, `DatePicker`, `DateRangePicker` and `TimeField` draw **one** box and **one** focus ring.
  
  The stylesheet gave `.rdk-date__group` and `.rdk-date__input` the same border, field background and focus
  outline, and the input lives inside the group: a rounded box inside a rounded box, with two red rings on
  focus. The group is the control now, and an input inside it is a bare row of segments. A field that is its
  own control keeps the box and the ring.
- 748a303: A menu section label takes the accent (`*-text`) instead of `fg-muted`: it is a heading for the items under
  it, and in a menu it is the one place where colour does structural work.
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
- 015fb92: The slider handle shows `cursor: grab`, `grabbing` while it is being dragged, and `not-allowed` when the
  slider is disabled. A handle is something you take hold of, and the cursor has to say so before the press.
- 5cf2fb9: The token field's caret gets a slot of its own. At the end of the value the caret sat in the zero-width space
  inside the last token's wrapper, so it read as part of the chip; it now clears the last chip by the container gap
  plus an input's inline padding (6px at the default scale).
- Updated dependencies [c80367c]
- Updated dependencies [4840cc1]
  - @patricktabar/redrick-tokens@0.7.0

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
