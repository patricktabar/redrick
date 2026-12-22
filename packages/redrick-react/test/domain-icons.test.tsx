import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DOMAIN_ICONS } from '../src/lib/domain-icons.tsx';

/**
 * The contract, made enforceable. A drawing rule that lives only in a doc is a rule until the next author; these assertions are
 * the ones that would have caught a Lucide import sneaking into the domain set or a 16-grid glyph landing beside 24-grid chrome.
 */
describe('the domain icon set', () => {
  const entries = Object.entries(DOMAIN_ICONS);

  it('is exactly the eighteen concepts', () => {
    expect(entries).toHaveLength(18);
  });

  it.each(entries)('%s is drawn on the contract geometry', (_name, Icon) => {
    const { container } = render(<Icon />);
    const svg = container.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg?.getAttribute('stroke-width')).toBe('2');
    expect(svg?.getAttribute('stroke-linecap')).toBe('round');
    expect(svg?.getAttribute('stroke-linejoin')).toBe('round');
    expect(svg?.getAttribute('fill')).toBe('none');
    expect(svg?.getAttribute('stroke')).toBe('currentColor');
  });

  it.each(entries)('%s is decorative and part-marked', (_name, Icon) => {
    const { container } = render(<Icon />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
    expect(svg?.getAttribute('data-rdk-part')).toContain('icon');
  });

  it('never draws a permission as a lock', () => {
    // The ticket's first collision: a lock is a state. Guard the name, since a path is harder to assert on.
    expect(Object.keys(DOMAIN_ICONS)).not.toContain('lock');
    expect(Object.keys(DOMAIN_ICONS)).toContain('shield');
  });
});
