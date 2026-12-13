import { parseColor } from 'react-aria-components';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ColorPicker } from '../src/components/color-picker/color-picker.tsx';

const renderPicker = () =>
  render(
    <ColorPicker.Root defaultValue={parseColor('#4f46e5')}>
      <ColorPicker.Label>Accent</ColorPicker.Label>
      <ColorPicker.Trigger>
        <ColorPicker.Swatch />
        <span>#4F46E5</span>
      </ColorPicker.Trigger>
      <ColorPicker.Popover>
        <ColorPicker.Area
          colorSpace='hsb'
          xChannel='saturation'
          yChannel='brightness'
        >
          <ColorPicker.Thumb />
        </ColorPicker.Area>
        <ColorPicker.Slider
          colorSpace='hsb'
          channel='hue'
        >
          <ColorPicker.SliderTrack>
            <ColorPicker.Thumb />
          </ColorPicker.SliderTrack>
        </ColorPicker.Slider>
        <ColorPicker.Field>
          <ColorPicker.FieldInput />
        </ColorPicker.Field>
        <ColorPicker.SwatchPicker>
          <ColorPicker.SwatchPickerItem color='#4f46e5'>
            <ColorPicker.Swatch />
          </ColorPicker.SwatchPickerItem>
          <ColorPicker.SwatchPickerItem color='#ef4444'>
            <ColorPicker.Swatch />
          </ColorPicker.SwatchPickerItem>
        </ColorPicker.SwatchPicker>
      </ColorPicker.Popover>
    </ColorPicker.Root>,
  );

describe('ColorPicker', () => {
  it('renders a labelled trigger with the current swatch', () => {
    renderPicker();
    expect(screen.getByText('Accent')).toHaveClass('rdk-color__label');
    expect(document.querySelector('.rdk-color__swatch')).not.toBeNull();
  });

  it('renders its trigger as a button', () => {
    renderPicker();
    const trigger = document.querySelector('.rdk-color__trigger') as HTMLElement;
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger).toHaveClass('rdk-color__trigger');
  });

  it('opens its popover from the trigger, and says so on aria-expanded', async () => {
    const user = userEvent.setup();
    renderPicker();
    const trigger = document.querySelector('.rdk-color__trigger') as HTMLElement;

    // A trigger that cannot report its state is the defect: React Aria's own DialogTrigger
    // publishes `aria-expanded` on the button it owns.
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('.rdk-color__popover')).toBeNull();

    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const popover = document.querySelector('.rdk-color__popover');
    expect(popover).not.toBeNull();
    expect(popover).toHaveAttribute('role', 'dialog');
    // The popover is named by the trigger, which only happens when the two are one pair.
    expect(trigger.id).not.toBe('');
    expect(popover?.getAttribute('aria-labelledby')).toBe(trigger.id);

    // Dismissing through the popover closes it: the state is shared, not a one-way toggle.
    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('.rdk-color__popover')).toBeNull();
  });

  it('keeps the picker closed until asked', () => {
    renderPicker();
    expect(document.querySelector('.rdk-color__area')).toBeNull();
  });
});
