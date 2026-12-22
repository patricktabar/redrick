import type { Meta, StoryObj } from '@storybook/react';
import { Card, CARD_DENSITIES, CARD_MEDIA_POSITIONS, CARD_ORIENTATIONS, CARD_TONES } from '@patricktabar/redrick-react/card';
import { Badge } from '@patricktabar/redrick-react/badge';
import { Button } from '@patricktabar/redrick-react/button';
import { IconMore } from '@patricktabar/redrick-react/icons';

const meta = {
  title: 'Content/Card',
  component: Card,
  args: { orientation: 'vertical', tone: 'surface', padding: 'md', mediaPosition: 'start' },
  argTypes: {
    orientation: { control: 'inline-radio', options: CARD_ORIENTATIONS },
    tone: { control: 'inline-radio', options: CARD_TONES },
    padding: { control: 'inline-radio', options: CARD_DENSITIES },
    mediaPosition: { control: 'inline-radio', options: CARD_MEDIA_POSITIONS },
    interactive: { control: 'boolean' },
    isSelected: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

const muted = { color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' } as const;

function Body() {
  return (
    <p style={{ margin: 0 }}>
      The last release landed fourteen minutes ago, to all regions, with no failed checks and no open rollbacks.
    </p>
  );
}

export const Playground: Story = {
  render: (args) => (
    <div style={{ maxInlineSize: 340 }}>
      <Card {...args}>
        <Card.Media aspect='16/9'>
          <img
            src='./img/card-1.png'
            alt=''
          />
        </Card.Media>
        <Card.Header
          eyebrow='Deployments'
          title='Production'
          actions={<Badge tone='success'>Healthy</Badge>}
          description='Three regions, one config.'
        />
        <Card.Body>
          <Body />
        </Card.Body>
        <Card.Footer>
          <span style={muted}>Updated 14m ago</span>
          <Button
            size='sm'
            emphasis='ghost'
          >
            Open
          </Button>
        </Card.Footer>
      </Card>
    </div>
  ),
};

/** The same card with the media beside the content. `mediaPosition='end'` mirrors it. */
export const Horizontal: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 20, maxInlineSize: 620 }}>
      <Card
        {...args}
        orientation='horizontal'
      >
        <Card.Media aspect='auto'>
          <img
            src='./img/card-2.png'
            alt=''
          />
        </Card.Media>
        <Card.Header
          eyebrow='Incident 412'
          title='Elevated latency in eu-west'
          actions={<Badge tone='warning'>Degraded</Badge>}
        />
        <Card.Body>
          <Body />
        </Card.Body>
        <Card.Footer>
          <span style={muted}>Opened 09:12</span>
          <Button
            size='sm'
            emphasis='ghost'
          >
            Investigate
          </Button>
        </Card.Footer>
      </Card>

      <Card
        {...args}
        orientation='horizontal'
        mediaPosition='end'
      >
        <Card.Media aspect='auto'>
          <img
            src='./img/card-3.png'
            alt=''
          />
        </Card.Media>
        <Card.Header
          eyebrow='Invoice'
          title='March, paid'
          actions={<Badge tone='info'>PDF</Badge>}
        />
        <Card.Body>
          <Body />
        </Card.Body>
        <Card.Footer>
          <span style={muted}>€ 4.120,00</span>
          <Button
            size='sm'
            emphasis='ghost'
          >
            Download
          </Button>
        </Card.Footer>
      </Card>
    </div>
  ),
};

/** Five grounds. `plain` is for a card inside another surface — it draws no border and no background. */
export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
      {CARD_TONES.map((tone) => (
        <Card
          key={tone}
          tone={tone}
        >
          <Card.Header
            eyebrow={tone}
            title='Deployments'
          />
          <Card.Body>
            <Body />
          </Card.Body>
        </Card>
      ))}
    </div>
  ),
};

/** Density: what the padding token does to the text parts. Media never takes padding. */
export const Densities: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
      {CARD_DENSITIES.map((padding) => (
        <Card
          key={padding}
          padding={padding}
        >
          <Card.Header
            eyebrow={padding}
            title='Deployments'
          />
          <Card.Body>
            <Body />
          </Card.Body>
        </Card>
      ))}
    </div>
  ),
};

/**
 * A card that is one link. The anchor is stretched over the surface and the controls inside keep their own
 * press, so a card can hold a menu while the rest of it opens.
 */
