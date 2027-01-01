import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Disclosure } from '../src/components/disclosure/disclosure.tsx';
import { Button } from '../src/components/button/button.tsx';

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

  it('renders header actions beside the trigger without toggling on click', async () => {
    const onAction = vi.fn();
    render(
      <Disclosure.Root>
        <Disclosure.Heading>
          <Disclosure.Trigger>Shipping</Disclosure.Trigger>
          <Disclosure.Actions>
            <Button onPress={onAction}>Copy</Button>
          </Disclosure.Actions>
        </Disclosure.Heading>
        <Disclosure.Panel>Ships in 2–3 days.</Disclosure.Panel>
      </Disclosure.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'Shipping' });
    const action = screen.getByRole('button', { name: 'Copy' });
    expect(action.closest('[data-rdk-part="disclosure__trigger"]')).toBeNull();
    expect(action.closest('[data-rdk-part="disclosure__actions"]')).not.toBeNull();
    await userEvent.click(action);
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Ships in 2–3 days.')).not.toBeVisible();
  });

  it('keeps header actions keyboard reachable without toggling on Enter', async () => {
    const onAction = vi.fn();
    render(
      <Disclosure.Root>
        <Disclosure.Heading>
          <Disclosure.Trigger>Shipping</Disclosure.Trigger>
          <Disclosure.Actions>
            <Button onPress={onAction}>Copy</Button>
          </Disclosure.Actions>
        </Disclosure.Heading>
        <Disclosure.Panel>Ships in 2–3 days.</Disclosure.Panel>
      </Disclosure.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'Shipping' });
    const action = screen.getByRole('button', { name: 'Copy' });
    trigger.focus();
    await userEvent.tab();
    expect(action).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
