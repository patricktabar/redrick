import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Heading, Text } from '../src/components/typography/typography.tsx';

describe('Heading', () => {
  it('renders h2 by default with the mapped role', () => {
    render(<Heading>Section</Heading>);
    const el = screen.getByRole('heading', { level: 2, name: 'Section' });
    expect(el.tagName).toBe('H2');
    expect(el).toHaveAttribute('data-role', 'headline-md');
  });

  it('maps level to the M3 role', () => {
    render(<Heading level={1}>Page</Heading>);
    const el = screen.getByRole('heading', { level: 1, name: 'Page' });
    expect(el).toHaveAttribute('data-role', 'headline-lg');
  });

  it('decouples visual size from document level', () => {
    render(
      <Heading
        level={2}
        size='title-sm'
      >
        Sidebar
      </Heading>,
    );
    const el = screen.getByRole('heading', { level: 2, name: 'Sidebar' });
    expect(el.tagName).toBe('H2');
    expect(el).toHaveAttribute('data-role', 'title-sm');
  });

  it('keeps the consumer className', () => {
    render(<Heading className='mine'>x</Heading>);
    expect(screen.getByRole('heading', { name: 'x' }).className).toMatch(/mine$/);
  });
});

describe('Text', () => {
  it('renders a span with the body role by default', () => {
    render(<Text>body</Text>);
    const el = screen.getByText('body');
    expect(el.tagName).toBe('SPAN');
    expect(el).toHaveAttribute('data-role', 'body-md');
    expect(el).toHaveAttribute('data-tone', 'default');
  });

  it('renders the requested element', () => {
    render(<Text as='p'>para</Text>);
    expect(screen.getByText('para').tagName).toBe('P');
  });

  it('exposes tone, size and numeric hints as data attributes', () => {
    render(
      <Text
        size='title-lg'
        tone='danger'
        numeric
      >
        1,248.00
      </Text>,
    );
    const el = screen.getByText('1,248.00');
    expect(el).toHaveAttribute('data-role', 'title-lg');
    expect(el).toHaveAttribute('data-tone', 'danger');
    expect(el).toHaveAttribute('data-numeric', '');
  });

  it('does not clobber the aria role attribute', () => {
    render(<Text role='note'>aside</Text>);
    expect(screen.getByRole('note')).toHaveTextContent('aside');
  });
});
