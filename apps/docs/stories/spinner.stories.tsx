import { Button } from '@patricktabar/redrick-react/button';
import { Spinner, SPINNER_SIZES, SPINNER_TONES, SPINNER_VARIANTS } from '@patricktabar/redrick-react/spinner';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';
import { VariantGrid, VariantRow } from './story-grid.tsx';

const meta = {
  title: 'Feedback & status/Spinner',
  component: Spinner,
  argTypes: controls({
    variant: SPINNER_VARIANTS,
    size: SPINNER_SIZES,
    tone: SPINNER_TONES,
    label: {
      type: 'string',
      description: 'The accessible name; leave it out inside a control that already announces the work.',
    },
  }),
} satisfies Meta<typeof Spinner>;
export default meta;
type Story = StoryObj<typeof meta>;

const VARIANTS = SPINNER_VARIANTS;

/** Four shapes, each with a different meaning. Same keyframes, same durations. */
export const Variants: Story = {
  render: () => (
    <VariantGrid>
      {VARIANTS.map((variant) => (
        <VariantRow
          key={variant}
          caption={variant}
        >
          <Spinner
            variant={variant}
            size='sm'
          />
          <Spinner
            variant={variant}
            size='md'
          />
          <Spinner
            variant={variant}
            size='lg'
          />
        </VariantRow>
      ))}
    </VariantGrid>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-600)' }}>
      <Spinner size='sm' />
      <Spinner size='md' />
      <Spinner size='lg' />
    </div>
  ),
};

/** Inside a button the spinner is decorative: the control announces its own pending state. */
export const InButton: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-300)' }}>
      <Button isPending>Deploying…</Button>
      <Button
        isPending
        emphasis='outline'
      >
        Saving
      </Button>
      <Button
        isPending
        tone='danger'
      >
        Deleting
      </Button>
    </div>
  ),
};

/** Standalone, it needs a name: `label` turns it into a status region. */
export const Labelled: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-300)' }}>
      <Spinner
        variant='comet'
        label='Loading invoices'
      />
      <span style={{ fontSize: 'var(--rdk-font-size-body-sm)', color: 'var(--rdk-color-fg-muted)' }}>
        Loading invoices
      </span>
    </div>
  ),
};

/** Mono and duo side by side. The second tone follows the surrounding ink, so it follows the scheme. */
export const DuoTone: Story = {
  render: () => (
    <VariantGrid>
      {VARIANTS.map((variant) => (
        <VariantRow
          key={variant}
          caption={variant}
        >
          <Spinner
            variant={variant}
            size='lg'
          />
          <Spinner
            variant={variant}
            size='lg'
            tone='duo'
          />
          <Spinner
            variant={variant}
            size='md'
            tone='duo'
          />
          <span style={{ fontSize: 'var(--rdk-font-size-body-sm)', color: 'var(--rdk-color-fg-subtle)' }}>
            mono · duo · duo
          </span>
        </VariantRow>
      ))}
    </VariantGrid>
  ),
};

/** A spinner with the sentence it is standing in for. */
function SpinnerRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-200)' }}>
      <Spinner aria-label={copy.loading.quotes} />
      <span>{copy.loading.quotes}</span>
    </div>
  );
}

export const RealContent: Story = { render: () => <SpinnerRealContent /> };
