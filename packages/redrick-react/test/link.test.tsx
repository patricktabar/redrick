import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Link } from '../src/components/link/link.tsx';
import { expectConformant } from './conformance.tsx';

describe('Link', () => {
  it('meets the shared contract and renders an anchor', () => {
    expectConformant(<Link href='/docs'>Docs</Link>, {
      role: 'link',
      name: 'Docs',
      extra: (el) => {
        expect(el.tagName).toBe('A');
        expect(el).toHaveAttribute('href', '/docs');
        expect(el).toHaveAttribute('data-emphasis', 'inline');
      },
    });
  });

  it('defaults to inline emphasis with the accent tone', () => {
    render(<Link href='/x'>x</Link>);
    const el = screen.getByRole('link', { name: 'x' });
    expect(el.className).toContain('rdk-link--inline');
    expect(el).toHaveAttribute('data-tone', 'accent');
  });

  it('supports button-like emphasis for standalone links', () => {
    render(
      <Link
        href='/x'
        emphasis='outline'
        tone='neutral'
      >
        Standalone
      </Link>,
    );
    const el = screen.getByRole('link', { name: 'Standalone' });
    expect(el).toHaveAttribute('data-emphasis', 'outline');
    expect(el.className).toContain('rdk-link--outline');
  });

  it('fires onPress on click', async () => {
    const onPress = vi.fn();
    render(
      <Link
        href='/x'
        onPress={onPress}
      >
        Go
      </Link>,
    );
    await userEvent.click(screen.getByRole('link', { name: 'Go' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire when disabled', async () => {
    const onPress = vi.fn();
    render(
      <Link
        href='/x'
        isDisabled
        onPress={onPress}
      >
        Nope
      </Link>,
    );
    await userEvent.click(screen.getByRole('link', { name: 'Nope' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('forwards target and rel for external links', () => {
    render(
      <Link
        href='https://example.com'
        target='_blank'
        rel='noreferrer noopener'
      >
        External
      </Link>,
    );
    const el = screen.getByRole('link', { name: 'External' });
    expect(el).toHaveAttribute('target', '_blank');
    expect(el).toHaveAttribute('rel', 'noreferrer noopener');
  });

  it('keeps the consumer className last', () => {
    render(
      <Link
        href='/x'
        className='mine'
      >
        x
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'x' }).className).toMatch(/mine$/);
  });
});
