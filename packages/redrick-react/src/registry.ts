export type Tier = 'A' | 'B' | 'C' | 'D';
export type Status = 'planned' | 'styled' | 'tested';

export interface FamilyEntry {
  /** Redrick namespace: `table` → `<Table.Root>`, `.rdk-table__row` */
  id: string;
  name: string;
  tier: Tier;
  /** Every react-aria-components export this family wraps; the coverage gate checks this. */
  rac: string[];
  parts: string[];
  axes: { size: boolean; variant: boolean; tone: boolean };
  /** Documented component variables; filled when the family reaches `tested`. */
  vars: string[];
  status: Status;
}

type Row = [string, string, Tier, string[], string[], FamilyEntry['axes']];

/** Inventory of every family Redrick ships. Status is the progress bar, not the plan. */
const rows: Row[] = [
  ['button', 'Button', 'A', ['Button'], ['Root'], { size: true, variant: true, tone: true }],
  ['toggle-button', 'ToggleButton', 'A', ['ToggleButton', 'ToggleButtonGroup'], ['Root', 'Group'], { size: true, variant: true, tone: true }],
  ['link', 'Link', 'A', ['Link'], ['Root'], { size: true, variant: true, tone: true }],
  ['text-field', 'TextField', 'A', ['TextField', 'Input', 'Label', 'Text', 'FieldError'], ['Root', 'Label', 'Control', 'Description', 'Error'], { size: false, variant: false, tone: false }],
  ['text-area', 'TextArea', 'A', ['TextArea'], ['Root', 'Control'], { size: false, variant: false, tone: false }],
  ['search-field', 'SearchField', 'A', ['SearchField'], ['Root', 'Input', 'Clear'], { size: false, variant: false, tone: false }],
  ['number-field', 'NumberField', 'A', ['NumberField', 'Group', 'Input'], ['Root', 'Group', 'Input', 'Stepper'], { size: false, variant: false, tone: false }],
  ['checkbox', 'Checkbox', 'A', ['Checkbox', 'CheckboxField', 'CheckboxButton', 'CheckboxGroup'], ['Root', 'Box', 'Label', 'Group'], { size: false, variant: false, tone: false }],
  ['radio', 'Radio', 'A', ['Radio', 'RadioField', 'RadioButton', 'RadioGroup'], ['Root', 'Circle', 'Label', 'Group'], { size: false, variant: false, tone: false }],
  ['switch', 'Switch', 'A', ['Switch', 'SwitchField', 'SwitchButton'], ['Root', 'Track', 'Thumb'], { size: false, variant: false, tone: false }],
  ['slider', 'Slider', 'A', ['Slider', 'SliderTrack', 'SliderThumb', 'SliderFill', 'SliderOutput'], ['Root', 'Track', 'Fill', 'Thumb', 'Output'], { size: true, variant: false, tone: false }],
  ['form', 'Form', 'A', ['Form', 'FieldError'], ['Root', 'Error'], { size: false, variant: false, tone: false }],
  ['file-trigger', 'FileTrigger', 'A', ['FileTrigger', 'DropZone', 'DropIndicator'], ['Root', 'Trigger', 'DropTarget'], { size: false, variant: false, tone: false }],
  ['banner', 'Banner', 'A', [], ['Root', 'Title', 'Action', 'Dismiss'], { size: false, variant: true, tone: true }],
  ['typography', 'Typography', 'A', ['Heading', 'Text', 'Header', 'Label'], ['Heading', 'Text', 'Header'], { size: true, variant: false, tone: true }],
  ['dialog', 'Dialog', 'B', ['Dialog', 'DialogTrigger', 'Modal', 'ModalOverlay', 'Heading'], ['Root', 'Trigger', 'Overlay', 'Content', 'Title', 'Close'], { size: true, variant: true, tone: true }],
  ['sheet', 'Sheet', 'B', ['Sheet', 'SheetTrigger', 'SheetOverlay', 'SheetBackdrop', 'SheetContent'], ['Root', 'Trigger', 'Overlay', 'Content'], { size: true, variant: false, tone: false }],
  ['popover', 'Popover', 'B', ['Popover', 'OverlayArrow'], ['Root', 'Arrow'], { size: false, variant: false, tone: false }],
  ['tooltip', 'Tooltip', 'B', ['Tooltip', 'TooltipTrigger'], ['Root', 'Arrow'], { size: false, variant: false, tone: false }],
  ['menu', 'Menu', 'B', ['Menu', 'MenuTrigger', 'MenuItem', 'MenuSection', 'MenuLoadMoreItem', 'SubmenuTrigger'], ['Root', 'Trigger', 'Item', 'Section'], { size: false, variant: false, tone: false }],
  ['select', 'Select', 'B', ['Select', 'SelectValue', 'SelectionIndicator'], ['Root', 'Label', 'Trigger', 'Value', 'Popover', 'Item'], { size: true, variant: false, tone: false }],
  ['combo-box', 'ComboBox', 'B', ['ComboBox', 'ComboBoxValue', 'Autocomplete'], ['Root', 'Input', 'Toggle', 'Popover', 'Item'], { size: false, variant: false, tone: false }],
  ['tabs', 'Tabs', 'B', ['Tabs', 'TabList', 'Tab', 'TabPanel', 'TabPanels'], ['Root', 'List', 'Tab', 'Panel'], { size: true, variant: false, tone: false }],
  ['disclosure', 'Disclosure', 'B', ['Disclosure', 'DisclosureGroup', 'DisclosurePanel'], ['Root', 'Trigger', 'Panel', 'Group'], { size: false, variant: false, tone: false }],
  ['toast', 'Toast', 'B', ['UNSTABLE_Toast', 'UNSTABLE_ToastRegion', 'UNSTABLE_ToastContent', 'UNSTABLE_ToastList'], ['Region', 'Root', 'Title', 'Description', 'Close'], { size: false, variant: false, tone: false }],
  ['toolbar', 'Toolbar', 'B', ['Toolbar'], ['Root', 'Group'], { size: false, variant: false, tone: false }],
  ['breadcrumbs', 'Breadcrumbs', 'B', ['Breadcrumbs', 'Breadcrumb'], ['Root', 'Item', 'Separator'], { size: false, variant: false, tone: false }],
  ['color-picker', 'ColorPicker', 'B', ['ColorPicker', 'ColorArea', 'ColorSlider', 'ColorField', 'ColorThumb', 'ColorSwatch', 'ColorSwatchPicker', 'ColorSwatchPickerItem', 'ColorWheel', 'ColorWheelTrack'], ['Root', 'Trigger', 'Popover', 'Area', 'Slider', 'Field', 'Swatch', 'Wheel'], { size: true, variant: false, tone: false }],
  ['table', 'Table', 'C', ['Table', 'TableHeader', 'Column', 'TableBody', 'Row', 'Cell', 'ColumnResizer', 'ResizableTableContainer', 'TableLoadMoreItem', 'TableFooter'], ['Root', 'Header', 'Column', 'Body', 'Row', 'Cell', 'Resizer', 'Footer'], { size: true, variant: false, tone: false }],
  ['list-box', 'ListBox', 'C', ['ListBox', 'ListBoxItem', 'ListBoxSection', 'ListBoxLoadMoreItem'], ['Root', 'Item', 'Section'], { size: true, variant: false, tone: false }],
  ['grid-list', 'GridList', 'C', ['GridList', 'GridListItem', 'GridListSection', 'GridListHeader', 'GridListLoadMoreItem'], ['Root', 'Item', 'Section', 'Header'], { size: true, variant: false, tone: false }],
  ['tree', 'Tree', 'C', ['Tree', 'TreeItem', 'TreeItemContent', 'TreeSection', 'TreeHeader', 'TreeLoadMoreItem'], ['Root', 'Item', 'Section', 'ExpandButton'], { size: false, variant: false, tone: false }],
  ['navigation-tree', 'NavigationTree', 'C', ['NavigationTree', 'NavigationTreeItem', 'NavigationTreeItemContent', 'NavigationTreeSection', 'NavigationTreeHeader'], ['Root', 'Item', 'Section', 'Header'], { size: false, variant: false, tone: false }],
  ['tag-group', 'TagGroup', 'C', ['TagGroup', 'TagList', 'Tag'], ['Root', 'List', 'Tag', 'Remove'], { size: true, variant: true, tone: true }],
  ['token-field', 'TokenField', 'C', ['TokenField', 'TokenInput', 'Token', 'TokenFieldValue'], ['Root', 'Input', 'Token', 'Value'], { size: false, variant: false, tone: false }],
  ['progress-bar', 'ProgressBar', 'C', ['ProgressBar'], ['Root', 'Track', 'Fill', 'Label', 'Value'], { size: true, variant: false, tone: false }],
  ['meter', 'Meter', 'C', ['Meter'], ['Root', 'Track', 'Fill', 'Label', 'Value'], { size: true, variant: false, tone: false }],
  ['separator', 'Separator', 'C', ['Separator'], ['Root'], { size: false, variant: false, tone: false }],
  ['keyboard', 'Keyboard', 'C', ['Keyboard'], ['Root'], { size: true, variant: false, tone: false }],
  ['skeleton', 'Skeleton', 'C', [], ['Root'], { size: true, variant: false, tone: false }],
  ['scroll-area', 'ScrollArea', 'C', [], ['Root', 'Viewport'], { size: false, variant: false, tone: false }],
  ['calendar', 'Calendar', 'D', ['Calendar', 'CalendarGrid', 'CalendarGridHeader', 'CalendarGridBody', 'CalendarHeaderCell', 'CalendarHeading', 'CalendarMonthPicker', 'CalendarYearPicker', 'CalendarCell'], ['Root', 'Heading', 'Grid', 'Cell'], { size: true, variant: false, tone: false }],
  ['range-calendar', 'RangeCalendar', 'D', ['RangeCalendar'], ['Root', 'Grid', 'Cell'], { size: true, variant: false, tone: false }],
  ['date-field', 'DateField', 'D', ['DateField', 'DateInput', 'DateSegment'], ['Root', 'Group', 'Segment'], { size: false, variant: false, tone: false }],
  ['time-field', 'TimeField', 'D', ['TimeField'], ['Root', 'Group', 'Segment'], { size: false, variant: false, tone: false }],
  ['date-picker', 'DatePicker', 'D', ['DatePicker'], ['Root', 'Group', 'Button', 'Popover', 'Calendar'], { size: true, variant: false, tone: false }],
  ['date-range-picker', 'DateRangePicker', 'D', ['DateRangePicker'], ['Root', 'Group', 'Button', 'Popover', 'RangeCalendar'], { size: true, variant: false, tone: false }],
];

