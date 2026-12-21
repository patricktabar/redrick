import { expect, test } from '@playwright/test';

/**
 * #344. At 390px the header put two buttons beside a three-line title: the buttons took the title's line and the title ran
 * under them. The page is now the container the header measures itself against, so the row becomes a column under 34rem
 * whether the window is narrow or the shell is.
 *
 * The assertion is geometric on purpose: a stylesheet can contain the container query and still lose the cascade, so this
 * measures where the actions end up relative to the title.
 */
test('the header stacks its actions under the title at 390px, and keeps them beside it at 900px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/iframe.html?id=layout-page--playground&viewMode=story');
  await page.waitForSelector('.rdk-page__header');

  const row = page.locator('.rdk-page__title-row');
  const title = page.locator('.rdk-page__title');
  const actions = page.locator('.rdk-page__actions');

  expect(await row.evaluate((element) => getComputedStyle(element).flexDirection)).toBe('column');

  const narrow = { title: (await title.boundingBox())!, actions: (await actions.boundingBox())! };
  expect(narrow.actions.y).toBeGreaterThanOrEqual(narrow.title.y + narrow.title.height - 1);

  await page.setViewportSize({ width: 900, height: 900 });
  await page.waitForTimeout(150);

  expect(await row.evaluate((element) => getComputedStyle(element).flexDirection)).toBe('row');
  const wide = { title: (await title.boundingBox())!, actions: (await actions.boundingBox())! };
  // Beside, not under: their vertical bands overlap.
  expect(wide.actions.y).toBeLessThan(wide.title.y + wide.title.height);
});
