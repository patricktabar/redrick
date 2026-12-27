import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * #413. The seven content sheets used to read the window's width. Each probe renders the same component in a
 * narrow column and a wide column on one page at a fixed 1280px window; the narrow declarations must follow
 * the column, not the window.
 *
 * The CSS is the built package CSS, not the source, so this measures what ships.
 */
const cssFiles = [
  'packages/redrick-tokens/dist/tokens.css',
  'packages/redrick-react/dist/styles/layers.css',
  'packages/redrick-react/dist/styles/base.css',
  'packages/redrick-react/dist/components/button/button.css',
  'packages/redrick-react/dist/components/schedule/schedule.css',
  'packages/redrick-react/dist/components/split-view/split-view.css',
  'packages/redrick-react/dist/components/carousel/carousel.css',
  'packages/redrick-react/dist/components/description-list/description-list.css',
  'packages/redrick-react/dist/components/action-button/action-button.css',
  'packages/redrick-react/dist/components/transfer-list/transfer-list.css',
  'packages/redrick-react/dist/components/pagination/pagination.css',
];

const css = cssFiles.map((file) => readFileSync(join(process.cwd(), file), 'utf8')).join('\n');

const column = (label: string, width: number, html: string) =>
  `<div class="probe-col" data-probe="${label}" style="width:${width}px">${html}</div>`;

const mount = async (page: Page, body: string) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.setContent(`<!doctype html>
    <style>
      ${css}
      html, body { margin: 0; }
      body { font-family: sans-serif; }
      .probe-row { display: grid; gap: 24px; justify-items: start; padding: 16px; }
      .probe-col { container-type: inline-size; }
      .pane { block-size: 100%; padding: 8px; background: var(--rdk-color-bg-surface); }
    </style>
    <div class="probe-row">${body}</div>`);
  expect(await page.evaluate(() => window.innerWidth)).toBe(1280);
};

const computed = (locator: Locator, property: string) =>
  locator.evaluate((element, prop) => getComputedStyle(element).getPropertyValue(prop), property);

const width = async (locator: Locator) => Math.round((await locator.boundingBox())!.width);

test('pagination hides the range line by column width, not window width', async ({ page }) => {
  const pagination = `
    <nav class="rdk-pagination" data-size="md">
      <ol class="rdk-pagination__pages"><li><button class="rdk-pagination__item" type="button">1</button></li></ol>
      <div class="rdk-pagination__tools">
        <p class="rdk-pagination__range">Showing 1–10 of 42</p>
      </div>
    </nav>`;
  await mount(page, column('narrow', 442, pagination) + column('wide', 900, pagination));

  const range = (label: string) => page.locator(`[data-probe="${label}"] .rdk-pagination__range`);
  // @container (max-width: 480px) { .rdk-pagination__range { display: none; } }
  expect(await computed(range('narrow'), 'display')).toBe('none');
  expect(await computed(range('wide'), 'display')).not.toBe('none');
});

test('schedule swaps chips for dots by column width, not window width', async ({ page }) => {
  const schedule = `
    <div class="rdk-schedule">
      <div class="rdk-schedule__header"><h2 class="rdk-schedule__title">December</h2></div>
      <div class="rdk-schedule__day">
        <div class="rdk-schedule__chips"><span class="rdk-schedule__chip">Event</span></div>
        <div class="rdk-schedule__dots"><span class="rdk-schedule__dot"></span></div>
      </div>
    </div>`;
  await mount(page, column('narrow', 600, schedule) + column('wide', 900, schedule));

  const chips = (label: string) => page.locator(`[data-probe="${label}"] .rdk-schedule__chips`);
  const dots = (label: string) => page.locator(`[data-probe="${label}"] .rdk-schedule__dots`);
  // @container (max-width: 720px) { .rdk-schedule__chips { display: none; } .rdk-schedule__dots { display: flex; } }
  expect(await computed(chips('narrow'), 'display')).toBe('none');
  expect(await computed(dots('narrow'), 'display')).toBe('flex');
  expect(await computed(chips('wide'), 'display')).not.toBe('none');
  expect(await computed(dots('wide'), 'display')).toBe('none');
});

