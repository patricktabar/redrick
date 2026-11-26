import { TokenField } from '@patricktabar/redrick-react/token-field';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/TokenField', component: TokenField.Root } satisfies Meta<typeof TokenField.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 380 }}>
      <TokenField.Root aria-label='Recipients'>
        <TokenField.Label>Recipients</TokenField.Label>
        <TokenField.Input>
          {() => (
            <>
              <TokenField.Token>
                <span>ada@example.com</span>
              </TokenField.Token>
              <TokenField.Token>
                <span>grace@example.com</span>
              </TokenField.Token>
            </>
          )}
        </TokenField.Input>
      </TokenField.Root>
    </div>
  ),
};
