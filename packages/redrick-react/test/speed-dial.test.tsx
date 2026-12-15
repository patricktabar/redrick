import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SpeedDial, SPEED_DIAL_MAX_ACTIONS, type SpeedDialAction } from '../src/components/speed-dial/index.ts';
import { IconCopy, IconEdit, IconSearch, IconX } from '../src/lib/icons.tsx';

const actions: SpeedDialAction[] = [
  { id: 'edit', label: 'Edit', icon: <IconEdit />, onAction: () => {} },
  { id: 'copy', label: 'Duplicate', icon: <IconCopy />, onAction: () => {} },
  { id: 'find', label: 'Find', icon: <IconSearch />, onAction: () => {} },
  { id: 'delete', label: 'Delete', icon: <IconX />, onAction: () => {} },
];

const renderDial = (props: Partial<Parameters<typeof SpeedDial>[0]> = {}) =>
  render(
    <div>
      <button type='button'>Before</button>
      <SpeedDial
        label='More actions'
        actions={actions}
        {...props}
      />
      <button type='button'>After</button>
    </div>,
  );

describe('SpeedDial', () => {
  it('is a floating ActionButton with a menu over it, closed until pressed', () => {
    renderDial();
    const trigger = screen.getByRole('button', { name: 'More actions' });
    expect(trigger.className).toMatch(/rdk-action-button/);
    expect(trigger.getAttribute('data-position')).toBe('bottom-end');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens on Enter and labels every row', async () => {
    renderDial();
    const trigger = screen.getByRole('button', { name: 'More actions' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');

    expect(await screen.findByRole('menu')).toBeInTheDocument();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    // The issue is explicit: a speed dial of unlabelled icons is a guessing game.
    const items = screen.getAllByRole('menuitem');
    expect(items.map((item) => item.textContent)).toEqual(['Edit', 'Duplicate', 'Find', 'Delete']);
  });

  it('opens on Space', async () => {
    renderDial();
    const trigger = screen.getByRole('button', { name: 'More actions' });
    trigger.focus();
    await userEvent.keyboard(' ');
    expect(await screen.findByRole('menu')).toBeInTheDocument();
  });

  it('moves between rows with the arrow keys', async () => {
    renderDial();
    const trigger = screen.getByRole('button', { name: 'More actions' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('menu');

    // Opening puts focus on the first row, so the first arrow moves to the second — not into the menu.
    await waitFor(() => expect(document.activeElement).toHaveTextContent('Edit'));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(document.activeElement).toHaveTextContent('Duplicate'));
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(document.activeElement).toHaveTextContent('Edit'));
  });

  it('closes on Escape and gives the focus back to the trigger', async () => {
    renderDial();
    const trigger = screen.getByRole('button', { name: 'More actions' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('menu');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    // The return of focus is the point of Escape: the keyboard user stays where they were.
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it('reports the chosen action and closes', async () => {
    const onAction = vi.fn();
    renderDial({ onAction });
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Duplicate' }));

    expect(onAction).toHaveBeenCalledWith('copy');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  /**
   * The dial is not a modal: the page behind it keeps its tab order and its scroll. A dialog role or an
   * underlay would mean React Aria decided otherwise, and this asserts it did not.
   */
  it('does not become a dialog over the page', async () => {
    renderDial();
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    const menu = await screen.findByRole('menu');

    expect(menu.closest('[role="dialog"]')).toBeNull();
    expect(document.body.style.overflow).not.toBe('hidden');
    // The page's own buttons are still in the tree and still focusable.
    expect(screen.getByRole('button', { name: 'Before' })).not.toHaveAttribute('aria-hidden');
    expect(screen.getByRole('button', { name: 'After' })).not.toHaveAttribute('aria-hidden');
  });

  it('leaves the tab order alone after it closes', async () => {
    renderDial();
    const trigger = screen.getByRole('button', { name: 'More actions' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('menu');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    await waitFor(() => expect(document.activeElement).toBe(trigger));

    // The dial is not in the tab order when closed, and the page's next control is where it always was.
    await userEvent.tab();
    expect(document.activeElement).toHaveTextContent('After');
  });

  it('warns, but still renders, past four actions', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderDial({
      actions: [...actions, { id: 'share', label: 'Share', icon: <IconCopy />, onAction: () => {} }],
    });
    await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining('at most 4')));
    expect(SPEED_DIAL_MAX_ACTIONS).toBe(4);
  });

  it('stays quiet at four', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderDial();
    await waitFor(() => expect(screen.getByRole('button', { name: 'More actions' })).toBeInTheDocument());
    expect(warn).not.toHaveBeenCalled();
  });

  it('opens downwards from a top corner', async () => {
    renderDial({ position: 'top-start' });
    const trigger = screen.getByRole('button', { name: 'More actions' });
    expect(trigger.getAttribute('data-position')).toBe('top-start');
    await userEvent.click(trigger);
    const menu = await screen.findByRole('menu');
    const popover = menu.closest('.rdk-popover');
    // React Aria publishes what it measured, not what was asked for: a placement it had to flip still reads.
    expect(popover?.getAttribute('data-placement')).toMatch(/^bottom/);
  });
});
