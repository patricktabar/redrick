import { AppShell } from '@patricktabar/redrick-react/app-shell';
import { Sidebar } from '@patricktabar/redrick-react/sidebar';
import { IconFile, IconFolder, IconGrid, IconPlus, IconSearch, IconCalendar } from '@patricktabar/redrick-react/icons';
import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useRef, useState } from 'react';
import '@patricktabar/redrick-tokens/themes/ember-light.css';
import '@patricktabar/redrick-tokens/themes/ember-dark.css';

const meta = {
  title: 'Layout/Sidebar',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const ITEMS = [
  { label: 'Overview', icon: IconGrid },
  { label: 'Documents', icon: IconFile },
  { label: 'Folders', icon: IconFolder },
  { label: 'Calendar', icon: IconCalendar },
  { label: 'Search', icon: IconSearch },
];

function Rail({ initial = false }: { initial?: boolean }) {
  const [collapsed, setCollapsed] = useState(initial);
  return (
    <AppShell.Root style={{ blockSize: 420 }}>
      <Sidebar.Root collapsed={collapsed} onCollapsedChange={setCollapsed}>
        <Sidebar.Section label='Workspace'>
          {ITEMS.map(({ label, icon: Icon }) => (
            <Sidebar.Item
              key={label}
              label={label}
              icon={<Icon />}
              href='#'
            />
          ))}
        </Sidebar.Section>
      </Sidebar.Root>
      <AppShell.Content>
        <p style={{ margin: 24, fontFamily: 'var(--rdk-font-family-body-md)' }}>
          {collapsed ? 'Rail: 60px, every destination still one click away.' : 'Expanded: 264px.'}
        </p>
      </AppShell.Content>
    </AppShell.Root>
  );
}

/**
 * The stories render `Rail`, a component that owns the collapse state, so the extracted source could only
 * ever say `<Rail />`. The rail is the state plus six elements, and that is what a consumer copies.
 */
function railSource(collapsed: boolean): string {
  return `const [collapsed, setCollapsed] = useState(${collapsed});

<AppShell.Root style={{ blockSize: 420 }}>
  <Sidebar.Root collapsed={collapsed} onCollapsedChange={setCollapsed}>
    <Sidebar.Section label='Workspace'>
      <Sidebar.Item label='Overview' icon={<IconGrid />} href='#' />
      <Sidebar.Item label='Documents' icon={<IconFile />} href='#' />
      <Sidebar.Item label='Folders' icon={<IconFolder />} href='#' />
      <Sidebar.Item label='Calendar' icon={<IconCalendar />} href='#' />
      <Sidebar.Item label='Search' icon={<IconSearch />} href='#' />
    </Sidebar.Section>
  </Sidebar.Root>

  <AppShell.Content>
    <p style={{ margin: 24 }}>{collapsed ? 'The rail: 60px.' : 'Expanded: 264px.'}</p>
  </AppShell.Content>
</AppShell.Root>`;
}

/** Expanded and collapsed, side by side: the rail keeps the destinations, not just the icons. */
export const Playground: Story = {
  render: () => <Rail />,
  parameters: { docs: { source: { code: railSource(false) } } },
};

export const Collapsed: Story = {
  render: () => <Rail initial />,
  parameters: { docs: { source: { code: railSource(true) } } },
};

/**
 * The three states sit within a few units of each other and no prose settles them: `aria-current` is a wash plus a 1px inset
 * ring, hover is the hover surface with no ring, focus is a 2px offset outline. The first row carries current **and** focus,
 * which is the pair a consumer actually asks about; the second holds focus alone, so the two can be told apart.
 *
 * Hover is a specimen — the attribute the stylesheet keys on, set directly — because a rendered story cannot hold a pointer.
 * The acting row at the bottom has no `href`: it is a button, in the same box as the rest.
 */
function StateSpecimen({ scheme }: { scheme: 'light' | 'dark' }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    host.querySelector('.rdk-sidebar__row:nth-child(3) .rdk-sidebar__item')?.setAttribute('data-hovered', 'true');
    host
      .querySelector<HTMLElement>('.rdk-sidebar__row:nth-child(4) .rdk-sidebar__item')
      ?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={root}
      data-rdk-theme={`ember-${scheme}`}
      style={{
        inlineSize: 280,
        border: '1px solid var(--rdk-color-border-subtle)',
        borderRadius: 8,
        overflow: 'hidden',
        background: 'var(--rdk-color-bg-canvas)',
      }}
    >
      <Sidebar.Root
        collapsed={false}
        showCollapseToggle={false}
        footer={<span style={{ padding: '0 12px', color: 'var(--rdk-color-fg-muted)', fontSize: 12 }}>{scheme}</span>}
      >
        <Sidebar.Section label='Project Apollo'>
          <Sidebar.Item
            label='Current + focus'
            icon={<IconGrid />}
            href='#overview'
            isCurrent
          />
          <Sidebar.Item
            label='Hover'
            icon={<IconFolder />}
            href='#folders'
          />
          <Sidebar.Item
            label='Focus only'
            icon={<IconFile />}
            href='#docs'
          />
          <Sidebar.Item
            label='Focus, not current'
            icon={<IconSearch />}
            href='#search'
          />
          <Sidebar.Item
            label='Proponi una modifica'
            icon={<IconPlus />}
            onPress={() => undefined}
          />
        </Sidebar.Section>
      </Sidebar.Root>
    </div>
  );
}

export const RowStates: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, padding: 24, background: 'var(--rdk-color-bg-canvas)' }}>
      <StateSpecimen scheme='light' />
      <StateSpecimen scheme='dark' />
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `// A row that acts: no href, so it is a button with the same box and tokens.
<Sidebar.Item label='Proponi una modifica' icon={<IconPlus />} onPress={openPanel} />

// The current page, focused, so the inset ring and the offset outline can be compared.
<Sidebar.Item label='Overview' icon={<IconGrid />} href='/overview' isCurrent />

// A consumer that owns the collapse control keeps the footer and drops the toggle.
<Sidebar.Root showCollapseToggle={false} footer={<Account />}>…</Sidebar.Root>`,
      },
    },
  },
};
