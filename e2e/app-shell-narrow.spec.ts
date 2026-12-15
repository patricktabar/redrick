import { expect, test } from '@playwright/test';

/**
 * The container query used to ask the shell to restyle itself, which a container query cannot do: the rule never
 * matched and the frame looked right only because the empty `auto` column collapsed to zero. This measures the
 * consequence instead of reading the stylesheet — the header and the content have to span the frame explicitly.
 */
test('the narrow shell spans its frame and swaps the rail for a trigger', async ({ page }) => {
  await page.goto('/iframe.html?id=layout-appshell--narrow&viewMode=story');
  await page.waitForSelector('.rdk-app-shell');

  const shell = page.locator('.rdk-app-shell');
  const header = page.locator('.rdk-app-shell__header');
  const content = page.locator('.rdk-app-shell__content');

  const shellBox = await shell.boundingBox();
  const headerBox = await header.boundingBox();
  const contentBox = await content.boundingBox();

  expect(shellBox).not.toBeNull();
  expect(Math.round(headerBox!.width)).toBe(Math.round(shellBox!.width));
  expect(Math.round(contentBox!.width)).toBe(Math.round(shellBox!.width));
  expect(await header.evaluate((element) => getComputedStyle(element).gridColumn)).toBe('1 / -1');

  await expect(page.locator('.rdk-sidebar')).toHaveCount(0);
  await expect(page.locator('.rdk-sidebar__trigger')).toBeVisible();
});
