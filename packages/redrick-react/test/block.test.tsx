import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Block, Sortable } from '../src/components/block/index.ts';
import { Editable } from '../src/components/editable/index.ts';

const initial = [
  { id: 'a', type: 'paragraph', text: 'First block' },
  { id: 'b', type: 'heading', text: 'Second block' },
  { id: 'c', type: 'quote', text: 'Third block' },
];

interface HarnessProps {
  onReorder?: (ids: string[]) => void;
  onTurnInto?: (id: string, type: string) => void;
  onAddBelow?: (id: string) => void;
}

function Harness({ onReorder, onTurnInto, onAddBelow }: HarnessProps) {
  const [blocks, setBlocks] = useState(initial);
  return (
    <Sortable
      ids={blocks.map((block) => block.id)}
      onReorder={(ids) => {
        onReorder?.(ids);
        setBlocks((current) => ids.map((id) => current.find((block) => block.id === id)!));
      }}
      onTurnInto={onTurnInto}
      onAddBelow={onAddBelow}
    >
      {blocks.map((block) => (
        <Block.Root
          key={block.id}
          id={block.id}
          defaultType={block.type}
        >
          <Editable
            defaultValue={block.text}
            aria-label={block.text}
          >
            <Editable.Preview />
            <Editable.Input />
          </Editable>
        </Block.Root>
      ))}
    </Sortable>
  );
}

const rect = (top: number, height = 40) =>
  ({
    top,
    bottom: top + height,
    left: 0,
    right: 400,
    width: 400,
    height,
    x: 0,
    y: top,
    toJSON: () => ({}),
  }) as DOMRect;

