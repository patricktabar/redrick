import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { SidePeek } from '../src/components/side-peek/side-peek.tsx';

const items = [
  { id: 'inv-1042', title: 'Invoice INV-1042' },
  { id: 'inv-1043', title: 'Invoice INV-1043' },
];

function Demo({
  defaultMode = 'side',
  defaultOpen = false,
  onOutside,
}: {
  defaultMode?: 'side' | 'center' | 'full';
  defaultOpen?: boolean;
  onOutside?: () => void;
}) {
  return (
    <SidePeek.Root
      defaultOpen={defaultOpen}
      defaultMode={defaultMode}
      defaultActiveItem='inv-1042'
    >
      <div
        data-testid='list'
        style={{ blockSize: 200, overflow: 'auto' }}
      >
        <button
          type='button'
          data-testid='outside-action'
          onClick={onOutside}
        >
          Outside action
        </button>
        {items.map((item) => (
          <SidePeek.Trigger
            key={item.id}
            itemKey={item.id}
          >
            {item.title}
          </SidePeek.Trigger>
        ))}
        <div style={{ blockSize: 800 }}>List tail</div>
      </div>
      <SidePeek.Panel
        title={({ activeItem }) => items.find((item) => item.id === activeItem)?.title ?? 'Nothing selected'}
        description={({ activeItem }) => `Details for ${activeItem ?? 'nothing'}`}
        actions={({ activeItem }) => (
          <Button
            size='sm'
            emphasis='outline'
          >
            Approve {activeItem}
          </Button>
        )}
      >
        {({ activeItem }) => (
          <div
            data-testid='peek-body'
            style={{ blockSize: 600 }}
          >
            Body for {activeItem}
          </div>
        )}
      </SidePeek.Panel>
    </SidePeek.Root>
  );
}

