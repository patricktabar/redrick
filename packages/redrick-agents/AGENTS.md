<!-- REDRICK-AGENTS-GENERATED: refresh with `npx @patricktabar/redrick-agents init --force` -->
# AGENTS.md

Redrick is a React component library: nine packages, 116 component families, one token source.
This file is what an agent needs before writing code that uses it. It is **generated** from the registry —
the table at the bottom is the inventory, never a hand-kept list.

## Install

```bash
pnpm add @patricktabar/redrick-react @patricktabar/redrick-tokens
```

Peer requirement: React 19. Stylesheets arrive with each family; the tokens ship as one CSS file.

## Two imports per consumer

```tsx
import '@patricktabar/redrick-tokens/tokens.css';   // once, at the app root
import { Button } from '@patricktabar/redrick-react/button';
```

Each family is its own subpath package: importing `Button` does not pull in the table, the charts or the
calendar. Never import from the package root in application code — it exists for convenience in prototypes
and it is the slow path.

## Development tools (development only)

`@patricktabar/redrick-react/devtools` carries the console watermark and the inspection window — there is
no separate package to install. Mount the window once at the app root in development; it prints the watermark
and one `console.info` line with the shortcut (`Ctrl+Shift+D`), and in a production build it renders its
children and nothing else (`force` overrides that for staging and QA):

```tsx
import { RedrickDevTools } from '@patricktabar/redrick-react/devtools';

<RedrickDevTools shortcut='Ctrl+Shift+D'><App /></RedrickDevTools>;
```

Wrapping the app in `<RedrickDevTools>` (or `RedrickProvider`, which prints the watermark alone, with
`hideBanner` to turn it off) is what puts the watermark in the console: an app that skips both never shows it.
`highlightParts()` and `outlineCustom()` box the parts and flag elements added inside a Redrick tree; both
skip the window's own subtree. See the **Devtools** guide.

## The rules, in order of how often they are broken

1. **No styling system of your own.** The library is plain CSS with `--rdk-*` custom properties and
   `data-*` state attributes. Do not add Tailwind, CSS-in-JS, or a utility layer beside it. If a component
   does not fit, compose the parts or open an issue — do not restyle it with a class of your own.
2. **Tokens, never literals.** Colour, space, radius, type and elevation come from `var(--rdk-…)`. A hex
   value in application code is a defect, and it is the one this library can detect: the build fails on a
   `var(--rdk-*)` that does not exist.
3. **Behaviour comes from React Aria.** If you need focus management, keyboard navigation, a listbox, a
   combobox — use the family we ship. Do not re-implement a widget's keyboard contract.
4. **State is an attribute.** `data-selected`, `data-disabled`, `data-size`, `data-tone`. A component's
   appearance is driven by these, so styling by `:has()` or by a class you add is a change the library will
   overwrite on the next release.
5. **Text roles, not sizes.** `<Text role="body-sm">`, not `fontSize: 14`. A role carries family, size,
   weight, line height and letter spacing together; mixing a size from one role with the family of another
   is how a type ramp stops being one.

## Layout conventions

- **Serif is display.** `display-*` and `headline-*` are serif; `title-*` and everything a control says is
  sans; identifiers and code are mono.
- **Controls are rectangular.** `rounded` is the ladder; `pill` is a mode the component opts into
  (`shape="pill"`), never the default.
- **Density multiplies space**, not type: `[data-rdk-density]` on a container changes heights and gaps.
- **Surfaces are a ladder, not a colour.** Five roles on four steps of the family's ramp:
  `bg-raised` (overlays, a card inside a card), `bg-surface` (cards, tables, toolbars), `bg-canvas`
  (the page), `bg-sunken` (wells, table headers, code blocks), `bg-field` (the fill of a control).
  Choose by what the container is, not by how far it should look from the page; three nested levels is
  the ceiling, and a shadow never substitutes for a level. Hover and active step to `bg-hover` /
  `bg-active` without changing role.

## Sizes

One ladder, in tokens: `2xs 24 · xs 28 · sm 32 · md 40 · lg 48 · xl 56`, multiplied by the density scale.
A family declares the subset it supports — controls take `sm | md | lg`, avatars `xs…xl`. Do not invent a
height between two steps.

## Verify before you claim it works

```bash
pnpm build          # typecheck + bundle, and regenerates the subpath exports
pnpm test           # 191 unit tests, including every token reference
pnpm docs:build     # Storybook, which is where a family is judged
```

A component change is not done until a screenshot in both schemes says so. Measure with
`getComputedStyle` and `getBoundingClientRect` before judging the picture: the eye is wrong about alignment
more often than the coordinates are.

