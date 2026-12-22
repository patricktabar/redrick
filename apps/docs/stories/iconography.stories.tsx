import { DOMAIN_ICONS } from '@patricktabar/redrick-react/domain-icons';
import { IconCopy, IconEdit, IconFile, IconPlus, IconTrash, IconUser } from '@patricktabar/redrick-react/icons';
import type { Meta, StoryObj } from '@storybook/react';
import '@patricktabar/redrick-tokens/themes/ember-light.css';
import '@patricktabar/redrick-tokens/themes/ember-dark.css';

const meta = {
  title: 'Foundations/Domain icons',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** The eighteen, with the surface each one comes from — the same list as the tickets, so the sheet is the audit. */
const CONCEPTS: Array<[keyof typeof DOMAIN_ICONS, string]> = [
  ['building', 'the firm · settings'],
  ['briefcase', 'professionals · settings'],
  ['book', 'price book · rail'],
  ['chat', 'channels · settings'],
  ['shield', 'permissions · settings'],
  ['quote', 'quote · documents'],
  ['invoice', 'invoice · documents'],
  ['receipt', 'expense receipt · documents'],
  ['delivery', 'delivery note · documents'],
  ['certificate', 'certificate · documents'],
  ['user-plus', 'invite a person · action'],
  ['order-check', 'generate an order · action'],
  ['hard-hat', 'building site · rail'],
  ['wallet', 'cash flow · rail'],
  ['users', 'contacts (a collection) · rail'],
  ['files', 'documents (a pile) · rail'],
  ['user-cog', 'collaborators · rail'],
  ['clipboard-list', 'checklist · rail'],
];

/** The chrome the domain set has to sit beside without looking drawn by someone else. */
const REFERENCE = [
  { name: 'IconEdit', Icon: IconEdit },
  { name: 'IconCopy', Icon: IconCopy },
  { name: 'IconTrash', Icon: IconTrash },
  { name: 'IconPlus', Icon: IconPlus },
  { name: 'IconUser', Icon: IconUser },
  { name: 'IconFile', Icon: IconFile },
];

const SIZES = [16, 20, 24] as const;

function Panel({ scheme }: { scheme: 'light' | 'dark' }) {
  return (
    <section
      data-rdk-theme={`ember-${scheme}`}
      style={{
        background: 'var(--rdk-color-bg-canvas)',
        color: 'var(--rdk-color-fg-default)',
        padding: 24,
        borderRadius: 10,
        border: '1px solid var(--rdk-color-border-subtle)',
        inlineSize: 560,
      }}
    >
      <h2
        style={{
          fontFamily: 'var(--rdk-font-family-label-sm)',
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--rdk-color-fg-label)',
          margin: '0 0 16px',
        }}
      >
        ember · {scheme}
      </h2>

      <table style={{ borderCollapse: 'collapse', inlineSize: '100%' }}>
        <tbody>
          {CONCEPTS.map(([key, caption]) => {
            const Icon = DOMAIN_ICONS[key];
            return (
              <tr key={key}>
                <td
                  style={{
                    padding: '6px 8px 6px 0',
                    fontFamily: 'var(--rdk-font-family-mono)',
                    fontSize: 11,
                    color: 'var(--rdk-color-fg-muted)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {key}
                </td>
                {SIZES.map((size) => (
                  <td
                    key={size}
                    style={{ padding: '6px 10px', textAlign: 'center' }}
                  >
                    <span style={{ display: 'inline-flex', color: 'var(--rdk-color-fg-default)' }}>
                      <Icon style={{ inlineSize: size, blockSize: size }} />
                    </span>
                  </td>
                ))}
                <td
                  style={{
                    padding: '6px 0',
                    fontFamily: 'var(--rdk-font-family-body-sm)',
                    fontSize: 12,
                    color: 'var(--rdk-color-fg-muted)',
                  }}
                >
                  {caption}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div
        style={{
          marginBlockStart: 20,
          paddingBlockStart: 16,
          borderBlockStart: '1px solid var(--rdk-color-border-subtle)',
          display: 'flex',
          gap: 16,
          alignItems: 'center',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--rdk-font-family-label-sm)',
            fontSize: 11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--rdk-color-fg-muted)',
          }}
        >
          reference
        </span>
        {REFERENCE.map(({ name, Icon }) => (
          <span
            key={name}
            title={name}
            style={{ display: 'inline-flex', color: 'var(--rdk-color-fg-default)' }}
          >
            <Icon style={{ inlineSize: 16, blockSize: 16 }} />
          </span>
        ))}
      </div>
    </section>
  );
}

/**
 * The twelve domain glyphs at 16, 20 and 24, in both schemes, with six chrome icons as the weight reference. The contract is
 * in `foundations/iconography`: 24-unit box, 2px stroke, round joins, no fill — Lucide's geometry, because these sit beside
 * the 47 and a heavier set would read as a different library.
 */
export const Sheet: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, padding: 24, flexWrap: 'wrap', background: '#191817' }}>
      <Panel scheme='light' />
      <Panel scheme='dark' />
    </div>
  ),
};

/** The two collisions the ticket rules on, shown rather than described. */
export const Collisions: Story = {
  render: () => {
    const Shield = DOMAIN_ICONS.shield;
    const UserPlus = DOMAIN_ICONS['user-plus'];
    return (
      <div style={{ padding: 24, display: 'flex', gap: 32, background: '#191817' }}>
        {(['light', 'dark'] as const).map((scheme) => (
          <section
            key={scheme}
            data-rdk-theme={`ember-${scheme}`}
            style={{
              background: 'var(--rdk-color-bg-canvas)',
              color: 'var(--rdk-color-fg-default)',
              padding: 24,
              borderRadius: 10,
              border: '1px solid var(--rdk-color-border-subtle)',
              inlineSize: 360,
              display: 'grid',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Shield style={{ inlineSize: 20, blockSize: 20 }} />
              <span style={{ fontFamily: 'var(--rdk-font-family-body-sm)', fontSize: 13 }}>
                Permissions is a shield — a lock is a <em>state</em>, not a section.
              </span>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <UserPlus style={{ inlineSize: 20, blockSize: 20 }} />
              <span style={{ fontFamily: 'var(--rdk-font-family-body-sm)', fontSize: 13 }}>
                Import stays <code>IconUpload</code>; download is files leaving.
              </span>
            </div>
          </section>
        ))}
      </div>
    );
  },
};
