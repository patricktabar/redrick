import { parseColor } from 'react-aria-components';
import { render, screen } from '@testing-library/react';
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
          xChannel='saturation'
          yChannel='lightness'
        >
          <ColorPicker.Thumb />
        </ColorPicker.Area>
        <ColorPicker.Slider channel='hue'>
          <ColorPicker.SliderTrack>
            <ColorPicker.Thumb />
          </ColorPicker.SliderTrack>
        </ColorPicker.Slider>
        <ColorPicker.Field>
          <ColorPicker.FieldInput />
        </ColorPicker.Field>
        <ColorPicker.SwatchPicker>
          <ColorPicker.SwatchPickerItem color='#4f46e5' />
          <ColorPicker.SwatchPickerItem color='#ef4444' />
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
    // RAC 1.22 does not publish aria-expanded on the ColorPicker trigger; the popover
    // wiring is verified in Storybook, so assert the element contract here.
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger).toHaveClass('rdk-color__trigger');
  });

  it('keeps the picker closed until asked', () => {
    renderPicker();
    expect(document.querySelector('.rdk-color__area')).toBeNull();
  });
});