## Inventory

| Family | Import | Parts | Tier |
| --- | --- | --- | --- |
| `ActionButton` | `@patricktabar/redrick-react/action-button` | `Root` `Group` | D |
| `ActionOverlay` | `@patricktabar/redrick-react/action-overlay` | `Root` `Actions` | B |
| `Agent` | `@patricktabar/redrick-react/agent` | `Root` | D |
| `AppShell` | `@patricktabar/redrick-react/app-shell` | `Root` `Header` `Content` | B |
| `Artifact` | `@patricktabar/redrick-react/artifact` | `Root` | D |
| `Attachment` | `@patricktabar/redrick-react/attachment` | `Root` | D |
| `AudioPlayer` | `@patricktabar/redrick-react/audio-player` | `Root` | D |
| `Avatar` | `@patricktabar/redrick-react/avatar` | `Root` `Image` `Fallback` `Group` | A |
| `Badge` | `@patricktabar/redrick-react/badge` | `Root` | C |
| `Banner` | `@patricktabar/redrick-react/banner` | `Root` `Title` `Action` `Dismiss` | A |
| `Block` | `@patricktabar/redrick-react/block` | `Root` `Gutter` `Add` `Handle` `Content` `DropIndicator` `List` `Live` | C |
| `Breadcrumbs` | `@patricktabar/redrick-react/breadcrumbs` | `Root` `Item` `Separator` | B |
| `Bubble` | `@patricktabar/redrick-react/bubble` | `Root` | C |
| `Button` | `@patricktabar/redrick-react/button` | `Root` | A |
| `Calendar` | `@patricktabar/redrick-react/calendar` | `Root` `Heading` `Grid` `Cell` | D |
| `CanvasNode` | `@patricktabar/redrick-react/canvas-node` | `Root` `Kicker` `Title` `Meta` `Status` `Footer` | D |
| `Card` | `@patricktabar/redrick-react/card` | `Root` `Media` `Header` `Body` `Footer` | A |
| `Carousel` | `@patricktabar/redrick-react/carousel` | `Root` | D |
| `Checkbox` | `@patricktabar/redrick-react/checkbox` | `Root` `Box` `Label` `Group` | A |
| `ClipboardButton` | `@patricktabar/redrick-react/clipboard` | `Root` | C |
| `CloseButton` | `@patricktabar/redrick-react/close-button` | `Root` | A |
| `CodeBlock` | `@patricktabar/redrick-react/code-block` | `Root` | B |
| `CodeEditor` | `@patricktabar/redrick-react/code-editor` | `Root` | D |
| `ColorPicker` | `@patricktabar/redrick-react/color-picker` | `Root` `Trigger` `Popover` `Area` `Slider` `Field` `Swatch` `Wheel` | B |
| `ComboBox` | `@patricktabar/redrick-react/combo-box` | `Root` `Input` `Toggle` `Popover` `Item` | B |
| `CommandMenu` | `@patricktabar/redrick-react/command-menu` | `Root` `Editor` `Popover` `List` `Empty` | B |
| `Comment` | `@patricktabar/redrick-react/comment` | `Root` | C |
| `Commit` | `@patricktabar/redrick-react/commit` | `Root` | D |
| `ContextualHelp` | `@patricktabar/redrick-react/contextual-help` | `Root` | D |
| `CreditCard` | `@patricktabar/redrick-react/credit-card` | `Root` | D |
| `DateField` | `@patricktabar/redrick-react/date-field` | `Root` `Group` `Segment` | D |
| `DatePicker` | `@patricktabar/redrick-react/date-picker` | `Root` `Group` `Button` `Popover` `Calendar` | D |
| `DateRangePicker` | `@patricktabar/redrick-react/date-range-picker` | `Root` `Group` `Button` `Popover` `RangeCalendar` | D |
| `DateTimePicker` | `@patricktabar/redrick-react/datetime-picker` | `Root` `Label` `Group` `Input` `StartInput` `Separator` `EndInput` `Segment` `Button` `Popover` `Description` `Error` | B |
| `DescriptionList` | `@patricktabar/redrick-react/description-list` | `Root` `Item` | D |
| `RedrickDevTools` | `@patricktabar/redrick-react/devtools` | `Root` | A |
| `Dialog` | `@patricktabar/redrick-react/dialog` | `Root` `Trigger` `Overlay` `Content` `Title` `Close` | B |
| `Disclosure` | `@patricktabar/redrick-react/disclosure` | `Root` `Trigger` `Panel` `Group` | B |
| `Editable` | `@patricktabar/redrick-react/editable` | `Root` `Label` `Preview` `Input` `Controls` `Submit` `Cancel` `Edit` | A |
| `FileTrigger` | `@patricktabar/redrick-react/file-trigger` | `Root` `Trigger` `DropTarget` `FileInput` | A |
| `Filter` | `@patricktabar/redrick-react/filter` | `Root` `Group` `Rule` `Field` `Operator` `Value` `AddRule` `RemoveRule` `Combinator` `Bar` `Pills` `Pill` `Builder` | B |
| `FloatingPanel` | `@patricktabar/redrick-react/floating-panel` | `Root` | D |
| `Form` | `@patricktabar/redrick-react/form` | `Root` `Error` | A |
| `Grid` | `@patricktabar/redrick-react/grid` | `Root` | D |
| `GridList` | `@patricktabar/redrick-react/grid-list` | `Root` `Item` `Section` `Header` | C |
| `Icon` | `@patricktabar/redrick-react/icon` | `Root` | A |
| `InfoState` | `@patricktabar/redrick-react/info-state` | `Root` | C |
| `Keyboard` | `@patricktabar/redrick-react/keyboard` | `Root` | C |
| `Link` | `@patricktabar/redrick-react/link` | `Root` | A |
| `ListBox` | `@patricktabar/redrick-react/list-box` | `Root` `Item` `Section` | C |
| `Marker` | `@patricktabar/redrick-react/marker` | `Root` | D |
| `Marquee` | `@patricktabar/redrick-react/marquee` | `Root` | D |
| `Masonry` | `@patricktabar/redrick-react/masonry` | `Root` `Item` | D |
| `Menu` | `@patricktabar/redrick-react/menu` | `Root` `Trigger` `ContextTrigger` `Item` `Section` | B |
| `Message` | `@patricktabar/redrick-react/message` | `Root` | C |
| `MessageScroller` | `@patricktabar/redrick-react/message-scroller` | `Root` `Item` | C |
| `Meter` | `@patricktabar/redrick-react/meter` | `Root` `Track` `Fill` `Label` `Value` | C |
| `MetricsCard` | `@patricktabar/redrick-react/metrics-card` | `Root` | C |
| `NavigationTree` | `@patricktabar/redrick-react/navigation-tree` | `Root` `Item` `Section` `Header` | C |
| `NumberField` | `@patricktabar/redrick-react/number-field` | `Root` `Group` `Input` `Stepper` | A |
| `Page` | `@patricktabar/redrick-react/page` | `Root` `Header` `Content` | D |
| `Pagination` | `@patricktabar/redrick-react/pagination` | `Root` `Item` `Prev` `Next` `Ellipsis` | A |
| `Pattern` | `@patricktabar/redrick-react/pattern` | `Root` | D |
| `Persona` | `@patricktabar/redrick-react/persona` | `Root` | C |
| `PinInput` | `@patricktabar/redrick-react/pin-input` | `Root` | B |
| `Popover` | `@patricktabar/redrick-react/popover` | `Root` `Arrow` | B |
| `ProgressBar` | `@patricktabar/redrick-react/progress-bar` | `Root` `Track` `Fill` `Label` `Value` | C |
| `PromptInput` | `@patricktabar/redrick-react/prompt-input` | `Root` | C |
| `PropertyGrid` | `@patricktabar/redrick-react/property-grid` | `Root` `Row` | B |
| `QRCode` | `@patricktabar/redrick-react/qr-code` | `Root` | D |
| `Radio` | `@patricktabar/redrick-react/radio` | `Root` `Circle` `Label` `Group` | A |
| `RangeCalendar` | `@patricktabar/redrick-react/range-calendar` | `Root` `Grid` `Cell` | D |
| `Rating` | `@patricktabar/redrick-react/rating` | `Root` | B |
| `Schedule` | `@patricktabar/redrick-react/schedule` | `Root` `Header` `Title` `Nav` `ViewSwitcher` `Views` `MonthGrid` `WeekGrid` `AllDayRow` `EventBlock` | B |
| `ScrollArea` | `@patricktabar/redrick-react/scroll-area` | `Root` `Viewport` | C |
| `ScrollField` | `@patricktabar/redrick-react/scroll-field` | `Root` | B |
| `SearchField` | `@patricktabar/redrick-react/search-field` | `Root` `Label` `Control` | A |
| `SegmentedControl` | `@patricktabar/redrick-react/segmented-control` | `Root` `Item` | B |
| `Select` | `@patricktabar/redrick-react/select` | `Root` `Label` `Trigger` `Value` `Popover` `Item` | B |
| `SelectPanel` | `@patricktabar/redrick-react/select-panel` | `Root` `Label` `Trigger` `Popover` `Search` `List` `Footer` | B |
| `Separator` | `@patricktabar/redrick-react/separator` | `Root` | C |
| `Sheet` | `@patricktabar/redrick-react/sheet` | `Root` `Trigger` `Overlay` `Content` | B |
| `SidePeek` | `@patricktabar/redrick-react/side-peek` | `Root` `Trigger` `Panel` `ModeSwitch` | B |
| `Sidebar` | `@patricktabar/redrick-react/sidebar` | `Root` `Section` `Item` `Group` `Footer` | B |
| `Skeleton` | `@patricktabar/redrick-react/skeleton` | `Root` | C |
| `Slider` | `@patricktabar/redrick-react/slider` | `Root` `Track` `Fill` `Thumb` `Output` | A |
| `SpeechInput` | `@patricktabar/redrick-react/speech-input` | `Root` | D |
| `SpeedDial` | `@patricktabar/redrick-react/speed-dial` | `Root` | D |
| `Spinner` | `@patricktabar/redrick-react/spinner` | `Root` | A |
| `SplitButton` | `@patricktabar/redrick-react/split-button` | `Root` | D |
| `SplitView` | `@patricktabar/redrick-react/split-view` | `Root` | D |
| `Status` | `@patricktabar/redrick-react/status` | `Root` | C |
| `Stepper` | `@patricktabar/redrick-react/stepper` | `Root` `Step` | A |
| `Switch` | `@patricktabar/redrick-react/switch` | `Root` `Track` `Thumb` | A |
| `Table` | `@patricktabar/redrick-react/table` | `Root` `Header` `Column` `Body` `Row` `Cell` `Resizer` `Footer` | C |
| `Tabs` | `@patricktabar/redrick-react/tabs` | `Root` `List` `Tab` `Panel` | B |
| `NavTabs` | `@patricktabar/redrick-react/tabs-nav` | `Root` `Link` | B |
| `TagGroup` | `@patricktabar/redrick-react/tag-group` | `Root` `List` `Tag` `Remove` | C |
| `TagsInput` | `@patricktabar/redrick-react/tags-input` | `Root` | B |
| `TextArea` | `@patricktabar/redrick-react/text-area` | `Root` `Label` `Control` `Description` `Error` `Count` | A |
| `TextField` | `@patricktabar/redrick-react/text-field` | `Root` `Label` `Group` `Addon` `Control` `Clear` `Description` `Error` `Count` | A |
| `ThemeToggle` | `@patricktabar/redrick-react/theme-toggle` | `Root` | C |
| `Tile` | `@patricktabar/redrick-react/tile` | `Root` | D |
| `TimeField` | `@patricktabar/redrick-react/time-field` | `Root` `Group` `Segment` | D |
| `Timeline` | `@patricktabar/redrick-react/timeline` | `Root` `Item` | C |
| `Timer` | `@patricktabar/redrick-react/timer` | `Root` | C |
| `Toast` | `@patricktabar/redrick-react/toast` | `Region` `Root` `Title` `Description` `Close` | B |
| `ToggleButton` | `@patricktabar/redrick-react/toggle-button` | `Root` `Group` | A |
| `TokenField` | `@patricktabar/redrick-react/token-field` | `Root` `Input` `Token` `Value` | C |
| `Toolbar` | `@patricktabar/redrick-react/toolbar` | `Root` `Group` | B |
| `Tooltip` | `@patricktabar/redrick-react/tooltip` | `Root` `Arrow` | B |
| `Trace` | `@patricktabar/redrick-react/trace` | `Root` `Item` | C |
| `TransferList` | `@patricktabar/redrick-react/transfer-list` | `Root` `Panel` `Rail` | A |
| `Tree` | `@patricktabar/redrick-react/tree` | `Root` `Item` `Section` `ExpandButton` | C |
| `Typography` | `@patricktabar/redrick-react/typography` | `Heading` `Text` `Header` `Label` `Blockquote` `Mark` `Highlight` | A |
| `VideoPlayer` | `@patricktabar/redrick-react/video-player` | `Root` | D |

Tier A–D is the audit depth, not a quality ranking. **116** families across the tiers
(A: 25, B: 30, C: 29, D: 32); 77 of them carry unit tests, the rest are verified through Storybook.

## Where the rest is written down

- `DESIGN.md` — the tokens in the schema design tools read, generated from the same source as the CSS.
- `docs/ai-surfaces.md` — why the AI-surface families exist and what they compose.
- `ROADMAP.md` — what is shipped, what is a pattern rather than a family, and the decisions behind both.
- The MCP server (`@patricktabar/redrick-mcp`) — the same knowledge, answerable.