test('split-view stacks its panes and hides the handle by column width', async ({ page }) => {
  const split = `
    <div class="rdk-split-view" style="block-size:200px">
      <div class="rdk-split-view__pane"><div class="pane">List</div></div>
      <div class="rdk-split-view__handle" role="separator" aria-label="Resize panels"></div>
      <div class="rdk-split-view__pane"><div class="pane">Detail</div></div>
    </div>`;
  await mount(page, column('narrow', 600, split) + column('wide', 900, split));

  const pane = (label: string) => page.locator(`[data-probe="${label}"] .rdk-split-view__pane`).first();
  const handle = (label: string) => page.locator(`[data-probe="${label}"] .rdk-split-view__handle`);
  const root = (label: string) => page.locator(`[data-probe="${label}"] .rdk-split-view`);
  // @container (max-width: 767px) { .rdk-split-view__pane { grid-column: 1 / -1; } .rdk-split-view__handle { display: none; } }
  expect(await computed(pane('narrow'), 'grid-column')).toBe('1 / -1');
  expect(await computed(handle('narrow'), 'display')).toBe('none');
  expect(await width(pane('narrow'))).toBe(await width(root('narrow')));
  expect(await computed(pane('wide'), 'grid-column')).toBe('auto');
  expect(await computed(handle('wide'), 'display')).not.toBe('none');
});

test('carousel drops to one slide per view by column width', async ({ page }) => {
  const carousel = `
    <div class="rdk-carousel" data-per-view="2">
      <div class="rdk-carousel__track">
        <div class="rdk-carousel__slide">1</div>
        <div class="rdk-carousel__slide">2</div>
      </div>
    </div>`;
  await mount(page, column('narrow', 500, carousel) + column('wide', 900, carousel));

  const track = (label: string) => page.locator(`[data-probe="${label}"] .rdk-carousel__track`);
  // @container (max-width: 640px) { .rdk-carousel__track { --rdk-carousel-per-view: 1; } }
  expect((await computed(track('narrow'), '--rdk-carousel-per-view')).trim()).toBe('1');
  expect((await computed(track('wide'), '--rdk-carousel-per-view')).trim()).toBe('2');
  const narrowSlide = await width(page.locator('[data-probe="narrow"] .rdk-carousel__slide').first());
  const wideSlide = await width(page.locator('[data-probe="wide"] .rdk-carousel__slide').first());
  expect(narrowSlide).toBe(await width(track('narrow')));
  expect(wideSlide).toBeLessThan(await width(track('wide')));
});

test('description-list collapses inline rows and column grids by column width', async ({ page }) => {
  const inlineList = `
    <dl class="rdk-description-list" data-layout="inline">
      <div class="rdk-description-list__item">
        <dt class="rdk-description-list__term">Owner</dt>
        <dd class="rdk-description-list__details">Ada Lovelace</dd>
      </div>
    </dl>`;
  const columnsList = `
    <dl class="rdk-description-list" data-layout="columns" data-columns="3">
      <div class="rdk-description-list__item"><dt class="rdk-description-list__term">Owner</dt><dd class="rdk-description-list__details">Ada</dd></div>
      <div class="rdk-description-list__item"><dt class="rdk-description-list__term">Team</dt><dd class="rdk-description-list__details">Platform</dd></div>
      <div class="rdk-description-list__item"><dt class="rdk-description-list__term">Tier</dt><dd class="rdk-description-list__details">Critical</dd></div>
    </dl>`;
  await mount(page, column('narrow', 500, inlineList + columnsList) + column('wide', 900, inlineList + columnsList));

  const inlineItem = (label: string) =>
    page.locator(`[data-probe="${label}"] [data-layout="inline"] .rdk-description-list__item`);
  const term = (label: string) => inlineItem(label).locator('.rdk-description-list__term');
  const details = (label: string) => inlineItem(label).locator('.rdk-description-list__details');
  // @container (max-width: 640px) { .rdk-description-list[data-layout='inline'] .rdk-description-list__item { grid-template-columns: minmax(0, 1fr); } }
  expect(await computed(inlineItem('narrow'), 'grid-template-columns')).not.toContain(' ');
  const narrowTerm = (await term('narrow').boundingBox())!;
  const narrowDetails = (await details('narrow').boundingBox())!;
  expect(narrowDetails.y).toBeGreaterThanOrEqual(narrowTerm.y + narrowTerm.height - 1);
  const wideTerm = (await term('wide').boundingBox())!;
  const wideDetails = (await details('wide').boundingBox())!;
  expect(wideDetails.x).toBeGreaterThan(wideTerm.x);

  const columnItem = (label: string) =>
    page.locator(`[data-probe="${label}"] [data-layout="columns"] .rdk-description-list__item`).first();
  const columnsRoot = (label: string) => page.locator(`[data-probe="${label}"] [data-layout="columns"]`);
  // @container (max-width: 640px) { .rdk-description-list[data-layout='columns'] .rdk-description-list__item { grid-column: 1 / -1; } }
  expect(await computed(columnItem('narrow'), 'grid-column')).toBe('1 / -1');
  expect(await width(columnItem('narrow'))).toBe(await width(columnsRoot('narrow')));
  expect(await computed(columnItem('wide'), 'grid-column')).toBe('auto');
  expect(await width(columnItem('wide'))).toBeLessThan(await width(columnsRoot('wide')));
});

