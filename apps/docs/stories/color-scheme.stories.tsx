import { applyScheme, colorSchemeScriptSource, type ColorSchemePreference } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const meta = {
  title: 'Foundations/Color scheme',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * `ColorSchemeScript` is the blocking snippet for `<head>`: it sets `data-rdk-scheme` before the first paint, so a
 * dark app does not flash white on a cold load. These three buttons call the same logic at runtime.
 */
function SchemeDemo() {
  const [current, setCurrent] = useState<ColorSchemePreference>('system');
  return (
      <div style={{ display: 'grid', gap: 16, justifyItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['light', 'dark', 'system'] as const).map((preference) => (
            <button
              key={preference}
              type='button'
              onClick={() => {
                applyScheme(preference);
                setCurrent(preference);
              }}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--rdk-radius-md)',
                border: '1px solid var(--rdk-color-border-default)',
                background: preference === current ? 'var(--rdk-color-accent-3)' : 'var(--rdk-color-bg-surface)',
                color: 'var(--rdk-color-fg-default)',
                fontFamily: 'var(--rdk-font-family-label-md)',
                cursor: 'pointer',
              }}
            >
              {preference}
            </button>
          ))}
        </div>
        <p style={{ margin: 0, fontFamily: 'var(--rdk-font-family-body-sm)', color: 'var(--rdk-color-fg-muted)' }}>
          Preference: {current} — the attribute is on &lt;html&gt;, the storage key is rdk-scheme.
        </p>
        <pre
          style={{
            margin: 0,
            maxInlineSize: 560,
            whiteSpace: 'pre-wrap',
            padding: 12,
            borderRadius: 'var(--rdk-radius-md)',
            background: 'var(--rdk-color-bg-sunken)',
            fontFamily: 'var(--rdk-font-family-mono-sm)',
            fontSize: 11,
          }}
        >
          {colorSchemeScriptSource()}
        </pre>
      </div>
  );
}

export const Preference: Story = {
  render: () => <SchemeDemo />,
};
