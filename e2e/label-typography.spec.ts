import { expect, test } from '@playwright/test';

/**
 * #409 / ask-franco#1398 — one label role means one line box.
 *
 * The consumer's report was a `TextField` label beside a `Select` label in a two-column form, landing on
 * different baselines. jsdom has no layout, so the shared contract is checked here against the real engine:
 * the text's own line box (a Range over the label's text, not the element box, which a grid or flex parent can
 * stretch), the line-height it was computed with, and the role's tracking and weight.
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
      // The line box, not the element: the range covers the text, so a stretched grid item cannot hide a
      // shorter line box inside it.
      const range = document.createRange();
      range.selectNodeContents(element);
      const rect = range.getBoundingClientRect();
      return {
        top: element.getBoundingClientRect().top,
        className: element.className,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        fontWeight: style.fontWeight,
        fontSize: style.fontSize,
        lineBoxTop: rect.top,
        lineBoxHeight: rect.height,
        lineBoxBottom: rect.bottom,
      };
    };
    return { field: read(field), select: read(select) };
  });

  // Same line box: same top, same height, same bottom — within half a pixel.
  expect(Math.abs(measured.field.top - measured.select.top)).toBeLessThan(0.5);
  expect(Math.abs(measured.field.lineBoxTop - measured.select.lineBoxTop)).toBeLessThan(0.5);
  expect(Math.abs(measured.field.lineBoxHeight - measured.select.lineBoxHeight)).toBeLessThan(0.5);
  expect(Math.abs(measured.field.lineBoxBottom - measured.select.lineBoxBottom)).toBeLessThan(0.5);

  // And the same role computed the line-height from the same token.
  expect(parseFloat(measured.field.lineHeight)).toBeGreaterThan(0);
  expect(measured.field.lineHeight).toBe(measured.select.lineHeight);
  expect(measured.field.letterSpacing).toBe(measured.select.letterSpacing);
  expect(measured.field.fontWeight).toBe(measured.select.fontWeight);
  expect(measured.field.fontSize).toBe(measured.select.fontSize);
  expect(measured.field.className).toContain('rdk-label--md');
  expect(measured.select.className).toContain('rdk-label--md');
});
