import { ICON_SET, type IconName } from '@patricktabar/redrick-react/icons';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Foundations/Icons',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const GROUPS: Record<string, IconName[]> = {
  'Navigation and chrome': ['IconChevronDown', 'IconChevronLeft', 'IconChevronRight', 'IconChevronsUpDown', 'IconArrowLeft', 'IconArrowRight', 'IconExternal', 'IconMenu', 'IconSidebar'],
  Actions: ['IconX', 'IconMore', 'IconPlus', 'IconMinus', 'IconEdit', 'IconTrash', 'IconCopy', 'IconDownload', 'IconUpload', 'IconFilter', 'IconSearch', 'IconRefresh'],
  Status: ['IconCheck', 'IconSuccess', 'IconAlert', 'IconError', 'IconInfo', 'IconLoading', 'IconClock', 'IconEye', 'IconEyeOff'],
  Objects: ['IconFile', 'IconFolder', 'IconAttachment', 'IconLink', 'IconCalendar', 'IconUser', 'IconImage'],
  'Data and layout': ['IconList', 'IconGrid', 'IconSort'],
  Other: ['IconStar'],
};

/** The forty-seven of decision 0012, in the three sizes they are used at. */
export const Gallery: Story = {
  render: () => (
    <div style={{ padding: 24, display: 'grid', gap: 24 }}>
      {Object.entries(GROUPS).map(([group, names]) => (
        <section key={group}>
          <h2
            style={{
              margin: '0 0 12px',
              fontFamily: 'var(--rdk-font-family-label-sm)',
              fontSize: 11,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: 'var(--rdk-color-fg-muted)',
            }}
          >
            {group}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))', gap: 12 }}>
            {names.map((name) => {
              const Glyph = ICON_SET[name];
              return (
                <div
                  key={name}
                  style={{
                    display: 'grid',
                    gap: 8,
                    padding: 12,
                    borderRadius: 'var(--rdk-radius-md)',
                    border: '1px solid var(--rdk-color-border-subtle)',
                    background: 'var(--rdk-color-bg-surface)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--rdk-color-fg-default)' }}>
                    <Glyph size='sm' />
                    <Glyph size='md' />
                    <Glyph size='lg' />
                  </div>
                  <code
                    style={{
                      fontFamily: 'var(--rdk-font-family-mono-sm)',
                      fontSize: 10,
                      color: 'var(--rdk-color-fg-muted)',
                    }}
                  >
                    {name.replace('Icon', '')}
                  </code>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  ),
};
