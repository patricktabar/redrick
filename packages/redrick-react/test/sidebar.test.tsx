import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Sidebar } from '../src/components/sidebar/sidebar.tsx';
import { expectConformant } from './conformance.tsx';

const nav = (props: Partial<Parameters<typeof Sidebar.Root>[0]> = {}) => (
  <Sidebar.Root {...props}>
    <Sidebar.Section label='Workspace'>
      <Sidebar.Item
        href='/deploys'
        icon={<span />}
        label='Deploys'
        isCurrent
      />
      <Sidebar.Item
        href='/logs'
        icon={<span />}
        label='Logs'
      />
    </Sidebar.Section>
  </Sidebar.Root>
);

describe('Sidebar', () => {
  it('is a labelled navigation landmark', () => {
    expectConformant(nav(), { role: 'navigation', name: 'Primary', className: /rdk-sidebar/ });
  });

  it('keeps every destination reachable by name when collapsed', () => {
    render(nav({ defaultCollapsed: true }));
    expect(screen.getByRole('link', { name: 'Deploys' })).toHaveAttribute('href', '/deploys');
    expect(screen.getByRole('link', { name: 'Logs' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Deploys' })).toHaveAttribute('aria-current', 'page');
  });

  it('has a toggle that reports its state and renames itself', async () => {
    render(nav());
    const toggle = screen.getByRole('button', { name: 'Collapse navigation' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(toggle);

    const expanded = screen.getByRole('button', { name: 'Expand navigation' });
    expect(expanded).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('navigation', { name: 'Primary' })).toHaveAttribute('data-collapsed', 'true');
  });

  it('reports the next state without moving when controlled', async () => {
    const onCollapsedChange = vi.fn();
    render(nav({ collapsed: false, onCollapsedChange }));
    await userEvent.click(screen.getByRole('button', { name: 'Collapse navigation' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    // Controlled: the parent has not re-rendered, so the rail is still expanded.
    expect(screen.getByRole('button', { name: 'Collapse navigation' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('honours defaultCollapsed when the app has not taken ownership', () => {
    render(nav({ defaultCollapsed: true }));
    expect(screen.getByRole('button', { name: 'Expand navigation' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens a nested group in a popover when there is no room to expand inline', async () => {
    render(
      <Sidebar.Root defaultCollapsed>
        <Sidebar.Section label='Workspace'>
          <Sidebar.Group
            label='Account'
            icon={<span />}
          >
            <Sidebar.Item
              href='/profile'
              label='Profile'
            />
            <Sidebar.Item
              href='/billing'
              label='Billing'
            />
          </Sidebar.Group>
        </Sidebar.Section>
      </Sidebar.Root>,
    );

    const trigger = screen.getByRole('button', { name: 'Account' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(await screen.findByRole('dialog', { name: 'Account' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Billing' })).toBeInTheDocument();
  });

  it('renders nested items inline when expanded', () => {
    render(
      <Sidebar.Root>
        <Sidebar.Section label='Workspace'>
          <Sidebar.Group label='Account'>
            <Sidebar.Item
              href='/profile'
              label='Profile'
            />
          </Sidebar.Group>
        </Sidebar.Section>
      </Sidebar.Root>,
    );
    expect(screen.queryByRole('button', { name: 'Account' })).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Account' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument();
  });

  it('becomes a sheet with a labelled trigger when the shell is narrow', async () => {
    render(nav({ narrow: true }));
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    const trigger = screen.getByRole('button', { name: 'Open navigation' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);

    const panel = await screen.findByRole('dialog', { name: 'Primary' });
    expect(panel).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Deploys' })).toBeInTheDocument();
  });

  it('lets a row act instead of navigate, in the same box', async () => {
    const onPress = vi.fn();
    render(
      <Sidebar.Root>
        <Sidebar.Section label='Workspace'>
          <Sidebar.Item
            label='Notifiche'
            icon={<span />}
            onPress={onPress}
          />
        </Sidebar.Section>
      </Sidebar.Root>,
    );

    // No href means no lie: the row is a button, and it carries the same marker as a link row.
    const row = screen.getByRole('button', { name: 'Notifiche' });
    expect(row.getAttribute('data-rdk-part')).toBe('sidebar__item');
    expect(screen.queryByRole('link', { name: 'Notifiche' })).not.toBeInTheDocument();
    // An acting row is not a destination, so it never claims to be the current page.
    expect(row).not.toHaveAttribute('aria-current');

    await userEvent.click(row);
    expect(onPress).toHaveBeenCalled();
  });

  it('drops its own collapse toggle when the consumer owns that control', () => {
    render(nav({ showCollapseToggle: false }));
    expect(screen.queryByRole('button', { name: 'Collapse navigation' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Expand navigation' })).not.toBeInTheDocument();
    // The footer is still there — the consumer keeps its layout and pinning, only the toggle is gone.
    expect(document.querySelector('.rdk-sidebar__footer')).toBeTruthy();
  });
});

describe('the rail chip reads the row it is over', () => {
  const rail = () =>
    render(
      <Sidebar.Root
        defaultCollapsed
        footer={
          <>
            <Sidebar.Item
              label='Notifiche'
              icon={<span />}
            />
            <Sidebar.Item
              href='/proponi'
              label='Proponi una modifica'
              icon={<span />}
            />
          </>
        }
      >
        <Sidebar.Section label='Workspace'>
          <Sidebar.Item
            href='/deploys'
            icon={<span />}
            label='Deploys'
          />
        </Sidebar.Section>
      </Sidebar.Root>,
    );

  const chipIn = (container: HTMLElement) => {
    const chip = container.querySelector('[role=tooltip]');
    if (!chip) throw new Error('the rail has no chip');
    return chip;
  };

  it('gives a footer row the same chip text as a nav row', () => {
    const { container } = rail();
    const chip = chipIn(container);

    // The nav row is the control: this half already worked before the footer was covered.
    fireEvent.pointerOver(screen.getByRole('link', { name: 'Deploys' }));
    expect(chip.textContent).toBe('Deploys');

    fireEvent.pointerOut(screen.getByRole('link', { name: 'Deploys' }), { relatedTarget: document.body });
    expect(chip.textContent).toBe('');

    fireEvent.pointerOver(screen.getByRole('button', { name: 'Notifiche' }));
    expect(chip.textContent).toBe('Notifiche');
    expect(chip).toHaveAttribute('data-visible', 'true');
  });

  it('gives a footer link the same chip on focus, not only on hover', () => {
    const { container } = rail();
    const chip = chipIn(container);

    fireEvent.focusIn(screen.getByRole('link', { name: 'Proponi una modifica' }));
    expect(chip.textContent).toBe('Proponi una modifica');
    expect(chip).toHaveAttribute('data-visible', 'true');
  });

  it("does not leave the nav row's chip behind when the pointer lands on a footer row", () => {
    const { container } = rail();
    const chip = chipIn(container);
    const navRow = screen.getByRole('link', { name: 'Deploys' });

    fireEvent.pointerOver(navRow);
    // Pointer-out of the nav row carries the row it is going to: whatever happens next, the chip
    // may not keep reading "Deploys".
    fireEvent.pointerOut(navRow, { relatedTarget: screen.getByRole('button', { name: 'Notifiche' }) });
    fireEvent.pointerOver(screen.getByRole('button', { name: 'Notifiche' }));

    expect(chip.textContent).not.toBe('Deploys');
    expect(chip.textContent).toBe('Notifiche');
  });
});

describe('the section label is a role with a lever', () => {
  const sectionLabel = (tone?: 'label' | 'accent' | 'subtle') => {
    const { container } = render(
      <Sidebar.Root sectionLabelTone={tone}>
        <Sidebar.Section label='Workspace'>
          <Sidebar.Item
            href='/deploys'
            label='Deploys'
          />
        </Sidebar.Section>
      </Sidebar.Root>,
    );
    const label = container.querySelector('.rdk-sidebar__section-label');
    if (!label) throw new Error('the section has no label');
    return label;
  };

  it('defaults to the label role, the ink the page eyebrow uses', () => {
    expect(sectionLabel()).toHaveAttribute('data-section-label-tone', 'label');
  });

  it('takes a tone from the consumer', () => {
    expect(sectionLabel('accent')).toHaveAttribute('data-section-label-tone', 'accent');
    expect(sectionLabel('subtle')).toHaveAttribute('data-section-label-tone', 'subtle');
  });
});

describe('the chrome speaks the product language', () => {
  const renderWith = (labels: Record<string, string>) =>
    render(
      <Sidebar.Root
        label='Navigazione'
        labels={labels}
      >
        <Sidebar.Section label='Lavoro'>
          <Sidebar.Item
            label='Pratiche'
            icon={<span />}
          />
        </Sidebar.Section>
        <Sidebar.Footer />
      </Sidebar.Root>,
    );

  it('defaults to English so nothing breaks on adoption', () => {
    const { container } = renderWith({});
    const toggle = container.querySelector('.rdk-sidebar__toggle');
    expect(toggle?.textContent).toContain('Collapse navigation');
  });

  it('takes every word from the product', () => {
    const { container } = renderWith({ collapse: 'Comprimi navigazione', expand: 'Espandi navigazione' });
    const toggle = container.querySelector('.rdk-sidebar__toggle');
    expect(toggle?.textContent).toContain('Comprimi navigazione');
    expect(container.textContent).not.toMatch(/collapse navigation/i);
  });
});
