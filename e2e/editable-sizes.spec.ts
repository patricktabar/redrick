import { expect, test } from '@playwright/test';

/**
 * `size` on Editable used to be accepted by the types and read by nothing: the root emitted `data-size` and the
 * stylesheet had no rule for it. This measures the controls, which is what the prop scales — the text
 * deliberately does not change, because it inherits the caller's type.
 *
 * The controls only exist while editing, so each one is opened before it is measured; a hidden element reports
 * a box of zero, which is exactly how a first version of this test "passed" against nothing.
 */
test('the three sizes produce three control heights', async ({ page }) => {
  await page.goto('/iframe.html?id=forms-editable--sizes&viewMode=story');
  await page.waitForSelector('.rdk-editable');

  const measured: Array<{ size: string | null; height: number; fontSize: string }> = [];

  for (const size of ['sm', 'md', 'lg']) {
    const root = page.locator(`.rdk-editable[data-size="${size}"]`);

    await root.locator('.rdk-editable__preview').click();
    const control = root.locator('.rdk-editable__control--submit');
    await expect(control).toBeVisible();

    measured.push(
      await control.evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          size: el.closest('.rdk-editable')?.getAttribute('data-size') ?? null,
          height: Math.round(el.getBoundingClientRect().height),
          fontSize: style.fontSize,
        };
      }),
    );

    await page.keyboard.press('Escape');
  }

  expect(measured.map((m) => m.size)).toEqual(['sm', 'md', 'lg']);
  expect(measured[0].height).toBeGreaterThan(0);
  expect(measured[1].height).toBeGreaterThan(measured[0].height);
  expect(measured[2].height).toBeGreaterThan(measured[1].height);

  // The type of the text does not follow the size: the preview keeps what the caller gave it.
  const previewSizes = await page.evaluate(() =>
    [...document.querySelectorAll('.rdk-editable__preview')].map(
      (el) => getComputedStyle(el as HTMLElement).fontSize,
    ),
  );
  expect(new Set(previewSizes).size).toBe(1);
});