const stubNarrow = () => {
  vi.stubGlobal(
    'matchMedia',
    ((query: string) =>
      ({
        matches: query.includes('max-width'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList) as typeof window.matchMedia,
  );
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('SidePeek', () => {
  it('opens a labelled non-modal side dialog and leaves the list interactive', async () => {
    const onOutside = vi.fn();
    render(<Demo onOutside={onOutside} />);
    await userEvent.click(screen.getByRole('button', { name: 'Invoice INV-1042' }));

    const dialog = await screen.findByRole('dialog', { name: 'Invoice INV-1042' });
    expect(dialog).toHaveAttribute('aria-modal', 'false');
    expect(dialog).toHaveAttribute('data-mode', 'side');
    expect(dialog).toHaveAttribute('data-item-key', 'inv-1042');
    expect(document.querySelector('.rdk-side-peek__side')).toBeInTheDocument();
    expect(document.querySelector('.rdk-dialog__overlay')).not.toBeInTheDocument();

    const outside = screen.getByTestId('outside-action');
    outside.focus();
    expect(document.activeElement).toBe(outside);
    await userEvent.click(outside);
    expect(onOutside).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('dialog', { name: 'Invoice INV-1042' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Invoice INV-1043' }));
    expect(screen.getByRole('dialog', { name: 'Invoice INV-1043' })).toHaveAttribute('data-item-key', 'inv-1043');
    expect(screen.getByTestId('peek-body')).toHaveTextContent('Body for inv-1043');
  });

  it('closes on Escape and returns focus to the triggering item', async () => {
    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Invoice INV-1042' });
    await userEvent.click(trigger);
    await screen.findByRole('dialog', { name: 'Invoice INV-1042' });

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });

  it('closes from the close button and returns focus to the trigger', async () => {
    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Invoice INV-1042' });
    await userEvent.click(trigger);
    await screen.findByRole('dialog', { name: 'Invoice INV-1042' });
    await userEvent.click(screen.getByRole('button', { name: 'Close side peek' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });

  it('resizes with the separator from the keyboard and pointer, reusing SplitView steps', async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'Invoice INV-1042' }));
    const separator = await screen.findByRole('separator', { name: 'Resize side peek' });
    expect(separator).toHaveAttribute('aria-valuemin', '24');
    expect(separator).toHaveAttribute('aria-valuemax', '72');
    expect(separator).toHaveAttribute('aria-valuenow', '36');
    expect(separator).toHaveAttribute('aria-valuetext', '36%');

    separator.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(separator).toHaveAttribute('aria-valuenow', '38');
    fireEvent.keyDown(separator, { key: 'ArrowRight', shiftKey: true });
    expect(separator).toHaveAttribute('aria-valuenow', '28');
    fireEvent.keyDown(separator, { key: 'Home' });
    expect(separator).toHaveAttribute('aria-valuenow', '24');
    fireEvent.keyDown(separator, { key: 'End' });
    expect(separator).toHaveAttribute('aria-valuenow', '72');
    await userEvent.dblClick(separator);
    expect(separator).toHaveAttribute('aria-valuenow', '36');

    const originalWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { value: 1000, configurable: true });
    try {
      fireEvent.pointerDown(separator, { pointerId: 1, clientX: 640 });
      fireEvent.pointerMove(window, { clientX: 400 });
      fireEvent.pointerUp(window);
      expect(separator).toHaveAttribute('aria-valuenow', '60');
    } finally {
      Object.defineProperty(window, 'innerWidth', { value: originalWidth, configurable: true });
    }
  });

  it('switches side, center and full while preserving the active item and scroll positions', async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'Invoice INV-1042' }));
    await screen.findByRole('dialog', { name: 'Invoice INV-1042' });

    const list = screen.getByTestId('list');
    list.scrollTop = 50;
    const sideContent = document.querySelector('[data-rdk-part="side-peek__content"]') as HTMLElement;
    sideContent.scrollTop = 120;

    await userEvent.click(screen.getByRole('button', { name: 'Center peek' }));
    const centerDialog = await screen.findByRole('dialog', { name: 'Invoice INV-1042' });
    expect(centerDialog).toHaveAttribute('data-mode', 'center');
    expect(document.querySelector('.rdk-dialog__overlay')).toBeInTheDocument();
    expect(screen.getByTestId('peek-body')).toHaveTextContent('Body for inv-1042');
    expect((document.querySelector('[data-rdk-part="side-peek__content"]') as HTMLElement).scrollTop).toBe(120);
    expect(list.scrollTop).toBe(50);

    await userEvent.click(screen.getByRole('button', { name: 'Full page' }));
    const page = await waitFor(() => {
      const node = document.querySelector('.rdk-page');
      expect(node).toBeInTheDocument();
      return node as HTMLElement;
    });
    expect(page).toHaveAttribute('data-mode', 'full');
    expect(screen.getByTestId('peek-body')).toHaveTextContent('Body for inv-1042');
    expect((document.querySelector('[data-rdk-part="side-peek__page-surface"]') as HTMLElement).scrollTop).toBe(120);
    expect(list.scrollTop).toBe(50);

    await userEvent.click(screen.getByRole('button', { name: 'Side peek' }));
    const sideDialog = await screen.findByRole('dialog', { name: 'Invoice INV-1042' });
    expect(sideDialog).toHaveAttribute('aria-modal', 'false');
    expect(sideDialog).toHaveAttribute('data-item-key', 'inv-1042');
    expect(screen.getByTestId('peek-body')).toHaveTextContent('Body for inv-1042');
    expect((document.querySelector('[data-rdk-part="side-peek__content"]') as HTMLElement).scrollTop).toBe(120);
    expect(list.scrollTop).toBe(50);
  });

  it('center peek is a modal Dialog that closes on Escape and restores focus', async () => {
    render(<Demo defaultMode='center' />);
    const trigger = screen.getByRole('button', { name: 'Invoice INV-1042' });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Invoice INV-1042' });
    expect(dialog).toHaveAttribute('data-mode', 'center');
    expect(document.querySelector('.rdk-dialog__overlay')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });

  it('falls back to the modal Sheet below 768px and keeps full mode on the Page', async () => {
    stubNarrow();
    render(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'Invoice INV-1042' }));
    const sheetDialog = await screen.findByRole('dialog', { name: 'Invoice INV-1042' });
    expect(sheetDialog).toHaveAttribute('data-mode', 'sheet');
    expect(document.querySelector('.rdk-sheet__overlay')).toBeInTheDocument();
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Full page' }));
    await waitFor(() => expect(document.querySelector('.rdk-page')).toBeInTheDocument());
    expect(document.querySelector('.rdk-sheet__overlay')).not.toBeInTheDocument();
  });
});
