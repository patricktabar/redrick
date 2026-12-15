import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Beam } from '../src/beam.tsx';

const sheet = readFileSync(resolve(process.cwd(), 'src/charts.css'), 'utf8');
const curved = 'M220 56 C 320 56, 320 176, 420 176';

describe('Beam', () => {
  it('draws the line and the light on the very same path', () => {
    const { container } = render(<Beam d={curved} />);
    const paths = Array.from(container.querySelectorAll('path'));
    expect(paths).toHaveLength(2);

    const [line, light] = paths;
    expect(line).toHaveClass('rdk-beam__line');
    expect(light).toHaveClass('rdk-beam__light');
    /* The light rides the line's geometry: one `d` for both, so it can never drift beside the edge. */
    expect(line?.getAttribute('d')).toBe(light?.getAttribute('d'));
    /* Normalised to 100 units, so the dash maths is independent of the edge's real length. */
    expect(line?.getAttribute('pathLength')).toBe('100');
    expect(light?.getAttribute('pathLength')).toBe('100');
    expect(light?.getAttribute('stroke-width')).toBe('2');
  });

  it('is decorative and forwardable', () => {
    const { container } = render(
      <Beam
        d={curved}
        className='edge'
        width={3}
        data-edge='a-b'
      />,
    );
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('rdk-beam edge');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('data-edge')).toBe('a-b');
    expect(container.querySelector('.rdk-beam__light')).toHaveAttribute('stroke-width', '3');
  });

  it('takes colour and speed from the consumer, as CSS variables', () => {
    const { container } = render(
      <Beam
        d={curved}
        color='var(--rdk-chart-3)'
        duration={2.4}
      />,
    );
    const svg = container.querySelector('svg') as SVGSVGElement;
    expect(svg.style.getPropertyValue('--rdk-beam-color')).toBe('var(--rdk-chart-3)');
    expect(svg.style.getPropertyValue('--rdk-beam-duration')).toBe('2.4s');
  });

  it('stops the light under prefers-reduced-motion, keeping it visible', () => {
    const block = sheet.slice(sheet.indexOf('@media (prefers-reduced-motion: reduce)', sheet.indexOf('.rdk-beam')));
    expect(block).toMatch(/\.rdk-beam__light\s*\{[^}]*animation:\s*none/);
    expect(block).toMatch(/stroke-dashoffset:\s*-\d/);
  });

  it('derives its ink from tokens, never a literal', () => {
    const rules = sheet.slice(sheet.indexOf('.rdk-beam {'));
    expect(rules).toContain('--rdk-beam-color: var(--rdk-color-accent-9)');
    expect(rules).toContain('stroke: var(--rdk-color-border-default)');
    expect(rules).toContain('var(--rdk-motion-loop-ambient)');
    expect(rules).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