describe('Block', () => {
  it('wraps blocks in list semantics with a marked gutter, handle, content and live region', () => {
    render(<Harness />);
    const list = screen.getByRole('list', { name: 'Blocks' });
    expect(list).toHaveClass('rdk-block__list');
    expect(list).toHaveAttribute('data-rdk-part', 'block__list');

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveAttribute('id', 'a');
    expect(items[0]).toHaveAttribute('aria-posinset', '1');
    expect(items[0]).toHaveAttribute('aria-setsize', '3');
    expect(items[0]).toHaveAttribute('data-block-type', 'paragraph');
    expect(items[1]).toHaveAttribute('data-block-type', 'heading');

    expect(screen.getAllByRole('button', { name: 'Add block below' })).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Block actions' })).toHaveLength(3);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');

    const parts = [...document.querySelectorAll('[data-rdk-part]')].map((node) => node.getAttribute('data-rdk-part'));
    expect(parts).toEqual(
      expect.arrayContaining([
        'block__list',
        'block',
        'block__gutter',
        'block__add',
        'block__handle',
        'block__content',
        'block__live',
      ]),
    );
  });

  it('adds below through the gutter plus button and reports the block id', async () => {
    const user = userEvent.setup();
    const onAddBelow = vi.fn();
    render(<Harness onAddBelow={onAddBelow} />);
    await user.click(screen.getAllByRole('button', { name: 'Add block below' })[0]!);
    expect(onAddBelow).toHaveBeenCalledWith('a');
  });

  it('opens the grip menu on click, not on pointer down, and moves a block down from the menu', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();
    render(<Harness onReorder={onReorder} />);

    const handle = screen.getAllByRole('button', { name: 'Block actions' })[0]!;
    fireEvent.pointerDown(handle, { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 0, clientY: 0 });

    await user.click(handle);
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /^Move up/ })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('menuitem', { name: 'Turn into' })).toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: /^Move down/ }));
    expect(onReorder).toHaveBeenCalledWith(['b', 'a', 'c']);
    expect(screen.getByRole('status')).toHaveTextContent('Moved to position 2 of 3');
    expect(screen.getAllByRole('listitem').map((item) => item.id)).toEqual(['b', 'a', 'c']);
  });

  it('reorders from the keyboard chord while a block has focus', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();
    render(<Harness onReorder={onReorder} />);

    const preview = screen.getByRole('button', { name: 'First block' });
    preview.focus();
    await user.keyboard('{Control>}{ArrowDown}{/Control}');
    expect(onReorder).toHaveBeenCalledWith(['b', 'a', 'c']);
    expect(screen.getByRole('status')).toHaveTextContent('Moved to position 2 of 3');
    expect(screen.getAllByRole('listitem').map((item) => item.id)).toEqual(['b', 'a', 'c']);
  });

  it('reorders by pointer drag, shows the drop line, and does not open the menu afterwards', () => {
    const onReorder = vi.fn();
    render(<Harness onReorder={onReorder} />);
    const items = screen.getAllByRole('listitem');
    vi.spyOn(items[0]!, 'getBoundingClientRect').mockReturnValue(rect(0));
    vi.spyOn(items[1]!, 'getBoundingClientRect').mockReturnValue(rect(50));
    vi.spyOn(items[2]!, 'getBoundingClientRect').mockReturnValue(rect(100));

    const handle = screen.getAllByRole('button', { name: 'Block actions' })[0]!;
    fireEvent.pointerDown(handle, { button: 0, pointerId: 1, clientX: 0, clientY: 10 });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 0, clientY: 90 });

    expect(items[0]).toHaveAttribute('data-dragging');
    const drop = document.querySelector('[data-rdk-part="block__drop"]');
    expect(drop).not.toBeNull();
    expect(drop).toHaveAttribute('data-position', 'before');
    expect(items[2]!.contains(drop!)).toBe(true);

    fireEvent.pointerUp(window, { pointerId: 1, clientX: 0, clientY: 90 });
    expect(onReorder).toHaveBeenCalledWith(['b', 'a', 'c']);
    expect(screen.getAllByRole('listitem').map((item) => item.id)).toEqual(['b', 'a', 'c']);
    expect(document.querySelector('[data-rdk-part="block__drop"]')).toBeNull();

    fireEvent.click(handle);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('turns a block into another type through Menu.Submenu, preserving its id, DOM node and content', async () => {
    const user = userEvent.setup();
    const onTurnInto = vi.fn();
    render(<Harness onTurnInto={onTurnInto} />);

    const root = document.getElementById('a')!;
    const preview = screen.getByRole('button', { name: 'First block' });
    await user.click(screen.getAllByRole('button', { name: 'Block actions' })[0]!);

    const turnInto = await screen.findByRole('menuitem', { name: 'Turn into' });
    await user.hover(turnInto);
    const heading = await waitFor(() => screen.getByRole('menuitem', { name: 'Heading' }), { timeout: 2000 });
    await user.click(heading);

    expect(onTurnInto).toHaveBeenCalledWith('a', 'heading');
    expect(document.getElementById('a')).toBe(root);
    expect(root).toHaveAttribute('data-block-type', 'heading');
    expect(root).toHaveTextContent('First block');
    expect(screen.getByRole('button', { name: 'First block' })).toBe(preview);
    expect(screen.getByRole('status')).toHaveTextContent('Turned into Heading');
  });

  it('keeps the gutter in the tab order and reveals it on focus-within and coarse pointers', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/components/block/block.css'), 'utf8');
    expect(css).toMatch(/\.rdk-block:hover\s*>\s*\.rdk-block__gutter/);
    expect(css).toMatch(/\.rdk-block:focus-within\s*>\s*\.rdk-block__gutter/);
    expect(css).toMatch(/@media \(pointer: coarse\)\s*\{[\s\S]*\.rdk-block__gutter[\s\S]*opacity:\s*1/);
    expect(css).toMatch(/\.rdk-block__gutter\s*\{[^}]*opacity:\s*0/);
    expect(css).not.toMatch(/\.rdk-block__gutter\s*\{[^}]*pointer-events:\s*none/);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
