import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEVTOOLS_ROOT_ATTR, RedrickDevTools, parseShortcut } from '../src/devtools/devtools.tsx';
import { outlineCustom } from '../src/devtools/parts.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const quietInfo = () => vi.spyOn(console, 'info').mockImplementation(() => {});

describe('the devtools window', () => {
  it('renders the children untouched and a launcher under a marked root', () => {
    quietInfo();
    const { container } = render(
      <RedrickDevTools>
        <p>the app</p>
      </RedrickDevTools>,
    );
    expect(screen.getByText('the app')).toBeInTheDocument();
    expect(container.querySelector(`[${DEVTOOLS_ROOT_ATTR}]`)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open Redrick DevTools' })).toBeInTheDocument();
    // The children are siblings of the tool, not inside it: the marker must not cover the page.
    const root = container.querySelector(`[${DEVTOOLS_ROOT_ATTR}]`)!;
    expect(root.contains(screen.getByText('the app'))).toBe(false);
  });

  it('opens the panel on the launcher, as a glass dialog with an overlay ScrollArea', async () => {
    quietInfo();
    const user = userEvent.setup();
    const { container } = render(<RedrickDevTools />);
    await user.click(screen.getByRole('button', { name: 'Open Redrick DevTools' }));
    const dialog = screen.getByRole('dialog', { name: 'Redrick DevTools' });
    expect(dialog).toBeInTheDocument();
    expect(dialog.className).toContain('rdk-surface-glass');
    expect(container.querySelector('.rdk-scroll-area--overlay')).toBeTruthy();
    expect(screen.getByText('0.0.0-dev')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open Redrick DevTools' })).toBeNull();
  });

  it('starts open with defaultOpen and closes from the panel button', async () => {
    quietInfo();
    const user = userEvent.setup();
    render(<RedrickDevTools defaultOpen />);
    expect(screen.getByRole('dialog', { name: 'Redrick DevTools' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close Redrick DevTools' }));
    expect(screen.queryByRole('dialog', { name: 'Redrick DevTools' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Open Redrick DevTools' })).toBeInTheDocument();
  });

  it('toggles with the default chord Ctrl+Alt+Shift+D and ignores the chord without its modifiers', () => {
    quietInfo();
    render(<RedrickDevTools />);
    fireEvent.keyDown(window, { key: 'd', ctrlKey: true });
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.keyDown(window, { key: 'd', ctrlKey: true, shiftKey: true });
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.keyDown(window, { key: 'd', ctrlKey: true, altKey: true, shiftKey: true });
    expect(screen.getByRole('dialog', { name: 'Redrick DevTools' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'd', ctrlKey: true, altKey: true, shiftKey: true });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('honours a custom shortcut prop', () => {
    quietInfo();
    render(<RedrickDevTools shortcut='Alt+R' />);
    fireEvent.keyDown(window, { key: 'd', ctrlKey: true, shiftKey: true });
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.keyDown(window, { key: 'r', altKey: true });
    expect(screen.getByRole('dialog', { name: 'Redrick DevTools' })).toBeInTheDocument();
  });

  it('switches panes with the segmented tabs', async () => {
    quietInfo();
    const user = userEvent.setup();
    render(<RedrickDevTools defaultOpen />);
    const tokens = screen.getByRole('tab', { name: 'Tokens' });
    const states = screen.getByRole('tab', { name: 'States' });
    expect(tokens).toHaveAttribute('aria-selected', 'true');
    expect(states).toHaveAttribute('aria-selected', 'false');
    await user.click(states);
    expect(states).toHaveAttribute('aria-selected', 'true');
    expect(tokens).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tabpanel')).toHaveAttribute('data-tab', 'states');
  });

  it('announces itself and the shortcut with console.info, once', () => {
    const info = quietInfo();
    render(<RedrickDevTools shortcut='Ctrl+Shift+D' />);
    expect(info).toHaveBeenCalledTimes(1);
    expect(String(info.mock.calls[0]?.[0])).toContain('Ctrl+Shift+D');
  });

  it('renders nothing but the children in a production build, unless forced', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const info = quietInfo();
    const { container, rerender } = render(
      <RedrickDevTools>
        <p>the app</p>
      </RedrickDevTools>,
    );
    expect(screen.getByText('the app')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open Redrick DevTools' })).toBeNull();
    expect(container.querySelector(`[${DEVTOOLS_ROOT_ATTR}]`)).toBeNull();
    expect(info).not.toHaveBeenCalled();

    rerender(
      <RedrickDevTools force>
        <p>the app</p>
      </RedrickDevTools>,
    );
    expect(screen.getByRole('button', { name: 'Open Redrick DevTools' })).toBeInTheDocument();
  });

  it('leaves its own subtree out of outlineCustom', () => {
    quietInfo();
    vi.spyOn(console, 'info').mockImplementation(() => {});
    const { container } = render(
      <RedrickDevTools defaultOpen>
        <div data-rdk-part='card'>
          <span className='app-custom'>app content</span>
        </div>
      </RedrickDevTools>,
    );
    const cleanup = outlineCustom();
    expect(container.querySelector('.app-custom')).toHaveAttribute('data-rdk-custom');
    const root = container.querySelector(`[${DEVTOOLS_ROOT_ATTR}]`)!;
    expect(root.querySelectorAll('[data-rdk-custom]')).toHaveLength(0);
    cleanup();
  });
});

describe('parseShortcut', () => {
  it('reads modifiers and the key, case-insensitively', () => {
    expect(parseShortcut('Ctrl+Shift+D')).toEqual({ ctrl: true, shift: true, alt: false, meta: false, key: 'd' });
    expect(parseShortcut('meta+alt+K')).toEqual({ ctrl: false, shift: false, alt: true, meta: true, key: 'k' });
    expect(parseShortcut('Option+ArrowUp')).toEqual({ ctrl: false, shift: false, alt: true, meta: false, key: 'arrowup' });
  });
});
