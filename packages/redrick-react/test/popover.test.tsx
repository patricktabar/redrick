import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { Popover } from '../src/components/popover/popover.tsx';

const renderPopover = () =>
  render(
    <Popover.Trigger>
      <Button>Filters</Button>
      <Popover.Root>
        <Popover.Panel>
          <Popover.Title>Filters</Popover.Title>
          <Popover.Description>Narrow the list without leaving the page.</Popover.Description>
        </Popover.Panel>
      </Popover.Root>
    </Popover.Trigger>,
  );

describe('Popover', () => {
  it('is closed initially', () => {
    renderPopover();
    expect(screen.getByRole('button', { name: 'Filters' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens as a dialog labelled by its title', async () => {
    renderPopover();
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    const panel = await screen.findByRole('dialog');
    expect(panel).toHaveAccessibleName('Filters');
    expect(screen.getByText('Narrow the list without leaving the page.')).toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    renderPopover();
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