export const Interactive: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
      <Card
        href='#production'
        label='Open the Production deployment'
      >
        <Card.Media aspect='3/2'>
          <img
            src='./img/card-1.png'
            alt=''
          />
        </Card.Media>
        <Card.Header
          eyebrow='Deployments'
          title='Production'
          actions={
            <Button
              size='sm'
              emphasis='ghost'
              isIconOnly
              aria-label='More actions'
            >
              <IconMore />
            </Button>
          }
        />
        <Card.Body>
          <Body />
        </Card.Body>
      </Card>
      <Card
        href='#staging'
        label='Open the Staging deployment'
      >
        <Card.Media aspect='3/2'>
          <img
            src='./img/card-2.png'
            alt=''
          />
        </Card.Media>
        <Card.Header
          eyebrow='Deployments'
          title='Staging'
        />
        <Card.Body>
          <Body />
        </Card.Body>
      </Card>
    </div>
  ),
};

/** Selected and disabled. Both are statements about the card, not about the pointer. */
export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
      <Card isSelected>
        <Card.Header
          eyebrow='Selected'
          title='Production'
        />
        <Card.Body>
          <Body />
        </Card.Body>
      </Card>
      <Card isDisabled>
        <Card.Header
          eyebrow='Disabled'
          title='Staging'
        />
        <Card.Body>
          <Body />
        </Card.Body>
      </Card>
      <Card tone='accent'>
        <Card.Header
          eyebrow='Accent'
          title='Preview'
        />
        <Card.Body>
          <Body />
        </Card.Body>
      </Card>
    </div>
  ),
};

/** The image carries the card: it becomes the ground, and the scrim keeps the words legible. */
export const MediaOverlay: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      {[
        { src: './img/card-2.png', eyebrow: 'Field notes', title: 'What a system owes its users' },
        { src: './img/card-4.png', eyebrow: 'Archive', title: 'Nine years of decisions' },
      ].map((item) => (
        <Card
          key={item.src}
          padding='lg'
          tone='plain'
          onMedia
        >
          <Card.Media
            background
            scrim
            aspect='auto'
          >
            <img
              src={item.src}
              alt=''
            />
          </Card.Media>
          <Card.Header
            eyebrow={item.eyebrow}
            title={item.title}
          />
          <Card.Footer>
            <span style={muted}>6 min read</span>
          </Card.Footer>
        </Card>
      ))}
    </div>
  ),
};

/** Text only: no media, no footer. The card still holds its shape. */
export const TextOnly: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
      <Card>
        <Card.Header
          eyebrow='Note'
          title='Density is a decision, not a setting'
        />
        <Card.Body>
          <Body />
        </Card.Body>
      </Card>
      <Card tone='sunken'>
        <Card.Body>
          <Body />
        </Card.Body>
      </Card>
    </div>
  ),
};

/** In a page: the card is the unit of a dashboard, not a specimen on a shelf. */
export const RealContent: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', maxInlineSize: 1100 }}>
      {[
        { title: 'Deployments', value: '96', meta: 'green builds this week', src: './img/card-1.png' },
        { title: 'Incidents', value: '3', meta: 'all resolved', src: './img/card-3.png' },
        { title: 'Coverage', value: '94%', meta: 'across nine packages', src: './img/card-4.png' },
      ].map((item) => (
        <Card key={item.title}>
          <Card.Media aspect='16/9'>
            <img
              src={item.src}
              alt=''
            />
          </Card.Media>
          <Card.Header
            eyebrow={item.title}
            title={item.value}
            description={item.meta}
          />
          <Card.Footer>
            <span style={muted}>This week</span>
            <Button
              size='sm'
              emphasis='ghost'
            >
              Details
            </Button>
          </Card.Footer>
        </Card>
      ))}
    </div>
  ),
};

/**
 * The site's card art: the component alone, sized for the card stage. Named `Mini` because `Card` is the component itself —
 * the capture looks for `Card`, `Specimen` or `Mini`, in that order.
 */
export const Mini: Story = {
  render: () => (
    <div style={{ maxInlineSize: 280 }}>
      <Card>
        <Card.Header
          eyebrow='Deployments'
          title='Production'
          actions={<Badge tone='success'>Healthy</Badge>}
          description='Three regions, one config.'
        />
      </Card>
    </div>
  ),
};
