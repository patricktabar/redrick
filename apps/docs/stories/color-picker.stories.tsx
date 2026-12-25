import { parseColor } from 'react-aria-components';
import { ColorPicker, type TokenSwatch } from '@patricktabar/redrick-react/color-picker';
import { bandMap, generateTheme } from '@patricktabar/redrick-themes';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Pickers/ColorPicker' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/*
 * The swatches are the ramp of a real family, with the job each step does, derived from the step table
 * rather than typed here: `bandMap` owns which step is "borders" and which is "solid", and the generator
 * owns the hex. A square alone says nothing; the token id is what lets the picker answer "what is this?"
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

const ramp = (name: 'accent' | 'neutral'): TokenSwatch[] =>
  bandMap(name, 'light')
    /* A step no token points at is `unassigned: true`, and useless as a swatch label. */
    .filter((chip) => chip.job !== 'unassigned')
    .map((chip) => ({
      value: theme.tokens[`color.${name}.${chip.step}`] ?? '#000000',
      token: `color.${name}.${chip.step}`,
      ramp: name,
      step: chip.step,
      label: name === 'accent' ? `${chip.step}` : `${chip.step}`,
    }));

const ACCENT = ramp('accent');
const ACCENT_9 = theme.tokens['color.accent.9'] ?? '#c33a3f';
const SUCCESS_7 = theme.tokens['color.success.7'] ?? '#2f7a52';
const NEUTRAL = ramp('neutral');

function Shell({
  children,
  format,
  formats,
  formatControl,
  alpha,
  swatches,
  maxSwatches,
  defaultValue,
  label,
}: {
  children?: ReactNode;
  format?: 'hex' | 'rgb' | 'hsl' | 'oklch';
  formats?: Array<'hex' | 'rgb' | 'hsl' | 'oklch'>;
  formatControl?: 'select' | 'switch';
  alpha?: boolean;
  swatches?: TokenSwatch[];
  maxSwatches?: number;
  defaultValue: string;
  label: string;
}) {
  return (
    <div style={{ maxWidth: 260 }}>
      <ColorPicker.Root
        defaultValue={parseColor(defaultValue)}
        format={format}
        formats={formats}
        formatControl={formatControl}
        alpha={alpha}
        swatches={swatches}
        maxSwatches={maxSwatches}
      >
        <ColorPicker.Label>{label}</ColorPicker.Label>
        <ColorPicker.Trigger>
          <ColorPicker.Swatch />
          <span>{defaultValue}</span>
        </ColorPicker.Trigger>
        <ColorPicker.Popover>
          <ColorPicker.Group>
            <ColorPicker.Area colorSpace='hsb' xChannel='saturation' yChannel='brightness'>
              <ColorPicker.Thumb />
            </ColorPicker.Area>
            <ColorPicker.Slider colorSpace='hsb' channel='hue' aria-label='Hue'>
              <ColorPicker.SliderTrack>
                <ColorPicker.Thumb />
              </ColorPicker.SliderTrack>
            </ColorPicker.Slider>
          </ColorPicker.Group>
          <ColorPicker.Group>
            <ColorPicker.Field>
              <ColorPicker.FieldInput />
            </ColorPicker.Field>
            <ColorPicker.Readouts>
              <ColorPicker.Value />
              <ColorPicker.Contrast />
            </ColorPicker.Readouts>
          </ColorPicker.Group>
          {children}
        </ColorPicker.Popover>
      </ColorPicker.Root>
    </div>
  );
}

const PLAYGROUND_SOURCE = `const swatches: TokenSwatch[] = bandMap('accent', 'light')
  .filter((chip) => chip.job !== 'unassigned')
  .map((chip) => ({
    value: tokens[\`color.accent.\${chip.step}\`],
    token: \`color.accent.\${chip.step}\`,
    ramp: 'accent',
    step: chip.step,
  }));

<ColorPicker.Root
  defaultValue='#ba4546'
  formats={['hex', 'rgb', 'hsl', 'oklch']}
  swatches={swatches}
  maxSwatches={6}
>
  <ColorPicker.Label>Accent</ColorPicker.Label>
  <ColorPicker.Trigger>
    <ColorPicker.Swatch />
    <span>#ba4546</span>
  </ColorPicker.Trigger>
  <ColorPicker.Popover>
    <ColorPicker.Group>
      <ColorPicker.Area colorSpace='hsb' xChannel='saturation' yChannel='brightness'>
        <ColorPicker.Thumb />
      </ColorPicker.Area>
      <ColorPicker.Slider colorSpace='hsb' channel='hue' aria-label='Hue'>
        <ColorPicker.SliderTrack>
          <ColorPicker.Thumb />
        </ColorPicker.SliderTrack>
      </ColorPicker.Slider>
    </ColorPicker.Group>
    <ColorPicker.Group>
      <ColorPicker.Field>
        <ColorPicker.FieldInput />
      </ColorPicker.Field>
      <ColorPicker.Readouts>
        <ColorPicker.Value />
        <ColorPicker.Contrast />
      </ColorPicker.Readouts>
    </ColorPicker.Group>
  </ColorPicker.Popover>
</ColorPicker.Root>`;

