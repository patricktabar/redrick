import { CreditCard } from '@patricktabar/redrick-react/credit-card';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/CreditCard', component: CreditCard } satisfies Meta<typeof CreditCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    number: '4242 4242 4242 4242',
    expiry: '11/28',
    holder: 'ADA LOVELACE',
    brand: 'visa',
  },
};

export const Back: Story = {
  args: { ...Playground.args, face: 'back', cvc: '123' },
};

export const Generic: Story = {
  args: { number: '0000 0000 0000 0000', expiry: '01/27', holder: 'GRACE HOPPER' },
};
