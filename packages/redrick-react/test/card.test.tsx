import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from '../src/components/card/card.tsx';

describe('Card', () => {
  it('defaults to a vertical, surface, medium card', () => {
    const { container } = render(<Card>Body</Card>);
    const card = container.firstElementChild as HTMLElement;
    expect(card).toHaveAttribute('data-orientation', 'vertical');
    expect(card).toHaveAttribute('data-tone', 'surface');
    expect(card).toHaveAttribute('data-padding', 'md');
    expect(card).toHaveAttribute('data-media-position', 'start');
  });

  it('carries every axis as a data attribute, so the stylesheet owns the look', () => {
    const { container } = render(
      <Card
        orientation='horizontal'
        tone='accent'
        padding='lg'
        mediaPosition='end'
      >
        Body
      </Card>,
    );
    const card = container.firstElementChild as HTMLElement;
    expect(card.dataset.orientation).toBe('horizontal');
    expect(card.dataset.tone).toBe('accent');
    expect(card.dataset.padding).toBe('lg');
    expect(card.dataset.mediaPosition).toBe('end');
  });

  it('composes media, header, body and footer without inventing a layout of its own', () => {
    const { container } = render(
      <Card>
        <Card.Media aspect='4/3'>
          <img
            src='/x.png'
            alt=''
          />
        </Card.Media>
        <Card.Header
          eyebrow='Deployments'
          title='Production'
          description='Three regions, one config.'
        />
        <Card.Body>Copy</Card.Body>
        <Card.Footer>Actions</Card.Footer>
      </Card>,
    );
    expect(container.querySelector('.rdk-card__media')).toHaveAttribute('data-aspect', '4/3');
    expect(screen.getByText('Deployments')).toBeInTheDocument();
    expect(screen.getByText('Production')).toBeInTheDocument();
    expect(screen.getByText('Copy')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('makes the whole surface one link without wrapping the content in an anchor', () => {
    const { container } = render(
      <Card
        href='/production'
        label='Open Production'
      >
        <Card.Header title='Production' />
      </Card>,
    );
    const links = container.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/production');
    expect(links[0]?.getAttribute('aria-label')).toBe('Open Production');
    // The anchor is a sibling of the surface, not a parent of it: a button inside a link is invalid HTML.
    expect(links[0]?.querySelector('.rdk-card')).toBeNull();
  });

  it('drops the link when the card is disabled, and says so', () => {
    const { container } = render(
      <Card
        href='/production'
        isDisabled
      >
        Body
      </Card>,
    );
    expect(container.querySelector('a')).toBeNull();
    const card = container.querySelector('.rdk-card') as HTMLElement;
    expect(card).toHaveAttribute('data-disabled', '');
    expect(card).toHaveAttribute('aria-disabled', 'true');
  });

  it('switches the words to the on-media colours when the ground is a picture', () => {
    const { container } = render(<Card onMedia>x</Card>);
    expect(container.querySelector('.rdk-card')).toHaveAttribute('data-on-media', '');
  });

  it('marks selection as a state, not a class', () => {
    const { container } = render(<Card isSelected>x</Card>);
    expect(container.querySelector('.rdk-card')).toHaveAttribute('data-selected', '');
  });

  it('passes the media flags through to the stylesheet', () => {
    const { container } = render(
      <Card>
        <Card.Media
          background
          scrim
          fit='contain'
        >
          <img
            src='/x.png'
            alt=''
          />
        </Card.Media>
      </Card>,
    );
    const media = container.querySelector('.rdk-card__media') as HTMLElement;
    expect(media).toHaveAttribute('data-background', '');
    expect(media).toHaveAttribute('data-scrim', '');
    expect(media).toHaveAttribute('data-fit', 'contain');
  });
});
