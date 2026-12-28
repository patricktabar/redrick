import '@patricktabar/redrick-fonts/inter.css';
import '@patricktabar/redrick-fonts/serif.css';
import '@patricktabar/redrick-fonts/mono.css';
import '@patricktabar/redrick-react/styles.css';
import { printBanner, RedrickDevTools } from '@patricktabar/redrick-react/devtools';
import '@patricktabar/redrick-tokens/themes/index.css';
import '@patricktabar/redrick-tokens/density.css';
import presets from '@patricktabar/redrick-tokens/presets.json';
import type { Decorator } from '@storybook/react';
import { I18nProvider } from 'react-aria-components';
import { authoredSource } from './authored-source.ts';
import './public-names.ts';
import { RealCopyProvider, type RealLang } from '../stories/real-copy.tsx';
import './preview.css';

interface PresetManifest {
  families: { id: string; name: string }[];
  variants: { id: string; family: string; scheme: string }[];
}

const manifest = presets as PresetManifest;
const familyName = (id: string) => manifest.families.find((family) => family.id === id)?.name ?? id;

/**
 * The docs are one of the system's own surfaces, so they print the watermark — once per iframe, on the
 * first story rendered, not on every navigation.
 */
let bannerPrinted = false;

/**
 * The toolbar lists the presets the packages actually ship, read from the manifest — a story is
 * never reviewed in one theme by accident, and adding a preset needs no change here.
 */
const preview = {
  initialGlobals: { theme: 'redrick-light', lang: 'it', devtools: 'off' },
  globalTypes: {
    lang: {
      name: 'Language',
      description: 'Content language of the real-content stories',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'it', title: 'Italiano' },
          { value: 'en', title: 'English' },
        ],
        showName: true,
        dynamicTitle: true,
      },
    },
    theme: {
      name: 'Theme',
      description: 'Shipped preset variant',
      toolbar: {
        icon: 'paintbrush',
        items: manifest.variants.map((variant) => ({
          value: variant.id,
          title: `${familyName(variant.family)} · ${variant.scheme}`,
        })),
        showName: true,
        dynamicTitle: true,
      },
    },
    devtools: {
      name: 'Devtools',
      description: 'Mount RedrickDevTools around the story',
      toolbar: {
        icon: 'wrench',
        items: [
          { value: 'off', title: 'Off' },
          { value: 'on', title: 'On' },
        ],
        showName: true,
        dynamicTitle: true,
      },
    },
    density: {
      name: 'Density',
      description: 'Spacing scale; type size stays fixed',
      toolbar: {
        icon: 'zoom',
        items: ['compact', 'comfortable', 'spacious'],
        showName: true,
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    ((Story, context) => {
      const id = (context.globals.theme as string) ?? 'redrick-light';
      const scheme = manifest.variants.find((variant) => variant.id === id)?.scheme ?? 'light';
      const lang = ((context.globals.lang as string) ?? 'it') as RealLang;
      // The watermark's own story prints on purpose — it is the demo of the API — so the decorator stays
      // out of its way, or the console would show the same block twice.
      const ownsItsConsole = (context.title ?? '').startsWith('Tools/Console watermark');
      if (typeof window !== 'undefined' && !bannerPrinted && !ownsItsConsole) {
        bannerPrinted = true;
        printBanner();
      }
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.rdkTheme = id;
        document.documentElement.dataset.rdkScheme = scheme;
        document.documentElement.dataset.rdkDensity = (context.globals.density as string) ?? 'comfortable';
        document.documentElement.lang = lang;
        document.body.style.background = 'var(--rdk-color-bg-canvas)';
        document.body.style.color = 'var(--rdk-color-fg-default)';
      }
      /*
       * `?cardTile=1` renders the story on the site's component-card field: the B2 gradient, the dot pattern, and the
       * components re-declared in white. It is a capture mode, not a story mode — the site's card art is photographed
       * here, so the drawing and the component can never drift apart.
       */
      const onCard =
        typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('cardTile') === '1';

      const page = (
        <RealCopyProvider lang={lang}>
          {/* The language is not only the strings: a date and a currency format with it. */}
          <I18nProvider locale={lang === 'it' ? 'it-IT' : 'en-US'}>
            <Story />
          </I18nProvider>
        </RealCopyProvider>
      );

      // The toolbar's Devtools switch mounts the real window around the story: `force` because a built
      // Storybook is a production bundle, `hideBanner` because the decorator already printed the watermark.
      const withDevtools = (context.globals.devtools as string) === 'on';
      const story = withDevtools ? (
        <RedrickDevTools
          force
          hideBanner
        >
          {page}
        </RedrickDevTools>
      ) : (
        page
      );

      if (!onCard) return story;

      return (
        <div className='site-card-tile'>
          <div className='site-card-scope'>
            {/* The capture measures this box and scales it to fit: a card shows the whole component, never a crop. */}
            <div className='site-card-scale'>{story}</div>
          </div>
        </div>
      );
    }) as Decorator,
  ],
  parameters: {
    controls: { expanded: true },
    /*
     * The docs are the definition of done, and a story that cannot be read is a picture, not documentation:
     * the source panel is open by default on every canvas, so the JSX that produces the example is one glance
     * away instead of one click. A page that needs the room can still pass `sourceState='none'` on its Canvas.
     *
     * What the panel prints is Storybook's extraction, which wraps a `render` in the story object and keeps
     * the `{...args}` spreads; `authoredSource` reduces it to the JSX a consumer types. A story whose code
     * cannot be reached that way — one that renders a local helper — says it outright with `source.code`.
     */
    docs: {
      /*
       * The code panel is the canvas-level twin of the source block: the same snippet, in a panel beside the story, so a
       * reviewer reading a component sees the JSX without leaving the canvas. It reuses the source configuration below —
       * `authoredSource` is what makes it the code a consumer types rather than Storybook's extraction of the story.
       */
      codePanel: true,
      canvas: { sourceState: 'shown' },
      source: { language: 'tsx', transform: authoredSource },
    },
    /*
     * The component groups are a reading order, not an alphabet: you meet a Button before you meet the
     * Overlay it opens. Foundations opens with Redrick — the landing page — then the token pages; Guides and
     * Patterns sit at the bottom, Charts after Data & AI.
     */
    options: {
      storySort: {
        order: [
          'Foundations',
          ['Redrick', 'Brand', 'Color', 'Elevation & Motion', 'Spacing & Radius', 'Typography', 'Z-index'],
          'Actions',
          'Forms',
          'Pickers',
          'Collections',
          'Overlays',
          'Navigation',
          'Layout',
          'Content',
          'Media',
          'Feedback & status',
          'Data & AI',
          'Charts',
          'Tools',
          'Guides',
          [
            // The reading order the docs sidebar uses: Getting started opens, support closes.
            'Getting started',
            'Integration',
            'Theming',
            'Composition',
            'Composition patterns',
            'Forms',
            'Data tables',
            'Data display',
            'Feedback',
            'Loading states',
            'Navigation',
            'Layout',
            'Charts',
            'Canvas',
            'AI chat',
            'Accessibility',
            'Internationalization',
            'Right-to-left',
            'Motion',
            'Density',
            'Shape and surface',
            'Presets',
            'Formatting',
            'Devtools',
            'Packages and the repository',
            'Agent integration (MCP)',
            'Parity with other systems',
            'Support',
          ],
          'Patterns',
        ],
      },
    },
  },
};

export default preview;