/** Hex, one accent ramp: the case where the colour is a token and the picker can say which. */
export const Playground: Story = {
  parameters: { docs: { source: { code: PLAYGROUND_SOURCE, language: 'tsx' } } },
  render: () => (
    <Shell
      defaultValue={ACCENT_9}
      formats={['hex', 'rgb', 'hsl', 'oklch']}
      swatches={ACCENT}
      label='Accent'
    />
  ),
};

/** `format='rgb'` with alpha on: the field writes `rgb(… / a)`, the popover grows an alpha track. */
export const WithAlpha: Story = {
  render: () => (
    <Shell
      defaultValue='rgba(186, 69, 70, 0.55)'
      format='rgb'
      alpha
      swatches={ACCENT.slice(0, 5)}
      label='Overlay'
    />
  ),
};

/** `format='oklch'`: the field writes the space the palette is built in, and reads it back. */
export const Oklch: Story = {
  render: () => <Shell defaultValue={SUCCESS_7} format='oklch' label='Success' />,
};

/** The state no generic picker has: the value is not a token, and the panel says so. */
export const FreeValue: Story = {
  render: () => <Shell defaultValue='#1f6feb' swatches={ACCENT} label='Brand colour' />,
};

/** Two ramps, grouped, with the neutral ladder underneath the accent one. */
export const TwoRamps: Story = {
  render: () => <Shell defaultValue={ACCENT_9} swatches={[...ACCENT, ...NEUTRAL]} label='Accent' />,
};

/** The other arrangement: the switch spends a row to show all four formats at once. */
export const FormatsSwitch: Story = {
  render: () => (
    <Shell
      defaultValue={ACCENT_9}
      formats={['hex', 'rgb', 'hsl', 'oklch']}
      formatControl='switch'
      swatches={ACCENT}
      label='Accent'
    />
  ),
};

/** The cap: ten steps offered, six shown, the rest counted instead of pretending they fit. */
export const SwatchCap: Story = {
  render: () => (
    <Shell defaultValue={ACCENT_9} swatches={[...ACCENT, ...NEUTRAL]} maxSwatches={6} label='Accent' />
  ),
};

export const SwatchesOnly: Story = {
  render: () => (
    <div style={{ maxWidth: 260 }}>
      <ColorPicker.Root defaultValue={parseColor('#0ea5e9')} swatches={ACCENT}>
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
      <ColorPicker.Root defaultValue={parseColor('#b4232f')} swatches={ACCENT}>
        <ColorPicker.Label>{copy.colors.label}</ColorPicker.Label>
        <ColorPicker.Trigger>
          <ColorPicker.Swatch />
          <span>#B4232F</span>
        </ColorPicker.Trigger>
        <ColorPicker.Popover>
          <ColorPicker.Group>
            <ColorPicker.Area colorSpace='hsb' xChannel='saturation' yChannel='brightness'>
              <ColorPicker.Thumb />
            </ColorPicker.Area>
            <ColorPicker.Slider colorSpace='hsb' channel='hue' aria-label='Hue'>
              <ColorPicker.SliderTrack>
                <ColorPicker.Thumb />
              </ColorPicker.SliderTrack>
            </ColorPicker.Slider>
          </ColorPicker.Group>

          <ColorPicker.Group>
            <ColorPicker.Field>
              <ColorPicker.FieldInput />
            </ColorPicker.Field>
            <ColorPicker.Readouts>
              <ColorPicker.Value />
              <ColorPicker.Contrast />
            </ColorPicker.Readouts>
          </ColorPicker.Group>
        </ColorPicker.Popover>
      </ColorPicker.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <ColorPickerRealContent /> };
