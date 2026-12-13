import { parseColor } from 'react-aria-components';
import { ColorPicker } from '@patricktabar/redrick-react/color-picker';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/ColorPicker' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 260 }}>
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
            aria-label='Hue'
          >
            <ColorPicker.SliderTrack>
              <ColorPicker.Thumb />
            </ColorPicker.SliderTrack>
          </ColorPicker.Slider>
          <ColorPicker.Field>
            <ColorPicker.FieldInput />
          </ColorPicker.Field>
          <ColorPicker.SwatchPicker aria-label='Presets'>
            <ColorPicker.SwatchPickerItem color='#4f46e5'>
              <ColorPicker.Swatch />
            </ColorPicker.SwatchPickerItem>
            <ColorPicker.SwatchPickerItem color='#0ea5e9'>
              <ColorPicker.Swatch />
            </ColorPicker.SwatchPickerItem>
            <ColorPicker.SwatchPickerItem color='#ef4444'>
              <ColorPicker.Swatch />
            </ColorPicker.SwatchPickerItem>
          </ColorPicker.SwatchPicker>
        </ColorPicker.Popover>
      </ColorPicker.Root>
    </div>
  ),
};

export const SwatchesOnly: Story = {
  render: () => (
    <div style={{ maxWidth: 260 }}>
      <ColorPicker.Root defaultValue={parseColor('#0ea5e9')}>
        <ColorPicker.Label>Status colour</ColorPicker.Label>
        <ColorPicker.SwatchPicker aria-label='Status colours'>
          <ColorPicker.SwatchPickerItem color='#0ea5e9'>
            <ColorPicker.Swatch />
          </ColorPicker.SwatchPickerItem>
          <ColorPicker.SwatchPickerItem color='#22c55e'>
            <ColorPicker.Swatch />
          </ColorPicker.SwatchPickerItem>
          <ColorPicker.SwatchPickerItem color='#eab308'>
            <ColorPicker.Swatch />
          </ColorPicker.SwatchPickerItem>
          <ColorPicker.SwatchPickerItem color='#ef4444'>
            <ColorPicker.Swatch />
          </ColorPicker.SwatchPickerItem>
        </ColorPicker.SwatchPicker>
      </ColorPicker.Root>
    </div>
  ),
};

/** A label colour on a real palette, with the hex the consumer will paste. */
function ColorPickerRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ maxWidth: 260 }}>
      <ColorPicker.Root defaultValue={parseColor('#b4232f')}>
        <ColorPicker.Label>{copy.colors.label}</ColorPicker.Label>
        <ColorPicker.Trigger>
          <ColorPicker.Swatch />
          <span>#B4232F</span>
        </ColorPicker.Trigger>
        {/* The trigger had no popover: clicking it did nothing, and the example read as a broken component
          * rather than as an incomplete one. */}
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
            aria-label='Hue'
          >
            <ColorPicker.SliderTrack>
              <ColorPicker.Thumb />
            </ColorPicker.SliderTrack>
          </ColorPicker.Slider>
          <ColorPicker.Field>
            <ColorPicker.FieldInput />
          </ColorPicker.Field>
          <ColorPicker.SwatchPicker aria-label='Presets'>
            <ColorPicker.SwatchPickerItem color='#b4232f'>
              <ColorPicker.Swatch />
            </ColorPicker.SwatchPickerItem>
            <ColorPicker.SwatchPickerItem color='#d97706'>
              <ColorPicker.Swatch />
            </ColorPicker.SwatchPickerItem>
            <ColorPicker.SwatchPickerItem color='#0ea5e9'>
              <ColorPicker.Swatch />
            </ColorPicker.SwatchPickerItem>
          </ColorPicker.SwatchPicker>
        </ColorPicker.Popover>
      </ColorPicker.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <ColorPickerRealContent /> };