/** Families that have shipped: documented component variables, status set to tested. */
const shipped: Record<string, string[]> = {
  button: ['--rdk-button-bg', '--rdk-button-fg', '--rdk-button-radius', '--rdk-button-height'],
  typography: ['--rdk-font-size-body-md', '--rdk-line-height-body-md', '--rdk-font-weight-body-md'],
  link: ['--rdk-link-fg', '--rdk-link-bg', '--rdk-link-border', '--rdk-link-decoration'],
  'text-field': ['--rdk-field-border', '--rdk-field-radius', '--rdk-field-height'],
  'text-area': ['--rdk-textarea-min-height'],
  switch: ['--rdk-switch-track-w', '--rdk-switch-thumb', '--rdk-switch-bg-on'],
  checkbox: ['--rdk-checkbox-size', '--rdk-checkbox-radius', '--rdk-checkbox-bg-on'],
  radio: ['--rdk-radio-size', '--rdk-radio-border', '--rdk-radio-on'],
  'number-field': ['--rdk-number__group', '--rdk-number__stepper'],
  'search-field': ['--rdk-search__input', '--rdk-search__clear'],
  'toggle-button': ['--rdk-button-bg', '--rdk-button-fg'],
  slider: ['--rdk-slider-track-h', '--rdk-slider-thumb', '--rdk-slider-fill'],
  banner: ['--rdk-banner-bg', '--rdk-banner-border', '--rdk-banner-fg', '--rdk-banner-padding'],
  form: ['--rdk-form__actions', '--rdk-form__error'],
  dialog: ['--rdk-dialog__overlay', '--rdk-dialog__panel'],
  tooltip: ['--rdk-tooltip-bg', '--rdk-tooltip-fg'],
  popover: ['--rdk-popover__panel'],
  select: ['--rdk-select__trigger', '--rdk-select__item'],
  menu: ['--rdk-menu__item', '--rdk-menu__popover'],
  'combo-box': ['--rdk-combobox__group', '--rdk-combobox__input'],
  tabs: ['--rdk-tabs-indicator'],
};

export const registry: FamilyEntry[] = rows.map(([id, name, tier, rac, parts, axes]) => {
  const vars = shipped[id] ?? [];
  return { id, name, tier, rac, parts, axes, vars, status: vars.length ? 'tested' : 'planned' };
});

export const familiesInTier = (tier: Tier) => registry.filter((family) => family.tier === tier);
