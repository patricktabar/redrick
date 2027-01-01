import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ActionOverlay } from '../src/components/action-overlay/action-overlay.tsx';
import { Button } from '../src/components/button/button.tsx';

const sheet = readFileSync(resolve(process.cwd(), 'src/components/action-overlay/action-overlay.css'), 'utf8');

function Media() {
  return (
    <ActionOverlay.Root>
      <img
        src='./img/card-1.png'
        alt='Release preview'
      />
      <ActionOverlay.Actions label='Preview actions'>
        <Button
          size='sm'
          emphasis='outline'
        >
          Edit
        </Button>
        <Button
          size='sm'
          emphasis='outline'
          tone='danger'
        >
          Delete
        </Button>
      </ActionOverlay.Actions>
    </ActionOverlay.Root>
  );
}

describe('ActionOverlay', () => {
  it('marks the root and actions parts and defaults to a rounded, opaque, focusable wrapper', () => {
    const { container } = render(<Media />);
    const root = container.querySelector('.rdk-action-overlay') as HTMLElement;
    expect(root).toHaveAttribute('data-rdk-part', 'action-overlay');
    expect(root).toHaveAttribute('data-shape', 'rounded');
    expect(root).not.toHaveAttribute('data-transparent');
    expect(root).toHaveAttribute('tabindex', '0');
    expect(root).toHaveAttribute('data-rdk-focus', 'container');

    const actions = screen.getByRole('toolbar', { name: 'Preview actions' });
    expect(actions).toHaveAttribute('data-rdk-part', 'action-overlay__actions');
    expect(actions).toHaveClass('rdk-action-overlay__actions');
    expect(screen.getByAltText('Release preview')).toBeInTheDocument();
  });

  it('carries shape and transparent as data attributes for the stylesheet', () => {
    const { container } = render(
      <ActionOverlay.Root
        shape='pill'
        transparent
        focusable={false}
      >
        <span>Avatar</span>
        <ActionOverlay.Actions>
          <Button size='xs'>Edit</Button>
        </ActionOverlay.Actions>
      </ActionOverlay.Root>,
    );
    const root = container.querySelector('.rdk-action-overlay') as HTMLElement;
    expect(root).toHaveAttribute('data-shape', 'pill');
    expect(root).toHaveAttribute('data-transparent', '');
    expect(root).not.toHaveAttribute('tabindex');
    expect(screen.getByRole('toolbar', { name: 'Actions' })).toBeInTheDocument();
  });

  it('lets the keyboard reveal and reach the actions, while the wrapped link stays another path', async () => {
    const user = userEvent.setup();
    render(
      <ActionOverlay.Root>
        <a href='#details'>Details</a>
        <ActionOverlay.Actions>
          <Button size='sm'>Edit</Button>
          <Button size='sm'>More</Button>
        </ActionOverlay.Actions>
      </ActionOverlay.Root>,
    );

    await user.tab();
    expect(document.activeElement).toHaveClass('rdk-action-overlay');
    await user.tab();
    expect(screen.getByRole('link', { name: 'Details' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Edit' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'More' })).toHaveFocus();
  });

  it('hides the actions with visibility, reveals on hover/focus-within, and keeps them visible on coarse pointers', () => {
    // The hidden state is removed from the tab order only by visibility: hidden; opacity alone leaves an
    // invisible button focusable. The reveal covers hover, focus-within and focus-visible, and the coarse
    // pointer block makes the actions always present on touch.
    const hidden = /\.rdk-action-overlay__actions\s*\{([^}]*)\}/.exec(sheet)?.[1] ?? '';
    expect(hidden).toMatch(/opacity:\s*0;/);
    expect(hidden).toMatch(/visibility:\s*hidden;/);
    expect(hidden).toMatch(/pointer-events:\s*none;/);

    expect(sheet).toMatch(/\.rdk-action-overlay:hover\s*>\s*\.rdk-action-overlay__actions/);
    expect(sheet).toMatch(/\.rdk-action-overlay:focus-within\s*>\s*\.rdk-action-overlay__actions/);
    expect(sheet).toMatch(/\.rdk-action-overlay:focus-visible\s*>\s*\.rdk-action-overlay__actions/);
    const reveal =
      /\.rdk-action-overlay:hover\s*>\s*\.rdk-action-overlay__actions,[\s\S]*?\{([^}]*)\}/.exec(sheet)?.[1] ?? '';
    expect(reveal).toMatch(/opacity:\s*1;/);
    expect(reveal).toMatch(/visibility:\s*visible;/);

    const coarse = /@media \(pointer: coarse\)\s*\{([\s\S]*?)\}\s*\n\s*@media/.exec(sheet)?.[1] ?? '';
    expect(coarse).toContain('.rdk-action-overlay__actions');
    expect(coarse).toMatch(/opacity:\s*1;/);
    expect(coarse).toMatch(/visibility:\s*visible;/);

    expect(sheet).toMatch(
      /\.rdk-action-overlay\[data-transparent\]\s+\.rdk-action-overlay__actions\s*\{[^}]*background:\s*transparent;/,
    );
    expect(sheet).toMatch(/\.rdk-action-overlay\[data-shape='pill'\]/);
    expect(sheet).toMatch(/\.rdk-action-overlay\[data-shape='square'\]/);
    expect(sheet).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(sheet).toMatch(/prefers-reduced-motion/);
  });
});
