import { parseColor } from 'react-aria-components';
import { ColorPicker } from '@patricktabar/redrick-react/color-picker';
import { bandMap, generateTheme } from '@patricktabar/redrick-themes';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Pickers/ColorPicker' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/*
 * The presets are the accent ramp of a real family, with the job each step does, derived from the step
 * table rather than typed here: `bandMap` owns which step is "borders" and which is "solid", and the
 * generator owns the hex. A square alone says nothing; "9 · solid" is the sentence that makes it a choice.
 */
const theme = generateTheme({
  id: 'docs',
  name: 'Docs',
  scheme: 'light',
  palette: {
    neutral: '#fbf7f4',
    accent: '#c33a3f',
    danger: '#b4232c',
    success: '#2f7a52',
    warning: '#c98a24',
    info: '#356f9e',
  },
  scale: 1,
  radiusScale: 1,
  fontScale: 1,
});

const ACCENT_PRESETS = bandMap('accent', 'light')
  /* A step no token points at is `unassigned`: true, and useless as a preset label. */
  .filter((chip) => chip.job !== 'unassigned')
  .map((chip) => ({
    value: theme.tokens[`color.accent.${chip.step}`] ?? '#000000',
    label: `${chip.step} · ${chip.job}`,
  }));

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 260 }}>
      <ColorPicker.Root
        defaultValue={parseColor('#c33a3f')}
        presets={ACCENT_PRESETS}
      >
        <ColorPicker.Label>Accent</ColorPicker.Label>
        <ColorPicker.Trigger>
          <ColorPicker.Swatch />
          <span>#C33A3F</span>
        </ColorPicker.Trigger>
        <ColorPicker.Popover>
              <ColorPicker.Group>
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
              </ColorPicker.Group>

              <ColorPicker.Group>
                <ColorPicker.Field>
                  <ColorPicker.FieldInput />
                </ColorPicker.Field>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <ColorPicker.Value />
                  <ColorPicker.Contrast />
                </div>
              </ColorPicker.Group>
        </ColorPicker.Popover>
      </ColorPicker.Root>
    </div>
  ),
};

export const SwatchesOnly: Story = {
  render: () => (
    <div style={{ maxWidth: 260 }}>
      <ColorPicker.Root
        defaultValue={parseColor('#0ea5e9')}
        presets={ACCENT_PRESETS}
      >
        <ColorPicker.Label>Status colour</ColorPicker.Label>
        <ColorPicker.Trigger>
          <ColorPicker.Swatch />
          <span>#0EA5E9</span>
        </ColorPicker.Trigger>
        <ColorPicker.Popover>
          <ColorPicker.Group>
            <ColorPicker.Field>
              <ColorPicker.FieldInput />
            </ColorPicker.Field>
          </ColorPicker.Group>
        </ColorPicker.Popover>
      </ColorPicker.Root>
    </div>
  ),
};

/** A label colour on a real palette, with the hex the consumer will paste. */
function ColorPickerRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ maxWidth: 260 }}>
      <ColorPicker.Root
        defaultValue={parseColor('#b4232f')}
        presets={ACCENT_PRESETS}
      >
        <ColorPicker.Label>{copy.colors.label}</ColorPicker.Label>
        <ColorPicker.Trigger>
          <ColorPicker.Swatch />
          <span>#B4232F</span>
        </ColorPicker.Trigger>
        <ColorPicker.Popover>
              <ColorPicker.Group>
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
              </ColorPicker.Group>

              <ColorPicker.Group>
                <ColorPicker.Field>
                  <ColorPicker.FieldInput />
                </ColorPicker.Field>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <ColorPicker.Value />
                  <ColorPicker.Contrast />
                </div>
              </ColorPicker.Group>
        </ColorPicker.Popover>
      </ColorPicker.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <ColorPickerRealContent /> };
