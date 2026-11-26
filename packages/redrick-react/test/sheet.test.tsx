import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { Sheet } from '../src/components/sheet/sheet.tsx';

const renderSheet = (side: 'right' | 'left' | 'bottom' = 'right') =>
  render(
    <Sheet.Trigger>
      <Button>Open filters</Button>
      <Sheet.Overlay
        isDismissable
        side={side}
      >
        <Sheet.Panel>
          <Sheet.Header>
            <Sheet.Title>Filters</Sheet.Title>
            <Sheet.Close aria-label='Close'>×</Sheet.Close>
          </Sheet.Header>
          <Sheet.Description>Narrow the list.</Sheet.Description>
        </Sheet.Panel>
      </Sheet.Overlay>
    </Sheet.Trigger>,
  );

describe('Sheet', () => {
  it('opens as a dialog from the edge it was given', async () => {
    renderSheet('left');
    await userEvent.click(screen.getByRole('button', { name: 'Open filters' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAccessibleName('Filters');
    expect(document.querySelector('.rdk-sheet__overlay')).toHaveAttribute('data-side', 'left');
  });

  it('closes from its own close button', async () => {
    renderSheet();
    await userEvent.click(screen.getByRole('button', { name: 'Open filters' }));
    await screen.findByRole('dialog');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    renderSheet('bottom');
    await userEvent.click(screen.getByRole('button', { name: 'Open filters' }));
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
