import '@patricktabar/redrick-fonts/inter.css';
import '@patricktabar/redrick-fonts/serif.css';
import '@patricktabar/redrick-fonts/mono.css';
import '@patricktabar/redrick-react/styles.css';
import '@patricktabar/redrick-tokens/themes/redrick-dark.css';
import './preview.css';

const preview = {
  initialGlobals: { theme: 'light' },
  globalTypes: {
    theme: {
      name: 'Theme',
      toolbar: { items: ['light', 'dark'], showName: true, dynamicTitle: true },
    },
  },
  decorators: [
    (Story, context) => {
      const theme = (context.globals.theme as string) ?? 'light';
      if (typeof document !== 'undefined') {
        if (theme === 'dark') document.documentElement.dataset.rdkTheme = 'redrick-dark';
        else delete document.documentElement.dataset.rdkTheme;
        document.documentElement.dataset.rdkScheme = theme;
        document.body.style.background = 'var(--rdk-color-bg-canvas)';
        document.body.style.color = 'var(--rdk-color-fg-default)';
      }
      return <Story />;
    },
  ],
  parameters: { controls: { expanded: true } },
};

export default preview;
