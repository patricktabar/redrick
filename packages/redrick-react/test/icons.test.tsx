import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ICON_NAMES, ICON_SET } from '../src/lib/icons.tsx';

describe('the base icon set', () => {
  it('is forty-one glyphs', () => {
    expect(ICON_NAMES).toHaveLength(41);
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
});
