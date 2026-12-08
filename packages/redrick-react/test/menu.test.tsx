import { render, screen } from '@testing-library/react';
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

describe('Menu', () => {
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
