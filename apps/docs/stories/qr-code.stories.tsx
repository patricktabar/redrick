import { QRCode } from '@patricktabar/redrick-react/qr-code';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/QRCode', component: QRCode } satisfies Meta<typeof QRCode>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    value: 'https://redrick.design/deploy/apollo',
    caption: 'Scan to open Apollo · production',
  },
};

export const Large: Story = {
  args: { value: 'https://redrick.design/deploy/apollo', size: 220, level: 'Q' },
};

export const Dense: Story = {
  args: {
    value: 'otpauth://totp/Redrick:ada@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Redrick',
    caption: 'Two-factor setup',
    level: 'H',
  },
};
