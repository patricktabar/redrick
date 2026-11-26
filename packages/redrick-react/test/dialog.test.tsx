import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { Dialog } from '../src/components/dialog/dialog.tsx';

const renderDialog = () =>
  render(
    <Dialog.Trigger>
      <Button>Delete project</Button>
      <Dialog.Overlay isDismissable>
        <Dialog.Panel>
          <Dialog.Title>Delete project?</Dialog.Title>
          <Dialog.Description>This cannot be undone.</Dialog.Description>
        </Dialog.Panel>
      </Dialog.Overlay>
    </Dialog.Trigger>,
  );

describe('Dialog', () => {
  it('is closed until the trigger is pressed', () => {
    renderDialog();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete project' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens as a labelled modal dialog', async () => {
    renderDialog();
    await userEvent.click(screen.getByRole('button', { name: 'Delete project' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAccessibleName('Delete project?');
    // RAC 1.22 renders the description with slot="description" but does not add aria-describedby.
    expect(dialog).toHaveTextContent('This cannot be undone.');
  });

  it('closes on Escape', async () => {
    renderDialog();
    await userEvent.click(screen.getByRole('button', { name: 'Delete project' }));
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
