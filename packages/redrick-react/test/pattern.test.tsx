import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Pattern, PATTERN_VARIANTS } from '../src/components/pattern/index.ts';

const ROOT = join(import.meta.dirname, '..');
const css = readFileSync(join(ROOT, 'src/components/pattern/pattern.css'), 'utf8');

/** The block of a selector — from `\n  .selector {` to its closing brace. */
const blockOf = (selector: string) => {
  const start = css.indexOf(`\n  ${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf('}', start));
};

/** Every `url("data:image/svg+xml,...")` the stylesheet carries, decoded. */
const dataUris = [...css.matchAll(/url\("data:image\/svg\+xml,([^"]+)"\)/g)].map((m) => ({
  raw: m[1]!,
  svg: decodeURIComponent(m[1]!),
}));

describe('Pattern', () => {
  it('renders an aria-hidden decoration with the variant, intensity and size on it', () => {
    const { container } = render(
      <Pattern
        variant='hexagons'
        size={24}
        intensity='strong'
      />,
    );
    const node = container.firstElementChild as HTMLElement;
    expect(node).toHaveAttribute('aria-hidden', 'true');
    expect(node.className).toContain('rdk-pattern--hexagons');
    expect(node.className).toContain('rdk-pattern--strong');
    expect(node.style.getPropertyValue('--rdk-pattern-size')).toBe('24px');
  });

  it('ships every variant in the list as a rule that draws something', () => {
    // `noise` was in the list with no rule at all: the surface rendered empty and nothing said so.
    for (const variant of PATTERN_VARIANTS) {
      expect(css, variant).toContain(`.rdk-pattern--${variant}`);
    }
    const masked = new Set(
      [...css.matchAll(/\.rdk-pattern--([a-z-]+) \{/g)].map((m) => m[1]),
    );
    for (const variant of PATTERN_VARIANTS) {
      expect(masked.has(variant), `${variant} has its own block`).toBe(true);
    }
  });

  it('draws the grain with fractal noise, not a gradient', () => {
    const block = blockOf('.rdk-pattern--noise');
    expect(block).toContain('mask-image');
    expect(block).toContain('-webkit-mask-image');
    const noise = dataUris.find((u) => u.svg.includes('feTurbulence'));
    expect(noise, 'noise uses feTurbulence').toBeTruthy();
    expect(noise!.svg).toContain("type='fractalNoise'");
    expect(noise!.svg).toContain('stitchTiles');
    expect(noise!.svg).toContain('feComponentTransfer');
    // The alpha is the red channel with a contrast boost — raw noise alpha is a 50% wash, not grain.
    expect(noise!.svg).toContain("values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0'");
    expect(block).toContain('mask-size: calc(var(--rdk-pattern-size) * 10)');
  });

  it('keeps every mask a valid standalone SVG with the namespace and a tile box', () => {
    expect(dataUris.length).toBeGreaterThanOrEqual(PATTERN_VARIANTS.length - 3);
    for (const { raw, svg } of dataUris) {
      expect(svg.startsWith('<svg '), svg.slice(0, 80)).toBe(true);
      expect(svg).toContain("xmlns='http://www.w3.org/2000/svg'");
      expect(svg).toMatch(/width='[\d.]+'/);
      expect(svg).toMatch(/height='[\d.]+'/);
      expect(svg).toMatch(/viewBox='0 0 [\d.]+ [\d.]+'/);
      // Single quotes inside a double-quoted url(): a `"` here ends the CSS string and the mask silently fails.
      expect(raw).not.toContain('"');
    }
  });

  it('paints the mask variants with the ink token and repeats the tile', () => {
    const shared = css.slice(css.indexOf('/* The masks:'), css.indexOf('/*\n   * Grain:'));
    for (const variant of ['hexagons', 'plus', 'rain', 'squares', 'tiny-checkers', 'polka-dots', 'stripes']) {
      expect(shared, variant).toContain(`.rdk-pattern--${variant}`);
    }
    expect(shared).toContain('background-color: var(--rdk-pattern-ink);');
    expect(shared).toContain('mask-repeat: repeat;');
    expect(shared).toContain('-webkit-mask-repeat: repeat;');
  });

  it('gives every masked variant the SVG aspect as its tile box', () => {
    // At size 16 the tile is the SVG's own pixels: 28×49 hexagons, 100×20 bank notes, 40×1 stripes.
    expect(blockOf('.rdk-pattern--hexagons')).toContain(
      'mask-size: calc(var(--rdk-pattern-size) * 1.75) calc(var(--rdk-pattern-size) * 3.0625);',
    );
    expect(blockOf('.rdk-pattern--bank-note')).toContain(
      'mask-size: calc(var(--rdk-pattern-size) * 6.25) calc(var(--rdk-pattern-size) * 1.25);',
    );
    expect(blockOf('.rdk-pattern--stripes')).toContain(
      'mask-size: calc(var(--rdk-pattern-size) * 2.5) calc(var(--rdk-pattern-size) * 0.0625);',
    );
    expect(blockOf('.rdk-pattern--rain')).toContain(
      'mask-size: calc(var(--rdk-pattern-size) * 0.75) var(--rdk-pattern-size);',
    );
  });
});
