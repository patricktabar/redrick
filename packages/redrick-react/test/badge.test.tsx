import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from '../src/components/badge/badge.tsx';

describe('Badge', () => {
  it('defaults to neutral and subtle, the quiet label', () => {
    const { container } = render(<Badge>v2</Badge>);
    const badge = container.firstElementChild as HTMLElement;
    expect(badge).toHaveAttribute('data-tone', 'neutral');
    expect(badge).toHaveAttribute('data-emphasis', 'subtle');
    expect(badge).toHaveAttribute('data-size', 'sm');
  });

  it('carries the surface emphasis as a data attribute, like the other three', () => {
    const { container } = render(
      <Badge
        tone='warning'
        emphasis='surface'
      >
        Degraded
      </Badge>,
    );
    const badge = container.firstElementChild as HTMLElement;
    expect(badge).toHaveAttribute('data-emphasis', 'surface');
    expect(badge).toHaveAttribute('data-tone', 'warning');
  });

  it('renders a suffix inside the label row, not as a second badge', () => {
    const { container } = render(<Badge suffix='12'>deploys</Badge>);
    expect(container.querySelector('.rdk-badge__suffix')).toHaveTextContent('12');
    expect(container.querySelectorAll('.rdk-badge')).toHaveLength(1);
  });

  it('renders a leading icon before the label and hides it from assistive tech', () => {
    const { container } = render(<Badge icon={<svg data-testid='glyph' />}>Confermato</Badge>);
    const icon = container.querySelector('.rdk-badge__icon') as HTMLElement;
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toContainElement(container.querySelector('[data-testid="glyph"]') as HTMLElement);
    expect(icon.nextElementSibling).toHaveClass('rdk-badge__label');
  });

  it('renders the dot shorthand, and icon wins when both are given', () => {
    const dot = render(<Badge dot>Bozza</Badge>);
    expect(dot.container.querySelector('.rdk-badge__dot')).toHaveAttribute('aria-hidden', 'true');
    expect(dot.container.querySelector('.rdk-badge__icon')).toBeNull();

    const both = render(
      <Badge
        dot
        icon={<svg />}
      >
        Bozza
      </Badge>,
    );
    expect(both.container.querySelector('.rdk-badge__icon')).not.toBeNull();
    expect(both.container.querySelector('.rdk-badge__dot')).toBeNull();
  });
});
