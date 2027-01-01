import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CommandMenu, type CommandMenuItem } from '../src/components/command-menu/command-menu.tsx';

const items: CommandMenuItem[] = [
  { id: 'design', label: 'Design', description: 'Open the design review', keywords: 'ui layout', group: 'Actions', insert: 'design ' },
  { id: 'bug', label: 'Bug', description: 'File a defect', keywords: 'issue defect', group: 'Actions', insert: 'bug ' },
  { id: 'review', label: 'Review', description: 'Request a review', keywords: 'approve pr', group: 'Suggestions', insert: 'review ' },
];

function renderMenu(props: {
  trigger?: string;
  getAnchorRect?: (field: HTMLElement, caret: number) => DOMRect | null;
  onSelect?: (item: CommandMenuItem) => void;
  defaultValue?: string;
} = {}) {
  return render(
    <CommandMenu.Root
      items={items}
      trigger={props.trigger}
      onSelect={props.onSelect}
      getAnchorRect={props.getAnchorRect}
      labels={{ empty: 'Nothing matches', menu: 'Commands' }}
    >
      <CommandMenu.Editor
        aria-label='Message'
        placeholder='Type / for commands'
        defaultValue={props.defaultValue}
      />
      <CommandMenu.Popover>
        <CommandMenu.List />
      </CommandMenu.Popover>
    </CommandMenu.Root>,
  );
}

describe('CommandMenu', () => {
  it('opens on the trigger at the start or after whitespace, groups items, and closes inside a word', async () => {
    const user = userEvent.setup();
    renderMenu();
    const field = screen.getByRole('textbox', { name: 'Message' });
    await user.type(field, 'hello /');
    expect(await screen.findByRole('listbox', { name: 'Commands' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Design/ })).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
    expect(screen.getByText('Suggestions')).toBeInTheDocument();

    await user.clear(field);
    await user.type(field, 'foo/bar');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('fuzzy filters on label, keywords and description and shows the empty state', async () => {
    const user = userEvent.setup();
    renderMenu();
    const field = screen.getByRole('textbox', { name: 'Message' });
    await user.type(field, '/ui');
    expect(screen.getByRole('option', { name: /Design/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /Bug/ })).not.toBeInTheDocument();

    await user.clear(field);
    await user.type(field, '/defect');
    expect(screen.getByRole('option', { name: /Bug/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /Design/ })).not.toBeInTheDocument();

    await user.clear(field);
    await user.type(field, '/approve');
    expect(screen.getByRole('option', { name: /Review/ })).toBeInTheDocument();

    await user.clear(field);
    await user.type(field, '/zzz');
    expect(screen.getByText('Nothing matches')).toBeInTheDocument();
  });

  it('anchors the popover to the caret rect returned for the current caret', async () => {
    const user = userEvent.setup();
    const rects = vi.fn((_field: HTMLElement, caret: number) => new DOMRect(120 + caret * 7, 300, 1, 20));
    renderMenu({ getAnchorRect: rects });
    const field = screen.getByRole('textbox', { name: 'Message' });
    await user.type(field, '/bu');
    const popover = await waitFor(() => {
      const node = document.querySelector('[data-rdk-part="command-menu__popover"]');
      expect(node).toBeTruthy();
      return node as HTMLElement;
    });
    expect(rects).toHaveBeenCalled();
    expect(rects.mock.calls.at(-1)?.[1]).toBe(3);
    expect(popover.style.position).toBe('absolute');
    expect(popover.style.left).toBe('141px');
    expect(popover.style.top).toBe('326px');
  });

  it('flips above the caret when there is not enough room below', async () => {
    const user = userEvent.setup();
    const originalHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
    const originalWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
    const originalClientHeight = Object.getOwnPropertyDescriptor(Element.prototype, 'clientHeight');
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList?.contains('rdk-command-menu__popover') ? 220 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList?.contains('rdk-command-menu__popover') ? 280 : 0;
      },
    });
    Object.defineProperty(Element.prototype, 'clientHeight', {
      configurable: true,
      get(this: Element) {
        return this === document.documentElement || this === document.body ? 768 : 0;
      },
    });
    try {
      renderMenu({ getAnchorRect: () => new DOMRect(160, 700, 1, 20) });
      const field = screen.getByRole('textbox', { name: 'Message' });
      await user.type(field, '/');
      const popover = await waitFor(() => {
        const node = document.querySelector('[data-rdk-part="command-menu__popover"]');
        expect(node).toBeTruthy();
        return node as HTMLElement;
      });
      await waitFor(() => expect(popover.getAttribute('data-placement')).toBe('top'));
    } finally {
      if (originalHeight) Object.defineProperty(HTMLElement.prototype, 'offsetHeight', originalHeight);
      else delete (HTMLElement.prototype as unknown as { offsetHeight?: unknown }).offsetHeight;
      if (originalWidth) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', originalWidth);
      else delete (HTMLElement.prototype as unknown as { offsetWidth?: unknown }).offsetWidth;
      if (originalClientHeight) Object.defineProperty(Element.prototype, 'clientHeight', originalClientHeight);
      else delete (Element.prototype as unknown as { clientHeight?: unknown }).clientHeight;
    }
  });

  it('navigates with ArrowUp/Down, inserts with Enter and strips the query, keeping focus in the editor', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderMenu({ onSelect });
    const field = screen.getByRole('textbox', { name: 'Message' }) as HTMLTextAreaElement;
    await user.type(field, 'please /');
    expect(screen.getByRole('option', { name: /Design/ })).toBeInTheDocument();
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');
    await user.keyboard('{Enter}');
    expect(field.value).toBe('please bug ');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'bug' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(field);
  });

  it('inserts with Tab and converts only the trigger and query', async () => {
    const user = userEvent.setup();
    renderMenu();
    const field = screen.getByRole('textbox', { name: 'Message' }) as HTMLTextAreaElement;
    await user.type(field, '/rev tail');
    // whitespace closes the command query, so start again with a clean prefix
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.clear(field);
    await user.type(field, 'note /approve');
    await user.keyboard('{Tab}');
    expect(field.value).toBe('note review ');
    expect(document.activeElement).toBe(field);
  });

  it('Escape and Backspace past the slash close without altering text', async () => {
    const user = userEvent.setup();
    renderMenu();
    const field = screen.getByRole('textbox', { name: 'Message' }) as HTMLTextAreaElement;
    await user.type(field, '/bu');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(field.value).toBe('/bu');
    expect(document.activeElement).toBe(field);

    await user.clear(field);
    await user.type(field, '/');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Backspace}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(field.value).toBe('/');
    expect(document.activeElement).toBe(field);
  });

  it('supports a configurable trigger character', async () => {
    const user = userEvent.setup();
    renderMenu({ trigger: '@' });
    const field = screen.getByRole('textbox', { name: 'Message' });
    await user.type(field, 'hi @app');
    expect(screen.getByRole('option', { name: /Review/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /Design/ })).not.toBeInTheDocument();
  });

  it('closes when the caret moves away from the trigger', async () => {
    const user = userEvent.setup();
    renderMenu();
    const field = screen.getByRole('textbox', { name: 'Message' }) as HTMLTextAreaElement;
    await user.type(field, '/bu');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    field.setSelectionRange(0, 0);
    fireEvent.keyUp(field, { key: 'ArrowLeft' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
