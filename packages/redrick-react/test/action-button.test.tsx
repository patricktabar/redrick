import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ActionButton,
  ActionButtonGroup,
  ACTION_BUTTON_OFFSETS,
  ACTION_BUTTON_POSITIONS,
} from '../src/components/action-button/index.ts';
import { expectConformant } from './conformance.tsx';
import { IconMore } from '../src/lib/icons.tsx';

describe('ActionButton', () => {
  it('is a named button with the family class', () => {
    expectConformant(
      <ActionButton
        label='More actions'
        icon={<IconMore />}
      />,
      {
        role: 'button',
        name: 'More actions',
        className: /rdk-action-button/,
      },
    );
  });

  /**
   * #182 is a mode, not a second component: the plain button must not grow a positioning attribute, because a
   * `[data-position]` rule would then apply to every existing call site.
   */
  it('renders no floating attributes when position is omitted', () => {
    render(
      <ActionButton
        label='More actions'
        icon={<IconMore />}
      />,
    );
    const button = screen.getByRole('button', { name: 'More actions' });
    expect(button.getAttribute('data-position')).toBeNull();
    expect(button.getAttribute('data-offset')).toBeNull();
    expect(button.getAttribute('data-extended')).toBeNull();
    expect(button.className).not.toMatch(/rdk-speed-dial/);
  });

  it('carries the corner and the spacing step when it floats', () => {
    render(
      <ActionButton
        label='Compose'
        icon={<IconMore />}
        position='bottom-end'
      />,
    );
    const button = screen.getByRole('button', { name: 'Compose' });
    expect(button.getAttribute('data-position')).toBe('bottom-end');
    // 16px is the default: a floating control that touches the edge is a mistake, not a default.
    expect(button.getAttribute('data-offset')).toBe('400');
  });

  it('takes an offset from the spacing scale', () => {
    render(
      <ActionButton
        label='Compose'
        icon={<IconMore />}
        position='top-start'
        offset='800'
      />,
    );
    const button = screen.getByRole('button', { name: 'Compose' });
    expect(button.getAttribute('data-offset')).toBe('800');
    expect(ACTION_BUTTON_OFFSETS).toContain('800');
  });

  it('offers four logical corners', () => {
    expect([...ACTION_BUTTON_POSITIONS]).toEqual(['bottom-end', 'bottom-start', 'top-end', 'top-start']);
  });

  it('shows the label when extended, and keeps the name either way', () => {
    render(
      <ActionButton
        label='New message'
        icon={<IconMore />}
        extended
      />,
    );
    const button = screen.getByRole('button', { name: 'New message' });
    expect(button.getAttribute('data-extended')).toBe('true');
    expect(button).toHaveTextContent('New message');
    expect(button.querySelector('.rdk-button__label')).toHaveTextContent('New message');
  });

  it('does not show the label when it is not extended', () => {
    render(
      <ActionButton
        label='New message'
        icon={<IconMore />}
      />,
    );
    expect(screen.getByRole('button', { name: 'New message' })).not.toHaveTextContent('New message');
  });

  /**
   * The icon goes through the button's icon slot, never the label box (#366). The label box carries the control's
   * line-height, and an inline SVG on that baseline is drawn above the centre of the square — the visual defect.
   * jsdom has no layout, so this pins the routing; the pixel measurement (gap above equals gap below, ≤1px, at every
   * size) belongs to the pull request, like the icon-only Button's own test.
   */
  it('puts its icon in the icon slot, not the label box', () => {
    render(
      <ActionButton
        label='More actions'
        icon={<IconMore />}
      />,
    );
    const button = screen.getByRole('button', { name: 'More actions' });
    expect(button.querySelector('.rdk-button__label')).toBeNull();
    const slot = button.querySelector('.rdk-button__icon');
    expect(slot?.querySelector('svg')).toBeTruthy();
    expect(button.getAttribute('data-icon-only')).toBe('true');
  });

  /* The pill has real text, so it keeps the label box and carries its icon in the leading slot. */
  it('keeps a label box when extended', () => {
    render(
      <ActionButton
        label='New message'
        icon={<IconMore />}
        extended
      />,
    );
    const button = screen.getByRole('button', { name: 'New message' });
    expect(button.querySelector('.rdk-button__label')?.textContent).toBe('New message');
    expect(button.querySelectorAll('.rdk-button__icon')).toHaveLength(1);
  });

  it('presses like the button it is', async () => {
    const onPress = vi.fn();
    render(
      <ActionButton
        label='Compose'
        icon={<IconMore />}
        position='bottom-end'
        onPress={onPress}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Compose' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('stays a group when it is a group', () => {
    render(
      <ActionButtonGroup label='Row actions'>
        <ActionButton
          label='Copy'
          icon={<IconMore />}
        />
      </ActionButtonGroup>,
    );
    expect(screen.getByRole('group', { name: 'Row actions' })).toBeInTheDocument();
  });
});
