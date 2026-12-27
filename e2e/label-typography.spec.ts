import { expect, test } from '@playwright/test';

/**
 * #409 — one label role means one line box.
 *
 * The consumer's report was a `TextField` label beside a `Select` label in a two-column form, landing on
 * different baselines. jsdom has no layout, so the shared contract is checked here against the real engine:
 * equal top, and equal line-height, tracking and weight from the `label-md` role.
 */
test('a TextField label and a Select label share a line box in a mixed row', async ({ page }) => {
  await page.goto('/iframe.html?id=foundations-form-controls--mixed-row&viewMode=story');
  await page.waitForSelector('.rdk-field__label');
  await page.waitForSelector('.rdk-select__label');

  const measured = await page.evaluate(() => {
    const field = document.querySelector<HTMLElement>('.rdk-field__label');
    const select = document.querySelector<HTMLElement>('.rdk-select__label');
    if (!field || !select) throw new Error('mixed row labels not found');
    const read = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      return {
        top: element.getBoundingClientRect().top,
        className: element.className,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        fontWeight: style.fontWeight,
        fontSize: style.fontSize,
      };
    };
    return { field: read(field), select: read(select) };
  });

  expect(Math.abs(measured.field.top - measured.select.top)).toBeLessThan(0.5);
  expect(measured.field.lineHeight).toBe(measured.select.lineHeight);
  expect(measured.field.letterSpacing).toBe(measured.select.letterSpacing);
  expect(measured.field.fontWeight).toBe(measured.select.fontWeight);
  expect(measured.field.fontSize).toBe(measured.select.fontSize);
  expect(measured.field.className).toContain('rdk-label--md');
  expect(measured.select.className).toContain('rdk-label--md');
});
