import { PinInput } from '@patricktabar/redrick-react/pin-input';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const meta = { title: 'Components/PinInput', component: PinInput } satisfies Meta<typeof PinInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { label: 'Security code', description: 'Six digits, from the message we just sent.' },
};

/** The completed code is announced once, not on every keystroke. */
export const Completing: Story = {
  render: () => {
    const Connector = () => {
      const [code, setCode] = useState('');
      const [state, setState] = useState<'idle' | 'ok' | 'bad'>('idle');
      return (
        <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
          <PinInput
            label='Security code'
            description='Any six digits are accepted in this story.'
            value={code}
            onValueChange={(next) => {
              setCode(next);
              if (next.length < 6) setState('idle');
            }}
            onComplete={(value) => setState(value === '123456' ? 'ok' : 'bad')}
            isInvalid={state === 'bad'}
            errorMessage={state === 'bad' ? 'That code expired — send a new one.' : undefined}
          />
          <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>
            {state === 'ok' ? 'Accepted.' : state === 'bad' ? '' : `${6 - code.length} digits left`}
          </p>
        </div>
      );
    };
    return <Connector />;
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      <PinInput size='sm' label='Small' length={4} defaultValue='12' />
      <PinInput size='md' label='Medium' defaultValue='1234' />
      <PinInput size='lg' label='Large' length={6} defaultValue='' />
    </div>
  ),
};

export const Disabled: Story = {
  args: { label: 'Security code', defaultValue: '1234', isDisabled: true },
};
