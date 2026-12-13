import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from '../src/components/avatar/avatar.tsx';

const ada = (
  <Avatar.Root aria-label='Ada Lovelace'>
    <Avatar.Image
      src='/avatars/ada.jpg'
      alt='Ada Lovelace'
    />
    <Avatar.Fallback>AL</Avatar.Fallback>
  </Avatar.Root>
);

describe('Avatar', () => {
  it('shows the fallback until the image has loaded', () => {
    const { container } = render(ada);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-state', 'loading');
    expect(screen.getByText('AL')).toBeVisible();
    expect(container.querySelector('img')).not.toBeVisible();
  });

  it('reveals the image once it loads and hides the fallback', () => {
    const { container } = render(ada);
    fireEvent.load(container.querySelector('img')!);
    expect(container.firstElementChild).toHaveAttribute('data-state', 'loaded');
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toBeVisible();
    expect(screen.queryByText('AL')).not.toBeInTheDocument();
  });

  it('falls back to initials when the image fails', () => {
    const { container } = render(ada);
    fireEvent.error(container.querySelector('img')!);
    expect(container.firstElementChild).toHaveAttribute('data-state', 'error');
    expect(screen.getByText('AL')).toBeVisible();
  });

  it('renders initials only when no image is given', () => {
    render(
      <Avatar.Root>
        <Avatar.Fallback>GH</Avatar.Fallback>
      </Avatar.Root>,
    );
    expect(screen.getByText('GH')).toBeVisible();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('publishes size and shape as data attributes and keeps the consumer className last', () => {
    const { container } = render(
      <Avatar.Root
        size='lg'
        shape='rounded'
        className='consumer'
      >
        <Avatar.Fallback>LJ</Avatar.Fallback>
      </Avatar.Root>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-size', 'lg');
    expect(root).toHaveAttribute('data-shape', 'rounded');
    expect(root.className).toBe('rdk-avatar consumer');
  });

  it('groups avatars with an accessible group name', () => {
    render(
      <Avatar.Group aria-label='Reviewers'>
        <Avatar.Root>
          <Avatar.Fallback>AL</Avatar.Fallback>
        </Avatar.Root>
        <Avatar.Root>
          <Avatar.Fallback>GH</Avatar.Fallback>
        </Avatar.Root>
      </Avatar.Group>,
    );
    expect(screen.getByRole('group', { name: 'Reviewers' })).toBeInTheDocument();
  });

  it('flags presence on the root so the CSS does not need :has()', () => {
    const { rerender } = render(
      <Avatar.Root presence='online'>
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>,
    );
    const root = document.querySelector('.rdk-avatar');
    expect(root).toHaveAttribute('data-has-presence', 'true');

    rerender(
      <Avatar.Root>
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>,
    );
    expect(document.querySelector('.rdk-avatar')).not.toHaveAttribute('data-has-presence');
  });
});

describe('Avatar tone and variant', () => {
  it('defaults to neutral and subtle, so a list of avatars is quiet by default', () => {
    const { container } = render(
      <Avatar.Root>
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-tone', 'neutral');
    expect(root).toHaveAttribute('data-variant', 'subtle');
  });

  it('carries the requested tone and variant as data attributes', () => {
    const { container } = render(
      <Avatar.Root
        tone='accent'
        variant='solid'
      >
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-tone', 'accent');
    expect(root).toHaveAttribute('data-variant', 'solid');
  });

  it('every tone renders without an explicit variant', () => {
    for (const tone of ['accent', 'info', 'success', 'warning', 'danger', 'neutral'] as const) {
      const { container, unmount } = render(
        <Avatar.Root tone={tone}>
          <Avatar.Fallback>AL</Avatar.Fallback>
        </Avatar.Root>,
      );
      expect(container.firstElementChild).toHaveAttribute('data-tone', tone);
      unmount();
    }
  });
});
