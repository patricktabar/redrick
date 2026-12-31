import { expect, test } from '@playwright/test';

/**
 * The accessibility guide makes the 44px floor a property of the system. Checkbox and Radio take it on
 * their root label under `(pointer: coarse)`, while the glyph stays at its declared size.
 */
test.use({ hasTouch: true });

const box = async (page: import('@playwright/test').Page, selector: string) =>
  page.evaluate((target) => {
    const element = document.querySelector<HTMLElement>(target);
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return { width: Math.round(rect.width), height: Math.round(rect.height) };
  }, selector);

test('Checkbox and Radio roots take the 44px touch floor, glyphs stay small', async ({ page }) => {
  await page.goto('/iframe.html?id=forms-checkbox--playground&viewMode=story');
  await page.waitForSelector('label.rdk-checkbox');
  expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
  const checkbox = await box(page, 'label.rdk-checkbox');
  expect(checkbox!.width).toBeGreaterThanOrEqual(44);
  expect(checkbox!.height).toBeGreaterThanOrEqual(44);
  const checkboxBox = await box(page, 'label.rdk-checkbox .rdk-checkbox__box');
  expect(checkboxBox!.width).toBeLessThanOrEqual(20);

  await page.goto('/iframe.html?id=forms-radio--playground&viewMode=story');
  await page.waitForSelector('label.rdk-radio');
  const radio = await box(page, 'label.rdk-radio');
  expect(radio!.width).toBeGreaterThanOrEqual(44);
  expect(radio!.height).toBeGreaterThanOrEqual(44);
  const radioCircle = await box(page, 'label.rdk-radio .rdk-radio__circle');
  expect(radioCircle!.width).toBeLessThanOrEqual(20);
});
