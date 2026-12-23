import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/**
 * The overflow story has six tabs in 258px. Selecting a tab past the edge used to leave it — and its underline — outside
 * the list: the list never scrolled, and the indicator is a sibling of the scroller, so it painted the marker over the page
 * at an offset the scroll had already invalidated.
 *
 * These are geometric on purpose. A stylesheet can hold `overflow-x: clip` and still lose the cascade, and the arithmetic
 * bug (adding `scrollLeft` to a box measured in the bar's coordinates) is invisible in a DOM assertion.
 */
const geometry = (page: Page) =>
  page.evaluate(() => {
    const list = document.querySelector<HTMLElement>('.rdk-tabs__list')!;
    const indicator = document.querySelector<HTMLElement>('.rdk-tabs__indicator')!;
    const active = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')!;
    const l = list.getBoundingClientRect();
    const i = indicator.getBoundingClientRect();
    const a = active.getBoundingClientRect();
    return {
      label: active.textContent?.trim(),
      scrollLeft: Math.round(list.scrollLeft),
      list: { left: l.left, right: l.right },
      indicator: { left: i.left, right: i.right },
      active: { left: a.left, right: a.right },
      opacity: Number(getComputedStyle(indicator).opacity),
    };
  });

test('selecting a tab outside the visible area scrolls it in and keeps the underline on it', async ({ page }) => {
  await page.goto('/iframe.html?id=navigation-tabs--overflow&viewMode=story');
  await page.waitForSelector('.rdk-tabs__list [role="tab"]');

  const first = page.locator('.rdk-tabs__list [role="tab"]').first();
  await first.focus();
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(250);

  const after = await geometry(page);
  expect(after.label).toBe('Members');
  expect(after.scrollLeft).toBeGreaterThan(0);
  // The selected tab is inside the list, and the underline sits exactly on it.
  expect(after.active.left).toBeGreaterThanOrEqual(after.list.left - 1);
  expect(Math.round(after.active.right)).toBeLessThanOrEqual(Math.round(after.list.right) + 1);
  expect(Math.abs(after.indicator.left - after.active.left)).toBeLessThanOrEqual(1);
  expect(Math.abs(after.indicator.right - after.active.right)).toBeLessThanOrEqual(1);
  expect(after.opacity).toBe(1);
});

test('a manual scroll keeps the underline on the selected tab, and hides it when the tab leaves', async ({ page }) => {
  await page.goto('/iframe.html?id=navigation-tabs--overflow&viewMode=story');
  await page.waitForSelector('.rdk-tabs__list [role="tab"]');

  await page.locator('.rdk-tabs__list [role="tab"]').first().focus();
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(250);

  // Scrolled to the start, the selected tab is off to the right: the marker must follow the tab, then leave with it.
  await page.evaluate(() => {
    document.querySelector<HTMLElement>('.rdk-tabs__list')!.scrollLeft = 0;
  });
  await page.waitForTimeout(250);
  const scrolledAway = await geometry(page);
  expect(scrolledAway.indicator.left).toBeGreaterThan(scrolledAway.list.right);
  expect(scrolledAway.opacity).toBe(0);

  // Bring it back into view: the underline is on it again, at the same pixels.
  await page.evaluate(() => {
    const list = document.querySelector<HTMLElement>('.rdk-tabs__list')!;
    list.scrollLeft = list.scrollWidth;
  });
  await page.waitForTimeout(250);
  const back = await geometry(page);
  expect(back.opacity).toBe(1);
  expect(Math.abs(back.indicator.left - back.active.left)).toBeLessThanOrEqual(1);
  expect(back.indicator.left).toBeGreaterThanOrEqual(back.list.left - 1);
  /*
   * Rounded before comparing, because the endpoint is fractional and the scroll is not: `scrollLeft = scrollWidth` clamps to
   * a whole pixel, so the last tab can sit a fraction past the list's edge — 0.012px on one run, which read as an overflow
   * of 1.012 against an allowance of 1 and failed a PR that never touched tabs. Whole pixels are the resolution the claim is
   * about; the defect this guards against puts the underline a scroll-length away, not a hundredth of a pixel.
   */
  expect(Math.round(back.indicator.right)).toBeLessThanOrEqual(Math.round(back.list.right) + 1);
});
