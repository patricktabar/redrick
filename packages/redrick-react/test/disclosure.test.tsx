import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Disclosure } from '../src/components/disclosure/disclosure.tsx';

describe('Disclosure', () => {
  it('renders a collapsed disclosure with an aria-expanded trigger', () => {
    render(
      <Disclosure.Root>
        <Disclosure.Heading>
          <Disclosure.Trigger>Shipping</Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>Ships in 2–3 days.</Disclosure.Panel>
      </Disclosure.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'Shipping' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    // RAC keeps the panel mounted and hides it, so assert visibility rather than presence.
    expect(screen.queryByText('Ships in 2–3 days.')).not.toBeVisible();
  });

  it('expands on click', async () => {
    render(
      <Disclosure.Root>
        <Disclosure.Heading>
          <Disclosure.Trigger>Shipping</Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>Ships in 2–3 days.</Disclosure.Panel>
      </Disclosure.Root>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Shipping' }));
    expect(screen.getByRole('button', { name: 'Shipping' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Ships in 2–3 days.')).toBeInTheDocument();
  });

  it('keeps a single panel open in an exclusive group', async () => {
    render(
      <Disclosure.Group allowsMultipleExpanded={false}>
        <Disclosure.Root id='a'>
          <Disclosure.Heading>
            <Disclosure.Trigger>One</Disclosure.Trigger>
          </Disclosure.Heading>
          <Disclosure.Panel>First</Disclosure.Panel>
        </Disclosure.Root>
        <Disclosure.Root id='b'>
          <Disclosure.Heading>
            <Disclosure.Trigger>Two</Disclosure.Trigger>
          </Disclosure.Heading>
          <Disclosure.Panel>Second</Disclosure.Panel>
        </Disclosure.Root>
      </Disclosure.Group>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'One' }));
    await userEvent.click(screen.getByRole('button', { name: 'Two' }));
    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('aria-expanded', 'true');
  });
});
