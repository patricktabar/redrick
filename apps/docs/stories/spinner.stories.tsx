import { Button } from '@patricktabar/redrick-react/button';
import { Spinner } from '@patricktabar/redrick-react/spinner';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/Spinner', component: Spinner } satisfies Meta<typeof Spinner>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Four shapes, each with a different meaning. Same keyframes, same durations. */
export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      {(['arc', 'dots', 'orbit', 'pulse'] as const).map((variant) => (
        <div
          key={variant}
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-400)' }}
        >
          <span style={{ inlineSize: 92, fontSize: 'var(--rdk-font-size-body-sm)', color: 'var(--rdk-color-fg-muted)' }}>
            {variant}
          </span>
          <Spinner variant={variant} size='sm' />
          <Spinner variant={variant} size='md' />
          <Spinner variant={variant} size='lg' />
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-500)' }}>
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
        variant='orbit'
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
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      {(['arc', 'dots', 'orbit', 'pulse'] as const).map((variant) => (
        <div
          key={variant}
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-500)' }}
        >
          <span style={{ inlineSize: 92, fontSize: 'var(--rdk-font-size-body-sm)', color: 'var(--rdk-color-fg-muted)' }}>
            {variant}
          </span>
          <Spinner variant={variant} size='lg' />
          <Spinner variant={variant} size='lg' tone='duo' />
          <Spinner variant={variant} size='md' tone='duo' />
          <span style={{ fontSize: 'var(--rdk-font-size-body-sm)', color: 'var(--rdk-color-fg-subtle)' }}>
            mono · duo · duo
          </span>
        </div>
      ))}
    </div>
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
