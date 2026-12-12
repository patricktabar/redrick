import { expect, test } from '@playwright/test';

/**
 * The dark-scheme visual pass.
 *
 * `audit_theme` proves the tokens contrast; it says nothing about whether a component *renders* in dark.
 * This suite screenshots the stories that paint a colour surface, in both schemes, and compares against a
 * committed baseline.
 *
 * The curated list is deliberate: 391 stories × 2 schemes is ten minutes and a baseline that churns on every
 * text tweak. These are the surfaces where a dark regression is born — fills, borders, overlays, states.
 * The full matrix (every story, both schemes) is a follow-up: it needs a generated story list, and the
 * curated set is where the regressions actually are.
 */
const SURFACES = [
  'components-banner--tones',
  'components-badge--tones',
  'components-toast--stacked',
  'components-datatable--playground',
  'components-infostate--waiting',
  'components-canvasnode--tones',
  'components-canvasnode--schemes',
  'components-button--emphasis-matrix',
  'components-tabs--playground',
  'components-dialog--playground',
  'components-menu--playground',
  'components-textfield--playground',
  'components-metricscard--playground',
  'components-skeleton--card',
  'components-spinner--variants',
  'components-segmentedcontrol--playground',
  'components-pattern--all',
  'components-status--playground',
  'components-tile--playground',
  // Real-content stories (#22): the Italian copy is where a column width or a chip breaks.
  'components-page--real-content',
  'components-button--real-content',
  'components-textfield--real-content',
  'components-select--real-content',
  'components-table--real-content',
  'components-dialog--real-content',
  'components-banner--real-content',
  'components-taggroup--real-content',
  'components-avatar--real-content',
  'components-badge--real-content',
  'components-status--real-content',
  'components-checkbox--real-content',
  'components-radio--real-content',
  'components-switch--real-content',
  'components-textarea--real-content',
  'components-combobox--real-content',
  'components-datefield--real-content',
  'components-tabs--real-content',
  'components-breadcrumbs--real-content',
  'components-menu--real-content',
  'components-disclosure--real-content',
  'components-toolbar--real-content',
  'components-progressbar--real-content',
  'components-meter--real-content',
  'components-slider--real-content',
  'components-searchfield--real-content',
  'components-numberfield--real-content',
  'components-tokenfield--real-content',
  'components-link--real-content',
  'components-form--real-content',
  'components-filetrigger--real-content',
  'components-listbox--real-content',
  'components-gridlist--real-content',
  'components-separator--real-content',
  'components-keyboard--real-content',
  'components-tooltip--real-content',
  'components-popover--real-content',
  'components-colorpicker--real-content',
  'components-calendar--real-content',
  'components-datepicker--real-content',
  'components-timefield--real-content',
  'components-sheet--real-content',
  'components-scrollarea--real-content',
  'components-canvasnode--real-content',
  'components-typography--real-content',
  'components-togglebutton--real-content',
  'components-skeleton--real-content',
  'components-spinner--real-content',
  'components-rangecalendar--real-content',
  'components-daterangepicker--real-content',
  'components-toast--real-content',
  'components-themetoggle--real-content',
];

const SCHEMES = ['ember-light', 'ember-dark'] as const;

test.describe('scheme surfaces', () => {
  for (const id of SURFACES) {
    for (const scheme of SCHEMES) {
      test(`${id} · ${scheme}`, async ({ page }) => {
        await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${scheme}`);
        // Fonts, the theme attribute, and the two components that position themselves after mount: the tab
        // indicator measures its track in a rAF, and a popover moves once its collision detection runs. A flat
        // 200ms caught them mid-flight on four stories (21px, the width of the indicator's first frame).
        await page.evaluate(() =>
          document.fonts.ready.then(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          ),
        );
        await page.waitForTimeout(250);
        await expect(page).toHaveScreenshot(`${id.replace(/[^a-z0-9]+/gi, '-')}-${scheme}.png`, {
          fullPage: true,
          animations: 'disabled',
          // The sliding tab indicator is placed by JS from a measured track, so its edges land on different
          // subpixels between runs: five pixels on a 900×700 surface, and never in the same place twice. A
          // regression worth catching moves hundreds; eight is the noise floor, not a tolerance for drift.
          maxDiffPixels: 8,
        });
      });
    }
  }
});
