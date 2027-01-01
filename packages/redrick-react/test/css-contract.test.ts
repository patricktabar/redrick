import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The component CSS has to match the DOM React Aria actually renders. Two kinds of selector quietly
 * stop matching when the library changes its internals — and a selector that matches nothing is not an
 * error anywhere, it is just a style that silently never applies.
 *
 * This is not hypothetical: every state style in `calendar.css` and `range-calendar.css` targeted
 * `[data-selected] > div`, and React Aria 1.22 puts `data-selected` on the div itself. Selection was
 * invisible in both calendars for as long as the selectors had been wrong.
 */
const ROOT = process.cwd();
const CSS_DIRS = [join(ROOT, 'src/components'), join(ROOT, 'src/styles')];

const cssFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return cssFiles(path);
    return path.endsWith('.css') ? [path] : [];
  });

const files = CSS_DIRS.flatMap(cssFiles);

describe('component CSS matches the DOM it styles', () => {
  it('has files to check', () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it('never reaches into a child of unknown shape to apply state', () => {
    const offenders = files.filter((file) => /> (div|span)\b/.test(readFileSync(file, 'utf8')));
    expect(offenders.map((file) => file.slice(ROOT.length + 1))).toEqual([]);
  });

  /*
   * Direction is the stylesheet's half of RTL. A physical `margin-left` is a bug in an Arabic page, and
   * it is invisible in every screenshot taken in English, so it is banned by machine rather than by
   * review. The two exceptions measure physical boxes for a sliding indicator: the hook must know
   * where the element actually is, in both directions.
   */
  it('uses logical properties for anything on a side', () => {
    const SIDE = /(?:margin|padding|border)-(?:left|right)\b|text-align:\s*(?:left|right)\b/;
    const PHYSICAL_SIDE = /^\s*(?:left|right):\s*([^;]+);/gm;
    const MEASUREMENT_HOOKS = new Set([
      'components/segmented-control/segmented-control.css',
      'components/tabs/tabs.css',
    ]);

    const offenders = [];
    for (const file of files) {
      const id = file.slice(file.indexOf('/src/') + 5);
      const css = readFileSync(file, 'utf8');
      if (SIDE.test(css)) offenders.push(`${id} — physical side property`);
      for (const match of css.matchAll(PHYSICAL_SIDE)) {
        const value = (match[1] ?? '').trim();
        if (value === '0' && MEASUREMENT_HOOKS.has(id)) continue;
        offenders.push(`${id} — ${match[0].trim()}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('never selects on a generated React Aria class name', () => {
    const offenders = files.filter((file) => /\.react-aria-/.test(readFileSync(file, 'utf8')));
    expect(offenders.map((file) => file.slice(ROOT.length + 1))).toEqual([]);
  });

  it('raises interactive controls to the touch floor on a coarse pointer', () => {
    const base = readFileSync(join(ROOT, 'src/styles/base.css'), 'utf8');
    const coarse = /@media \(pointer: coarse\) \{[\s\S]*--rdk-space-control-height: var\(--rdk-space-touch-floor\)/.test(base);
    expect(coarse).toBe(true);
    // The token itself must exist in the built sheet, or the rule resolves to nothing.
    const tokens = readFileSync(join(ROOT, '..', 'redrick-tokens', 'dist', 'tokens.css'), 'utf8');
    expect(tokens).toContain('--rdk-space-touch-floor');
  });
});

describe('layer order', () => {
  it('puts the default theme below the variants', () => {
    const layers = readFileSync(join(ROOT, 'src/styles/layers.css'), 'utf8');
    const declared = layers.match(/@layer\s+([^;]+);/)?.[1] ?? '';
    const order = declared.split(',').map((entry) => entry.trim());
    expect(order).toContain('rdk.tokens');
    expect(order).toContain('rdk.theme.default');
    expect(order).toContain('rdk.theme.variant');
    expect(order.indexOf('rdk.theme.default')).toBeGreaterThan(order.indexOf('rdk.tokens'));
    expect(order.indexOf('rdk.theme.default')).toBeLessThan(order.indexOf('rdk.theme.variant'));
  });
});

describe('the skeleton sweep is visible in every scheme', () => {
  const base = readFileSync(join(ROOT, 'src/styles/base.css'), 'utf8');
  const skeleton = readFileSync(join(ROOT, 'src/components/skeleton/skeleton.css'), 'utf8');

  it('derives the sheen from the base instead of pairing two ramp steps', () => {
    // `bg-sunken` and `bg-hover` are the same step in light, so the sweep used to travel between two identical
    // colours. A pair from the ramp can always collapse that way again; a mix of two ends cannot.
    expect(base).toMatch(/--rdk-skeleton-sheen:\s*color-mix\(/);
    expect(base).toMatch(/--rdk-skeleton-base:\s*var\(--rdk-color-bg-sunken\)/);
  });

  it('paints the line with the two skeleton ends, not with hover', () => {
    const gradient = skeleton.slice(skeleton.indexOf('linear-gradient'), skeleton.indexOf('background-size'));
    expect(gradient).toContain('--rdk-skeleton-base');
    expect(gradient).toContain('--rdk-skeleton-sheen');
    expect(gradient).not.toContain('--rdk-color-bg-hover');
  });
});

describe('a link icon is sized like every other icon', () => {
  it('carries the same > svg rule a button has', () => {
    const link = readFileSync(join(ROOT, 'src/components/link/link.css'), 'utf8');
    expect(link).toMatch(/\.rdk-link__icon\s*>\s*svg\s*\{[^}]*inline-size:/);
  });
});

describe('a background image on a bordered control does not tile', () => {
  const surfaces = readFileSync(join(ROOT, 'src/styles/surfaces.css'), 'utf8');

  it('pins the sheen to one tile of the border box', () => {
    /*
     * A background image is sized to the padding box, painted across the border box and repeated by
     * default. On a control with a 1px transparent border that leaves the last pixel row and column
     * filled by the next tile's 0% stop — measured on a soft button, the bottom row read
     * rgb(230,227,226) against a fill of rgb(241,238,237), which looks like a border that does not
     * follow the radius.
     */
    const sheen = surfaces.slice(surfaces.indexOf('[data-rdk-sheen]'), surfaces.indexOf('}', surfaces.indexOf('[data-rdk-sheen]')));
    expect(sheen).toContain('background-repeat: no-repeat');
    expect(sheen).toContain('background-origin: border-box');
  });
});

describe('accent-9 is a fill, accent-11 is the ink', () => {
  /**
   * Step 9 is the solid fill: as text on the canvas it measures 4.45:1, under the 4.5:1 floor — which is exactly
   * what a consumer's audit reported. Text takes step 11 (`--rdk-color-fg-accent`, which is what `fg.accent`
   * already points at); step 9 belongs on backgrounds and borders.
   */
  it('is never painted as text in a component', () => {
    const offenders = files
      // Anchored at the declaration, so `border-color` and `background-color` are not mistaken for text.
      .filter((file) => /^\s*color:\s*var\(--rdk-color-accent-9\)/m.test(readFileSync(file, 'utf8')))
      .map((file) => file.replace(`${ROOT}/`, ''));
    expect(offenders).toEqual([]);
  });
});

describe('the field stack keeps one vertical rhythm', () => {
  /*
   * A label, a control and a message are a stack, and the gap between them is the field's, not each
   * family's. Seven of the ten field families wrote `--rdk-space-100` (4px) by hand while the `.rdk-field`
   * stack used `--rdk-space-field-gap` (8px), so two fields side by side in a form sat at different
   * heights. The token is the only rhythm allowed here.
   */
  const stacks: [string, string][] = [
    ['components/text-field/text-field.css', '.rdk-field'],
    ['components/select/select.css', '.rdk-select'],
    ['components/combo-box/combo-box.css', '.rdk-combobox'],
    ['components/date-field/date-field.css', '.rdk-date'],
    ['components/pin-input/pin-input.css', '.rdk-pin'],
    ['components/tags-input/tags-input.css', '.rdk-tags-input'],
    ['components/token-field/token-field.css', '.rdk-token-field'],
    ['components/scroll-field/scroll-field.css', '.rdk-scroll-field'],
    ['components/search-field/search-field.css', '.rdk-search'],
  ];

  it.each(stacks)('%s takes its gap from the field-gap token', (file, selector) => {
    const css = readFileSync(join(ROOT, 'src', file), 'utf8');
    const start = css.indexOf(`\n  ${selector} {`);
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf('}', start));
    expect(block).toMatch(/gap: var\(--rdk-(?:space-)?field-gap\)/);
    expect(block).not.toContain('--rdk-space-100');
  });

  /*
   * The gap is only half of the alignment: a label without the token's line-height sits 2px shorter than
   * one with it, so the control under it starts 2px higher in a two-column form. The label type is the
   * label-md role in every family, not a per-family guess.
   */
  const labels: [string, string][] = [
    ['components/select/select.css', '.rdk-select__label'],
    ['components/combo-box/combo-box.css', '.rdk-combobox__label'],
    ['components/date-field/date-field.css', '.rdk-date__label'],
    ['components/pin-input/pin-input.css', '.rdk-pin__label'],
    ['components/tags-input/tags-input.css', '.rdk-tags-input__label'],
    ['components/token-field/token-field.css', '.rdk-token-field__label'],
    ['components/scroll-field/scroll-field.css', '.rdk-scroll-field__label'],
    ['components/search-field/search-field.css', '.rdk-search__label'],
  ];

  it.each(labels)('%s names the label-md role', (file, selector) => {
    const css = readFileSync(join(ROOT, 'src', file), 'utf8');
    const start = css.indexOf(`\n  ${selector} {`);
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf('}', start));
    expect(block).toContain('font-size: var(--rdk-font-size-label-md)');
    // The line box, tracking and weight are one shared contract in base.css, composed by the part.
    expect(block).not.toContain('line-height:');
    expect(block).not.toContain('letter-spacing:');
    expect(block).not.toContain('font-weight:');
  });
});

describe('the card header→body step is a fixed 12px', () => {
  /*
   * #411. The body's top padding was the 4px/6px rhythm of the inner parts, so a title sat almost on top of
   * its content — tighter than the 12px a consumer already had. The step is now the block step between a
   * heading and its content, and it is fixed: `padding='lg'` widens the edges, not the title-to-body gap.
   */
  const css = readFileSync(join(ROOT, 'src/components/card/card.css'), 'utf8');

  it('sets the body top padding to the 12px block step, with the bottom unchanged', () => {
    const start = css.indexOf('\n  .rdk-card__body {');
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf('}', start)).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(block).toContain('padding-block-start: var(--rdk-space-300)');
    expect(block).toContain('padding-block-end: var(--rdk-space-150)');
    expect(block).not.toContain('--rdk-card-pad');
  });

  it('does not override the step when a body follows a header', () => {
    expect(css).not.toMatch(/\.rdk-card__header\s*\+\s*\.rdk-card__body\s*\{/);
  });

  it('keeps the header free of bottom padding that would add to the step', () => {
    const start = css.indexOf('\n  .rdk-card__header {');
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf('}', start));
    expect(block).not.toMatch(/padding-block-end|padding-block:/);
  });
});

describe('the field message is one typographic role', () => {
  /*
   * The hint and the error under a field are body-sm at the body-sm line height, with no margin — the
   * stack's gap already spaces them. Four families had written their own: two skipped the line height and
   * one coloured the error with a tone token instead of the fg token. An invalid field turns its own
   * hint to the danger ink, so a consumer does not need a second element to say what went wrong.
   */
  const messages: [string, string, string, string][] = [
    ['components/text-field/text-field.css', '.rdk-field', '.rdk-field__hint', '.rdk-field__error'],
    ['components/date-field/date-field.css', '.rdk-date', '.rdk-date__hint', '.rdk-date__error'],
    ['components/pin-input/pin-input.css', '.rdk-pin', '.rdk-pin__description', '.rdk-pin__error'],
    ['components/tags-input/tags-input.css', '.rdk-tags-input', '.rdk-tags-input__description', '.rdk-tags-input__error'],
  ];

  it.each(messages)('%s: hint and error share the role', (file, root, hint, error) => {
    const css = readFileSync(join(ROOT, 'src', file), 'utf8');
    const blockOf = (selector: string) => {
      const start = css.indexOf(`\n  ${selector} {`);
      expect(start, selector).toBeGreaterThan(-1);
      return css.slice(start, css.indexOf('}', start));
    };
    for (const selector of [hint, error]) {
      const block = blockOf(selector);
      expect(block).toContain('font-size: var(--rdk-font-size-body-sm)');
      expect(block).toContain('line-height: var(--rdk-line-height-body-sm)');
      expect(block).toContain('margin: 0');
    }
    expect(blockOf(hint)).toContain('color: var(--rdk-color-fg-muted)');
    expect(blockOf(error)).toContain('color: var(--rdk-color-fg-danger)');
    // The error variant: the root's data-invalid turns the hint itself.
    expect(css).toContain(`${root}[data-invalid] ${hint}`);
  });

  /*
   * The dividers rhythm applies to the panel's content children; the corner X is absolute and sits on
   * its own inset (the panel's padding), so it must stay out of that margin — with it, the close button
   * landed 12px below the title it is meant to sit beside.
   */
  it('keeps the dialog close button out of the dividers rhythm', () => {
    const css = readFileSync(join(ROOT, 'src/components/dialog/dialog.css'), 'utf8');
    const start = css.indexOf("[data-dividers='true'] > :not(");
    expect(start).toBeGreaterThan(-1);
    const rule = css.slice(start, css.indexOf('}', start));
    expect(rule).toContain('.rdk-dialog__close');
    expect(rule).toContain('margin-block: var(--rdk-space-300)');
  });

  /*
   * A sheet and a dialog are the same modality over the same page, so their scrims have to be the same
   * pale tint: one pale and one dark reads as two different weights of "modal". Both declare the
   * relative-colour scrim, with the flat --rdk-color-overlay kept as the fallback for engines without
   * relative colour.
   */
  it('gives sheet and dialog the same scrim', () => {
    const dialog = readFileSync(join(ROOT, 'src/components/dialog/dialog.css'), 'utf8');
    const sheet = readFileSync(join(ROOT, 'src/components/sheet/sheet.css'), 'utf8');
    const SCRIM = 'hsl(from var(--rdk-color-fg-default) h 30% 95% / 0.62)';
    expect(dialog).toContain(SCRIM);
    expect(sheet).toContain(SCRIM);
    expect(sheet).toContain('--rdk-sheet__overlay: var(--rdk-color-overlay);');
    expect(sheet).toContain('background: var(--rdk-sheet__overlay);');
    expect(sheet).toContain('backdrop-filter: blur(var(--rdk-glass-blur));');
  });
});

/*
 * Select is a button trigger, not an input, so React Aria leaves the trigger without `data-invalid` and its
 * Button drops `aria-invalid` in filterDOMProps — the state lived only on the root and the border never turned.
 * The trigger now carries the pair and paints the same rule as TextField's control, and the message under it is
 * the shared field role in the danger ink.
 */
describe('an invalid Select turns its trigger and names its error like a field', () => {
  const css = readFileSync(join(ROOT, 'src/components/select/select.css'), 'utf8');
  const blockOf = (selector: string) => {
    const start = css.indexOf(`\n  ${selector} {`);
    expect(start, selector).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf('}', start));
  };

  it('paints the trigger with the danger border on data-invalid', () => {
    expect(blockOf('.rdk-select__trigger[data-invalid]')).toContain(
      'border-color: var(--rdk-tone-danger-border);',
    );
    // After the focus rule: a hovered or focused invalid trigger keeps the danger border, as the field control does.
    expect(css.indexOf('.rdk-select__trigger[data-invalid]')).toBeGreaterThan(
      css.indexOf('.rdk-select__trigger[data-focus-visible]'),
    );
  });

  it('gives the error message the field role in the danger ink', () => {
    const block = blockOf('.rdk-select__error');
    expect(block).toContain('font-size: var(--rdk-font-size-body-sm)');
    expect(block).toContain('line-height: var(--rdk-line-height-body-sm)');
    expect(block).toContain('color: var(--rdk-color-fg-danger)');
    expect(block).toContain('margin: 0');
  });

  it('renders the trigger invalid pair from SelectContext, because RAC Button filters aria-invalid', () => {
    const source = readFileSync(join(ROOT, 'src/components/select/select.tsx'), 'utf8');
    expect(source).toContain("node.setAttribute('aria-invalid', 'true')");
    expect(source).toContain("data-invalid={invalid ? 'true' : undefined}");
    expect(source).toContain('FieldError as RACFieldError');
  });
});

describe('tabs leave no underline line on the enclosed variant', () => {
  const css = readFileSync(join(ROOT, 'src/components/tabs/tabs.css'), 'utf8');

  it('clears the list divider on soft and enclosed', () => {
    /*
     * The list carries a 1px divider under the `line` tabs. On the filled variants that divider
     * would still read as an underline under the selected pill/tab even with the indicator gone.
     */
    const rule = css.slice(
      css.indexOf(".rdk-tabs[data-variant='soft'] .rdk-tabs__list,"),
      css.indexOf('}', css.indexOf(".rdk-tabs[data-variant='soft'] .rdk-tabs__list,")),
    );
    expect(rule).toContain(".rdk-tabs[data-variant='enclosed'] .rdk-tabs__list");
    expect(rule).toContain('border-block-end: 0');
  });
});

describe('the tabs overflow trigger takes the touch floor on a coarse pointer', () => {
  const css = readFileSync(join(ROOT, 'src/components/tabs/tabs.css'), 'utf8');

  it('gives the More trigger and the tab the 44px floor under pointer: coarse', () => {
    // ask-franco#1377: the tabs were lifted by the app, the More trigger sat at ~28px beside them.
    const coarse = css.slice(css.indexOf('@media (pointer: coarse)'));
    expect(coarse, 'a coarse-pointer block in tabs.css').not.toBe('');
    expect(coarse).toContain('.rdk-tabs__tab,\n    .rdk-tabs__more');
    expect(coarse).toContain('min-block-size: var(--rdk-space-touch-floor);');
    expect(coarse).toContain('min-inline-size: var(--rdk-space-touch-floor);');
  });
});

describe('the timeline row shares one line', () => {
  const css = readFileSync(join(ROOT, 'src/components/timeline/timeline.css'), 'utf8');
  const blockOf = (selector: string) => {
    const start = css.indexOf(selector);
    expect(start, selector).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf('}', start));
  };

  it('gives the time, the dot and the title the same 16px line box', () => {
    expect(blockOf('.rdk-timeline__time {')).toContain('line-height: var(--rdk-line-height-label-sm);');
    expect(blockOf('.rdk-timeline__time {')).not.toContain('padding-block-start');
    expect(blockOf('.rdk-timeline__title {')).toContain('line-height: var(--rdk-line-height-label-md);');
    expect(blockOf('.rdk-timeline__dot {')).toContain(
      'margin-block-start: calc((var(--rdk-line-height-label-md) * var(--rdk-font-size-label-md) - 10px) / 2);',
    );
  });
});

describe('the multiple variants share the overlay surface and trailing tick', () => {
  it('gives both multiple popovers the rdk-popover surface class', () => {
    const multiSelect = readFileSync(join(ROOT, 'src/components/select/multi-select.tsx'), 'utf8');
    const multiCombo = readFileSync(join(ROOT, 'src/components/combo-box/multi-combo-box.tsx'), 'utf8');
    expect(multiSelect).toContain("cx('rdk-popover', 'rdk-select__popover'");
    expect(multiCombo).toContain("cx('rdk-popover', 'rdk-combobox__popover'");
  });

  it('makes the combobox item a flex row so the selected tick is pushed to the trailing edge', () => {
    const css = readFileSync(join(ROOT, 'src/components/combo-box/combo-box.css'), 'utf8');
    const start = css.indexOf('\n  .rdk-combobox__item {');
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf('}', start));
    expect(block).toContain('display: flex');
    expect(block).toContain('align-items: center');
    const tick = css.indexOf('\n  .rdk-combobox__list--multiple .rdk-combobox__item[data-selected]::after {');
    expect(tick).toBeGreaterThan(-1);
    expect(css.slice(tick, css.indexOf('}', tick))).toContain('margin-inline-start: auto');
  });

  it('keeps the select multiple tick in its own trailing slot', () => {
    const css = readFileSync(join(ROOT, 'src/components/select/select.css'), 'utf8');
    const item = css.indexOf('\n  .rdk-select__item {');
    expect(item).toBeGreaterThan(-1);
    expect(css.slice(item, css.indexOf('}', item))).toContain('display: flex');
    const tick = css.indexOf('\n  .rdk-select__item-tick {');
    expect(tick).toBeGreaterThan(-1);
    expect(css.slice(tick, css.indexOf('}', tick))).toContain('margin-inline-start:');
    expect(css).toContain('.rdk-select__list--multiple .rdk-select__item[data-selected] .rdk-select__item-tick');
  });
});

describe('the badge has room around its label', () => {
  const css = readFileSync(join(ROOT, 'src/components/badge/badge.css'), 'utf8');
  const blockOf = (selector: string) => {
    const start = css.indexOf(selector);
    expect(start, selector).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf('}', start));
  };

  it('pads the pill 8px a side, and 6px on the xs and 2xs sizes', () => {
    expect(blockOf('.rdk-badge {')).toContain('padding-inline: var(--rdk-space-200);');
    expect(blockOf(".rdk-badge[data-size='xs'] {")).toContain('padding-inline: var(--rdk-space-150);');
    expect(blockOf(".rdk-badge[data-size='2xs'] {")).toContain('padding-inline: var(--rdk-space-150);');
  });
});

describe('the calendar day sits under its weekday', () => {
  /*
   * The cell class lands on React Aria's pressable div inside the <td>, and the <td> is the whole column.
   * The cell fills the column and the calendar caps its width at seven cells, so a column is one cell wide:
   * the days line up under the header cell and touch each other, which keeps a range band continuous.
   */
  it('fills the column with the cell and caps the calendar at seven cells', () => {
    const css = readFileSync(join(ROOT, 'src/components/calendar/calendar.css'), 'utf8');
    const start = css.indexOf('\n  .rdk-calendar__cell {');
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf('}', start));
    expect(block).toContain('inline-size: 100%;');
    expect(block).toContain('block-size: var(--rdk-calendar-cell);');
    expect(block).toContain('display: grid;');
    expect(block).toContain('place-items: center;');
    const rootStart = css.indexOf('\n  .rdk-calendar {');
    const root = css.slice(rootStart, css.indexOf('}', rootStart));
    expect(root).toContain('max-inline-size: calc(var(--rdk-calendar-cell) * 7 + 2 * var(--rdk-calendar-padding));');
  });
});

describe('the schedule keeps its clock above its appointments', () => {
  const css = readFileSync(join(ROOT, 'src/components/schedule/schedule.css'), 'utf8');
  const blockOf = (selector: string) => {
    const start = css.indexOf(`\n${selector} {`);
    expect(start, selector).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf('}', start));
  };

  it('stacks the now line above a hovered or selected block', () => {
    const now = blockOf('.rdk-schedule__now');
    const hover = css.slice(css.indexOf('.rdk-schedule__event:hover'), css.indexOf('}', css.indexOf('.rdk-schedule__event:hover')));
    const z = (block: string) => Number(/z-index:\s*(\d+)/.exec(block)?.[1]);
    expect(z(now)).toBeGreaterThan(z(hover));
    expect(z(now)).toBeGreaterThan(2); // the stacked lane
  });

  it('centres the chip dot on the first line, in one line and in two', () => {
    const dot = blockOf('.rdk-schedule__chip-dot');
    expect(dot).toContain('align-self: flex-start');
    expect(dot).toContain('margin-block-start: calc(0.625em - 3px)');
  });

  it('resets the button chrome the tooltip trigger brings', () => {
    for (const selector of ['.rdk-schedule__chip', '.rdk-schedule__event']) {
      const block = blockOf(selector);
      expect(block, selector).toContain('border: 0');
      expect(block, selector).toContain('font-family: inherit');
      expect(block, selector).toContain('text-align: start');
    }
  });
});

describe('the schedule header reads as two objects', () => {
  const css = readFileSync(join(ROOT, 'src/components/schedule/schedule.css'), 'utf8');
  const blockOf = (selector: string) => {
    const start = css.indexOf(selector);
    expect(start, selector).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf('}', start));
  };

  it('joins the nav controls into one group, the way an ActionButton group reads', () => {
    const nav = blockOf('.rdk-schedule__nav {');
    expect(nav).toContain('display: inline-flex');
    expect(nav).toContain('border: 1px solid var(--rdk-color-border-subtle);');
    expect(nav).toContain('border-radius: var(--rdk-radius-control);');
    expect(nav).toContain('overflow: hidden');
    // The buttons inside drop their own box; the seam is the neighbour's leading hairline.
    const buttons = blockOf('.rdk-schedule__step,\n.rdk-schedule__today {');
    expect(buttons).toContain('border: 0;');
    expect(buttons).toContain('border-radius: 0;');
    expect(css).toContain('border-inline-start: 1px solid var(--rdk-color-border-subtle);');
    // A ring drawn outside the button would be clipped by the group.
    expect(css).toContain('outline-offset: -2px;');
  });

  it('sets the switcher 8px further from the group than the header gap', () => {
    const header = blockOf('.rdk-schedule__header {');
    expect(header).toContain('gap: var(--rdk-space-200);');
    const nav = blockOf('.rdk-schedule__nav {');
    expect(nav).toContain('margin-inline-end: var(--rdk-space-200);');
  });
});

describe('the app shell header lines the title up with the trigger', () => {
  const css = readFileSync(join(ROOT, 'src/components/app-shell/app-shell.css'), 'utf8');
  const blockOf = (selector: string) => {
    const start = css.indexOf(selector);
    expect(start, selector).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf('}', start));
  };

  it('pins the row to the control height and keeps a heading inside it', () => {
    const header = blockOf('.rdk-app-shell__header {');
    expect(header).toContain('min-block-size: calc(var(--rdk-space-control-height) + 2 * var(--rdk-space-300));');
    expect(header).toContain('align-items: center;');
    const heading = blockOf('.rdk-app-shell__header :where(h1, h2, h3, h4, h5, h6) {');
    expect(heading).toContain('margin-block: 0;');
    expect(heading).toContain('line-height: 1;');
  });
});

describe('the scroll area shows its bar on hover only', () => {
  const css = readFileSync(join(ROOT, 'src/components/scroll-area/scroll-area.css'), 'utf8');

  it('keeps the thumb transparent until the pointer or the keyboard is in the area', () => {
    expect(css).toContain('scrollbar-color: transparent transparent;');
    expect(css).toContain(
      '.rdk-scroll-area__viewport:hover,\n  .rdk-scroll-area__viewport:focus,\n  .rdk-scroll-area__viewport:focus-within {\n    scrollbar-color: var(--rdk-scrollbar-thumb) transparent;',
    );
    // Safari's path: the same reveal on the pseudo-element.
    expect(css).toContain('.rdk-scroll-area__viewport::-webkit-scrollbar-thumb {\n    border: 2px solid transparent;');
    expect(css).toContain('background-color: transparent;');
    expect(css).toContain('.rdk-scroll-area__viewport:hover::-webkit-scrollbar-thumb,');
    expect(css).toContain('.rdk-scroll-area__viewport:focus-within::-webkit-scrollbar-thumb {');
  });
});

describe('the message avatar hangs on the name line', () => {
  const css = readFileSync(join(ROOT, 'src/components/message/message.css'), 'utf8');
  const blockOf = (selector: string) => {
    const start = css.indexOf(selector);
    expect(start, selector).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf('}', start));
  };

  it('shifts the picture by half a line minus half of itself, only when there is a header', () => {
    const avatar = blockOf('.rdk-message__avatar {');
    expect(avatar).not.toContain('padding-block-start');
    expect(blockOf('.rdk-message:has(.rdk-message__header) .rdk-message__avatar {')).toContain(
      'translate: 0 calc(var(--rdk-line-height-label-sm) * var(--rdk-font-size-label-sm) / 2 - 50%);',
    );
    expect(blockOf('.rdk-message__header {')).toContain('align-items: center;');
    expect(blockOf('.rdk-message__name {')).toContain('line-height: var(--rdk-line-height-label-sm);');
    expect(blockOf('.rdk-message__meta {')).toContain('line-height: var(--rdk-line-height-label-sm);');
  });

  it('gives Checkbox and Radio roots the 44px touch floor on a coarse pointer, glyph unchanged', () => {
    for (const [name, root, glyph] of [
      ['checkbox', '.rdk-checkbox', '.rdk-checkbox__box'],
      ['radio', '.rdk-radio', '.rdk-radio__circle'],
    ] as const) {
      const sheet = readFileSync(join(__dirname, '..', 'src', 'components', name, `${name}.css`), 'utf8');
      const coarseStart = sheet.indexOf('@media (pointer: coarse)');
      expect(coarseStart, `${name} has a coarse-pointer block`).toBeGreaterThan(-1);
      const coarse = sheet.slice(coarseStart);
      expect(coarse).toContain(`${root} {`);
      expect(coarse).toContain('min-block-size: var(--rdk-space-touch-floor);');
      expect(coarse).toContain('min-inline-size: var(--rdk-space-touch-floor);');
      expect(coarse).toContain('align-items: center;');
      expect(coarse).toContain(`${glyph} {`);
      expect(coarse).not.toMatch(/\b${glyph.replace('.', '\\.')} \{[^}]*inline-size/);
    }
  });
  it('maps the support text tone to the label ink', () => {
    const sheet = readFileSync(join(__dirname, '..', 'src', 'components', 'typography', 'typography.css'), 'utf8');
    expect(sheet).toMatch(/\.rdk-text\[data-tone='support'\]\s*\{\s*color:\s*var\(--rdk-color-fg-label\);/);
  });

  it('gives the multiline field a transparent scrollbar track so the rounded border is not cut', () => {
    const sheet = readFileSync(join(__dirname, '..', 'src', 'components', 'text-area', 'text-area.css'), 'utf8');
    expect(sheet).toContain('scrollbar-color: var(--rdk-scrollbar-thumb) var(--rdk-scrollbar-track);');
    expect(sheet).toMatch(/::-webkit-scrollbar-track[\s\S]*?background: var\(--rdk-scrollbar-track\);/);
    const base = readFileSync(join(__dirname, '..', 'src', 'styles', 'base.css'), 'utf8');
    expect(base).toContain('--rdk-scrollbar-track: rgb(0 0 0 / 0);');
  });
});
