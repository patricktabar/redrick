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
  'feedback-status-banner--tones',
  'feedback-status-badge--tones',
  'feedback-status-toast--stacked',
  'collections-datatable--playground',
  'feedback-status-infostate--waiting',
  'layout-canvasnode--tones',
  'layout-canvasnode--schemes',
  'actions-button--emphasis-matrix',
  'navigation-tabs--playground',
  'overlays-dialog--playground',
  'collections-menu--playground',
  'forms-textfield--playground',
  'data-ai-metricscard--playground',
  'feedback-status-skeleton--card',
  'feedback-status-spinner--variants',
  'forms-segmentedcontrol--playground',
  'layout-pattern--all',
  'feedback-status-status--playground',
  'layout-tile--playground',
  'content-card--playground',
  'content-card--tones',
  'content-card--real-content',
  'layout-page--real-content',
  'actions-button--real-content',
  'forms-textfield--real-content',
  'forms-select--real-content',
  'collections-table--real-content',
  'overlays-dialog--real-content',
  'feedback-status-banner--real-content',
  'collections-taggroup--real-content',
  'content-avatar--real-content',
  'feedback-status-badge--real-content',
  'feedback-status-status--real-content',
  'forms-checkbox--real-content',
  'forms-radio--real-content',
  'forms-switch--real-content',
  'forms-textarea--real-content',
  'forms-combobox--real-content',
  'pickers-datefield--real-content',
  'navigation-tabs--real-content',
  'navigation-breadcrumbs--real-content',
  'collections-menu--real-content',
  'navigation-disclosure--real-content',
  'actions-toolbar--real-content',
  'feedback-status-progressbar--real-content',
  'feedback-status-meter--real-content',
  'forms-slider--real-content',
  'forms-searchfield--real-content',
  'forms-numberfield--real-content',
  'forms-tokenfield--real-content',
  'navigation-link--real-content',
  'forms-form--real-content',
  'forms-filetrigger--real-content',
  'collections-listbox--real-content',
  'collections-gridlist--real-content',
  'layout-separator--real-content',
  'content-keyboard--real-content',
  'overlays-tooltip--real-content',
  'overlays-popover--real-content',
  'pickers-colorpicker--real-content',
  'pickers-calendar--real-content',
  'pickers-datepicker--real-content',
  'pickers-timefield--real-content',
  'overlays-sheet--real-content',
  'layout-scrollarea--real-content',
  'layout-canvasnode--real-content',
  'content-typography--real-content',
  'actions-togglebutton--real-content',
  'feedback-status-skeleton--real-content',
  'feedback-status-spinner--real-content',
  'pickers-rangecalendar--real-content',
  'pickers-daterangepicker--real-content',
  'feedback-status-toast--real-content',
  'forms-themetoggle--real-content',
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
