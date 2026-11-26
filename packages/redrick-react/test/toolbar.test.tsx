import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { Toolbar } from '../src/components/toolbar/toolbar.tsx';

describe('Toolbar', () => {
  it('renders a toolbar with its controls', () => {
    render(
      <Toolbar.Root aria-label='Formatting'>
        <Toolbar.Group>
          <Button>Bold</Button>
          <Button>Italic</Button>
        </Toolbar.Group>
      </Toolbar.Root>,
    );
    const toolbar = screen.getByRole('toolbar', { name: 'Formatting' });
    expect(toolbar).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('moves focus with arrow keys', async () => {
    render(
      <Toolbar.Root aria-label='Formatting'>
        <Button>Bold</Button>
        <Button>Italic</Button>
      </Toolbar.Root>,
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Italic' })).toHaveFocus();
  });

  it('renders a vertical separator', () => {
    render(
      <Toolbar.Root aria-label='Tools'>
        <Button>A</Button>
        <Toolbar.Separator />
        <Button>B</Button>
      </Toolbar.Root>,
    );
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
  });
});
