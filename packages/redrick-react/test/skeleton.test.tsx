import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Skeleton } from '../src/components/skeleton/skeleton.tsx';

describe('Skeleton', () => {
  it('renders one decorative line by default', () => {
    const { container } = render(<Skeleton />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.rdk-skeleton__line')).toHaveLength(1);
  });

  it('renders stacked lines and shortens the last', () => {
    const { container } = render(<Skeleton lines={3} />);
    const lines = container.querySelectorAll('.rdk-skeleton__line');
    expect(lines).toHaveLength(3);
    expect(lines[2]).toHaveAttribute('data-last');
  });

  it('accepts explicit dimensions and radius', () => {
    const { container } = render(
      <Skeleton
        width='120px'
        height='40px'
        radius='pill'
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    const line = container.querySelector('.rdk-skeleton__line') as HTMLElement;
    expect(root).toHaveAttribute('data-radius', 'pill');
    expect(line.style.inlineSize).toBe('120px');
    expect(line.style.blockSize).toBe('40px');
  });
});
