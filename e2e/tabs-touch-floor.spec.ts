import { expect, test } from '@playwright/test';

/**
 * ask-franco#1377 — the overflow trigger («Altre» / More) had no touch floor of its own: on a coarse pointer the
 * tabs were lifted to 44px by the consumer's app while the More button stayed at its ~28px content box beside
 * them. The floor now lives in tabs.css under `(pointer: coarse)`.
 */
test.use({ hasTouch: true });

test('the overflow trigger and the tabs take the 44px touch floor on a coarse pointer', async ({ page }) => {
  await page.goto('/iframe.html?id=navigation-tabs--overflow&viewMode=story');
  await page.waitForSelector('.rdk-tabs__more');
  await page.waitForSelector('.rdk-tabs__list [role="tab"]');

  // The claim only means something if the emulation actually lands on a coarse pointer.
  const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  expect(coarse, 'hasTouch must give a coarse pointer').toBe(true);

  const sizes = await page.evaluate(() => {
    const box = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      return { width: Math.round(rect.width), height: Math.round(rect.height) };
    };
    return {
      more: box(document.querySelector<HTMLElement>('.rdk-tabs__more')!),
      tab: box(document.querySelector<HTMLElement>('.rdk-tabs__list [role="tab"]')!),
    };
  });

  expect(sizes.more.height).toBeGreaterThanOrEqual(44);
  expect(sizes.more.width).toBeGreaterThanOrEqual(44);
  expect(sizes.tab.height).toBeGreaterThanOrEqual(44);
});
