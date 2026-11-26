import { Disclosure } from '@patricktabar/redrick-react/disclosure';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Disclosure', component: Disclosure.Root } satisfies Meta<typeof Disclosure.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <Disclosure.Root>
        <Disclosure.Heading>
          <Disclosure.Trigger>How is shipping calculated?</Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>We charge a flat rate per order below 50 units, then by weight.</Disclosure.Panel>
      </Disclosure.Root>
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <Disclosure.Group style={{ maxWidth: 520 }}>
      <Disclosure.Root id='faq-1'>
        <Disclosure.Heading>
          <Disclosure.Trigger>What is a preset?</Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>A set of theme values applied together: palette, radius, density.</Disclosure.Panel>
      </Disclosure.Root>
      <Disclosure.Root id='faq-2'>
        <Disclosure.Heading>
          <Disclosure.Trigger>Can I use my own colours?</Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>Yes — pass any accent to the theme generator.</Disclosure.Panel>
      </Disclosure.Root>
    </Disclosure.Group>
  ),
};
