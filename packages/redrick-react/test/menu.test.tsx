import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { Menu } from '../src/components/menu/menu.tsx';

const renderMenu = (onAction?: (k: string) => void) =>
  render(
    <Menu.Trigger>
      <Button>Actions</Button>
      <Menu.Popover>
        <Menu.Root onAction={onAction as never}>
          <Menu.Item id='rename'>Rename</Menu.Item>
          <Menu.Item id='duplicate'>Duplicate</Menu.Item>
          <Menu.Separator />
          <Menu.Item id='delete'>Delete</Menu.Item>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>,
  );

const renderContextMenu = (onAction?: (k: string) => void, isDisabled?: boolean) =>
  render(
    <>
      <div>Outside</div>
      <Menu.ContextTrigger
        aria-label='Project card'
        isDisabled={isDisabled}
      >
        <div>Project card</div>
        <Menu.Popover>
          <Menu.Root onAction={onAction as never}>
            <Menu.Item id='rename'>Rename</Menu.Item>
            <Menu.Item
              id='archive'
              isDisabled
            >
              Archive
            </Menu.Item>
            <Menu.Item
              id='delete'
              emphasis='danger'
            >
              Delete
            </Menu.Item>
          </Menu.Root>
        </Menu.Popover>
      </Menu.ContextTrigger>
    </>,
  );

describe('Menu.ContextTrigger', () => {
  it('opens the existing menu on right click with the same items and states', async () => {
    renderContextMenu();
    const target = screen.getByRole('group', { name: 'Project card' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    fireEvent.contextMenu(target, { clientX: 80, clientY: 60 });

    expect(await screen.findByRole('menu')).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(screen.getByRole('menuitem', { name: 'Archive' })).toHaveAttribute('data-disabled', 'true');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-danger', 'true');
  });

  it('opens on Shift+F10 from keyboard focus', async () => {
    renderContextMenu();
    const target = screen.getByRole('group', { name: 'Project card' });
    target.focus();
    expect(target).toHaveFocus();

    fireEvent.keyDown(target, { key: 'F10', shiftKey: true });

    expect(await screen.findByRole('menu')).toBeInTheDocument();
  });

  it('opens on the ContextMenu key from keyboard focus', async () => {
    renderContextMenu();
    const target = screen.getByRole('group', { name: 'Project card' });
    target.focus();

    fireEvent.keyDown(target, { key: 'ContextMenu' });

    expect(await screen.findByRole('menu')).toBeInTheDocument();
  });

  it('does not open when disabled', async () => {
    renderContextMenu(undefined, true);
    const target = screen.getByRole('group', { name: 'Project card' });

    fireEvent.contextMenu(target, { clientX: 10, clientY: 10 });
    fireEvent.keyDown(target, { key: 'ContextMenu' });

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes on Escape and returns focus to the target', async () => {
    renderContextMenu();
    const target = screen.getByRole('group', { name: 'Project card' });

    fireEvent.contextMenu(target, { clientX: 80, clientY: 60 });
    await screen.findByRole('menu');
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    await waitFor(() => expect(target).toHaveFocus());
  });

  it('closes on an outside click and returns focus to the target', async () => {
    renderContextMenu();
    const target = screen.getByRole('group', { name: 'Project card' });
    target.focus();
    fireEvent.keyDown(target, { key: 'F10', shiftKey: true });
    await screen.findByRole('menu');

    await userEvent.click(screen.getByText('Outside'));

    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    await waitFor(() => expect(target).toHaveFocus());
  });

  it('reuses Menu items and closes after an action', async () => {
    const onAction = vi.fn();
    renderContextMenu(onAction);
    const target = screen.getByRole('group', { name: 'Project card' });

    fireEvent.contextMenu(target, { clientX: 80, clientY: 60 });
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));

    expect(onAction.mock.calls[0]?.[0]).toBe('delete');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    await waitFor(() => expect(target).toHaveFocus());
  });
});

describe('Menu', () => {
  it('gives a section header two slots, so a label and a count cannot concatenate', async () => {
    render(
      <Menu.Trigger>
        <Button>Actions</Button>
        <Menu.Popover>
          <Menu.Root>
            <Menu.Section>
              <Menu.SectionHeader>
                <Menu.SectionLabel>Account</Menu.SectionLabel>
                <Menu.SectionDetail>3</Menu.SectionDetail>
              </Menu.SectionHeader>
              <Menu.Item id='one'>Rename</Menu.Item>
            </Menu.Section>
          </Menu.Root>
        </Menu.Popover>
      </Menu.Trigger>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));

    const header = document.body.querySelector('.rdk-menu__section-header');
    const parts = [...(header?.querySelectorAll('[data-rdk-part]') ?? [])].map((node) =>
      node.getAttribute('data-rdk-part'),
    );
    // Two named slots in document order: the label first, the detail after it. The block used to hold both as one string.
    expect(parts).toEqual(['menu__section-label', 'menu__section-detail']);
  });

  it('is closed until the trigger is pressed', () => {
    renderMenu();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens a menu with items', async () => {
    renderMenu();
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
  });

  it('fires onAction with the item key', async () => {
    const onAction = vi.fn();
    renderMenu(onAction);
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Duplicate' }));
    // RAC 1.22 calls onAction(key, value), so assert the key rather than the exact call shape.
    expect(onAction.mock.calls[0]?.[0]).toBe('duplicate');
  });

  it('closes after an action', async () => {
    renderMenu();
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Rename' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens on ArrowDown from the trigger', async () => {
    renderMenu();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(await screen.findByRole('menu')).toBeInTheDocument();
  });

  it('renders an item with href as a link, not a button', async () => {
    render(
      <Menu.Trigger>
        <Button>Actions</Button>
        <Menu.Popover>
          <Menu.Root>
            <Menu.Item
              href='/settings'
              textValue='Settings'
            >
              Settings
            </Menu.Item>
          </Menu.Root>
        </Menu.Popover>
      </Menu.Trigger>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    const link = await screen.findByRole('menuitem', { name: 'Settings' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/settings');
  });
});
