import { Disclosure } from '@patricktabar/redrick-react/disclosure';
import { Button } from '@patricktabar/redrick-react/button';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Navigation/Disclosure', component: Disclosure.Root } satisfies Meta<typeof Disclosure.Root>;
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

/** Header actions sit beside the trigger: they keep their own tab stop and never toggle the panel. */
export const HeaderActions: Story = {
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <Disclosure.Root>
        <Disclosure.Heading>
          <Disclosure.Trigger>Shipping details</Disclosure.Trigger>
          <Disclosure.Actions>
            <Button
              size='sm'
              emphasis='ghost'
              tone='neutral'
              onPress={() => undefined}
            >
              Copy
            </Button>
            <Button
              size='sm'
              emphasis='ghost'
              tone='neutral'
              onPress={() => undefined}
            >
              Reset
            </Button>
          </Disclosure.Actions>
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

const faq = [
  {
    id: 'preset',
    question: 'What is a preset?',
    answer: 'A named set of tokens: colour, radius and spacing. Switching one re-themes every component that reads them.',
  },
  {
    id: 'colours',
    question: 'Can I use my own colours?',
    answer: 'Yes. A preset is a JSON file of DTCG values; point the build at it and the CSS variables follow.',
  },
  {
    id: 'density',
    question: 'Does compact mode shrink the controls?',
    answer: 'It multiplies the spacing scale, so heights and paddings move together instead of drifting apart.',
  },
];

/** An FAQ: one answer open at a time, because two open answers is a scrolling page. */
export const FAQ: Story = {
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <Disclosure.Group>
        {faq.map((entry) => (
          <Disclosure.Root
            key={entry.id}
            id={entry.id}
          >
            <Disclosure.Heading>
              <Disclosure.Trigger>{entry.question}</Disclosure.Trigger>
            </Disclosure.Heading>
            <Disclosure.Panel>{entry.answer}</Disclosure.Panel>
          </Disclosure.Root>
        ))}
      </Disclosure.Group>
    </div>
  ),
};

/** The same list, told to allow more than one: for settings panels, not for reading. */
export const Multiple: Story = {
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <Disclosure.Group allowsMultipleExpanded>
        {faq.slice(0, 2).map((entry) => (
          <Disclosure.Root
            key={entry.id}
            id={entry.id}
          >
            <Disclosure.Heading>
              <Disclosure.Trigger>{entry.question}</Disclosure.Trigger>
            </Disclosure.Heading>
            <Disclosure.Panel>{entry.answer}</Disclosure.Panel>
          </Disclosure.Root>
        ))}
      </Disclosure.Group>
    </div>
  ),
};

/** Two densities: the standard row breathes, the condensed one fits a settings list. */
export const Densities: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-600)', maxWidth: 520 }}>
      {(['standard', 'condensed'] as const).map((density) => (
        <Disclosure.Group
          key={density}
          density={density}
        >
          <Disclosure.Root id={`${density}-1`}>
            <Disclosure.Heading>
              <Disclosure.Trigger>
                {density === 'standard' ? 'Standard rows' : 'Condensed rows'}
              </Disclosure.Trigger>
            </Disclosure.Heading>
            <Disclosure.Panel>{faq[0]!.answer}</Disclosure.Panel>
          </Disclosure.Root>
          <Disclosure.Root id={`${density}-2`}>
            <Disclosure.Heading>
              <Disclosure.Trigger>{faq[1]!.question}</Disclosure.Trigger>
            </Disclosure.Heading>
            <Disclosure.Panel>{faq[1]!.answer}</Disclosure.Panel>
          </Disclosure.Root>
        </Disclosure.Group>
      ))}
    </div>
  ),
};

/** Filled headers: the row sits on a quiet grey surface instead of the page. */
export const Filled: Story = {
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <Disclosure.Group variant='filled'>
        {faq.map((entry) => (
          <Disclosure.Root
            key={entry.id}
            id={`filled-${entry.id}`}
          >
            <Disclosure.Heading>
              <Disclosure.Trigger>{entry.question}</Disclosure.Trigger>
            </Disclosure.Heading>
            <Disclosure.Panel>{entry.answer}</Disclosure.Panel>
          </Disclosure.Root>
        ))}
      </Disclosure.Group>
    </div>
  ),
};

/** A collapsed disclosure with a sentence long enough to be worth collapsing. */
function DisclosureRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ maxWidth: 560 }}>
      <Disclosure.Root>
        <Disclosure.Heading>
          <Disclosure.Trigger>{copy.disclosure.title}</Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>{copy.disclosure.body}</Disclosure.Panel>
      </Disclosure.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <DisclosureRealContent /> };