test('action-button collapses the extended pill by column width', async ({ page }) => {
  const button = `
    <button class="rdk-button rdk-button--solid rdk-button--md rdk-button--tone-accent rdk-action-button"
      data-size="md" data-tone="accent" data-extended="true" type="button">
      <span class="rdk-button__content">
        <span class="rdk-button__icon"><svg width="16" height="16"></svg></span>
        <span class="rdk-button__label">New message</span>
      </span>
    </button>`;
  await mount(page, column('narrow', 500, button) + column('wide', 900, button));

  const buttonEl = (label: string) => page.locator(`[data-probe="${label}"] .rdk-action-button[data-extended="true"]`);
  const labelEl = (label: string) => buttonEl(label).locator('.rdk-button__label');
  // @container (max-width: 640px) { .rdk-action-button[data-extended='true'].rdk-button { inline-size: var(--rdk-action-size); padding-inline: 0; } .rdk-action-button[data-extended='true'] .rdk-button__label { display: none; } }
  expect(await computed(labelEl('narrow'), 'display')).toBe('none');
  expect(await computed(buttonEl('narrow'), 'padding-inline-start')).toBe('0px');
  expect(await width(buttonEl('narrow'))).toBeLessThan(60);
  expect(await computed(labelEl('wide'), 'display')).not.toBe('none');
  expect(await computed(buttonEl('wide'), 'padding-inline-start')).not.toBe('0px');
  expect(await width(buttonEl('wide'))).toBeGreaterThan(await width(buttonEl('narrow')));
});

test('transfer-list stacks its panels and turns the rail horizontal by column width', async ({ page }) => {
  const transfer = `
    <div class="rdk-transfer">
      <div class="rdk-transfer__panel" data-side="source"><div class="rdk-transfer__head">Available</div></div>
      <div class="rdk-transfer__rail">
        <button class="rdk-transfer__segment" type="button">→</button>
        <button class="rdk-transfer__segment" type="button">←</button>
      </div>
      <div class="rdk-transfer__panel" data-side="target"><div class="rdk-transfer__head">Assigned</div></div>
    </div>`;
  await mount(page, column('narrow', 450, transfer) + column('wide', 900, transfer));

  const panel = (label: string) => page.locator(`[data-probe="${label}"] .rdk-transfer__panel`).first();
  const rail = (label: string) => page.locator(`[data-probe="${label}"] .rdk-transfer__rail`);
  const root = (label: string) => page.locator(`[data-probe="${label}"] .rdk-transfer`);
  // @container (max-width: 559px) { .rdk-transfer__panel, .rdk-transfer__rail { grid-column: 1 / -1; } .rdk-transfer__rail { grid-auto-flow: column; } }
  expect(await computed(panel('narrow'), 'grid-column')).toBe('1 / -1');
  expect(await computed(rail('narrow'), 'grid-column')).toBe('1 / -1');
  expect(await computed(rail('narrow'), 'grid-auto-flow')).toBe('column');
  expect(await width(panel('narrow'))).toBe(await width(root('narrow')));
  expect(await computed(panel('wide'), 'grid-column')).toBe('auto');
  expect(await computed(rail('wide'), 'grid-auto-flow')).toBe('row');
  expect(await width(panel('wide'))).toBeLessThan(await width(root('wide')));
});
