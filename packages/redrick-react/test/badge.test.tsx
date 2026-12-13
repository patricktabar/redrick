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
});
