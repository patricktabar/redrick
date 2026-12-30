import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Bell } from 'lucide-react';
import { Icon } from '../src/components/icon/index.ts';

describe('Icon', () => {
  it('carries the part, size, tone and ink roles', () => {
    const { container } = render(
      <Icon size='lg' tone='danger' ink='subtle'><Bell /></Icon>,
    );
    const icon = container.querySelector('[data-rdk-part="icon"]')!;
    expect(icon.getAttribute('data-size')).toBe('lg');
    expect(icon.getAttribute('data-tone')).toBe('danger');
    expect(icon.getAttribute('data-ink')).toBe('subtle');
    expect(icon.getAttribute('aria-hidden')).toBe('true');
  });

  it('names a labelled icon instead of hiding it', () => {
    render(<Icon label='Notifications'><Bell /></Icon>);
    const icon = screen.getByRole('img', { name: 'Notifications' });
    expect(icon.getAttribute('aria-hidden')).toBeNull();
  });
});
