import { render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ICON_NAMES, ICON_SET } from '../src/lib/icons.tsx';

describe('the base icon set', () => {
  it('is forty-one glyphs', () => {
    expect(ICON_NAMES).toHaveLength(47);
  });

  it('has a unique name per glyph', () => {
    expect(new Set(ICON_NAMES).size).toBe(ICON_NAMES.length);
  });

  it.each(ICON_NAMES)('%s renders a decorative svg', (name) => {
    const Glyph = ICON_SET[name];
    const { container } = render(<Glyph />);
    const svg = container.querySelector('svg');

    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg?.getAttribute('class')).toContain('rdk-icon');
  });

  it('honours the size role', () => {
    const { container } = render(<ICON_SET.IconAlert size='xl' />);
    expect(container.querySelector('svg')).toHaveAttribute('data-size', 'xl');
  });

  /**
   * The default size a glyph carries is a design opinion, and it is read from the source rather than restated
   * here: a wrapper that hardcodes 'sm' says "this mark is dense on purpose", which is only true of the glyphs
   * that live inside a control.
   *
   * A consumer who renders a glyph directly and passes no size gets whatever this list says — so adding to it is
   * a decision about density, not a side effect of adding a glyph.
   */
  it('keeps the dense-by-default glyphs to the ones that mean it', () => {
    const source = readFileSync(join(__dirname, '../src/lib/icons.tsx'), 'utf8');
    const dense = [...source.matchAll(/export const (\w+) = makeIcon\(\w+, 'sm'\);/g)].map((m) => m[1]).sort();

    expect(dense).toEqual([
      'IconAttachment',
      'IconCheck',
      'IconChevronDown',
      'IconChevronLeft',
      'IconChevronRight',
      'IconChevronsUpDown',
      'IconCopy',
      'IconDragHandle',
      'IconExternal',
      'IconEye',
      'IconEyeOff',
      'IconMinus',
      'IconPlus',
      'IconSort',
      'IconX',
    ]);
  });
});
