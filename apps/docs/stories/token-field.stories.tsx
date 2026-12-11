import { TokenField } from '@patricktabar/redrick-react/token-field';
import type { Meta, StoryObj } from '@storybook/react';
import { TokenFieldValue } from 'react-aria-components';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/TokenField', component: TokenField.Root } satisfies Meta<typeof TokenField.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 380 }}>
      <TokenField.Root
        aria-label='Recipients'
        defaultValue={
          new TokenFieldValue([
            { type: 'token', text: 'ada@example.com' },
            { type: 'token', text: 'grace@example.com' },
          ])
        }
      >
        <TokenField.Label>Recipients</TokenField.Label>
        <TokenField.Input>
          {(segment) =>
            segment.type === 'token' ? <TokenField.Token>{segment.text}</TokenField.Token> : <span>{segment.text}</span>
          }
        </TokenField.Input>
      </TokenField.Root>
    </div>
  ),
};

/**
 * The people on a quote as tokens: names long enough to force the field to wrap. The tokens come from a
 * `TokenFieldValue`, which is what the family renders from — children alone leave the field empty.
 */
function TokenFieldRealContent() {
  const copy = useRealCopy();
  const value = new TokenFieldValue(copy.people.map((person) => ({ type: 'token' as const, text: person.name })));
  return (
    <div style={{ maxWidth: 420 }}>
      <TokenField.Root
        aria-label={copy.inputs.people.label}
        defaultValue={value}
      >
        <TokenField.Label>{copy.inputs.people.label}</TokenField.Label>
        <TokenField.Input>
          {(segment) =>
            segment.type === 'token' ? <TokenField.Token>{segment.text}</TokenField.Token> : <span>{segment.text}</span>
          }
        </TokenField.Input>
      </TokenField.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <TokenFieldRealContent /> };
