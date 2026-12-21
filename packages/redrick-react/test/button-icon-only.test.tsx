import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { IconMore } from '../src/lib/icons.tsx';

/**
 * jsdom has no layout, so this cannot measure the 2px. What it can pin is the routing that produced it: an icon-only
 * button's child must be the icon slot, never the label box — the label carries the control's line-height, and an inline
 * SVG on that baseline is drawn above the centre of the square. The pixel check lives in the pull request's measurement;
 * this keeps the structure from regressing silently.
 */
describe('Button, icon-only', () => {
  it('puts its child in the icon slot and renders no label box', () => {
    const { getByRole } = render(
      <Button
        isIconOnly
        aria-label='More actions'
      >
        <IconMore />
      </Button>,
    );
    const button = getByRole('button', { name: 'More actions' });
    expect(button.querySelector('.rdk-button__label')).toBeNull();
    const slot = button.querySelector('.rdk-button__icon');
    expect(slot).toBeTruthy();
    expect(slot?.querySelector('svg')).toBeTruthy();
  });

  it('still uses the label box when it has a label', () => {
    const { getByRole } = render(<Button>Crea</Button>);
    const button = getByRole('button', { name: 'Crea' });
    expect(button.querySelector('.rdk-button__label')?.textContent).toBe('Crea');
    expect(button.querySelector('.rdk-button__icon')).toBeNull();
  });
});
