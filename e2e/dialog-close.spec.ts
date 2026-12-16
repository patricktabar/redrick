import { expect, test } from '@playwright/test';

/**
 * The footer `Dialog.Close` shipped as a bare browser button for a release: it carried `__close-action` — a name
 * chosen precisely so it would not inherit the corner X's positioning — and no rule at all. Nothing in the suite
 * noticed, because nothing measured it. This measures.
 */

const story = '/iframe.html?id=overlays-dialog--sizes&viewMode=story';

test('a footer close is a control, not browser chrome', async ({ page }) => {
  await page.goto(story);
  // The sizes story renders one trigger per size; any of them opens a panel with a footer Close.
  await page.getByRole('button').filter({ hasText: /./ }).first().click();

  const close = page.getByRole('button', { name: 'Cancel' }).first();
  await expect(close).toBeVisible();
  await close.scrollIntoViewIfNeeded();

  const box = await close.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      height: el.getBoundingClientRect().height,
      paddingInline: parseFloat(s.paddingInlineStart) + parseFloat(s.paddingInlineEnd),
      borderWidth: parseFloat(s.borderTopWidth),
      background: s.backgroundColor,
      radius: parseFloat(s.borderRadius),
    };
  });

  // A native button at this size is ~21px tall with a 2px border; the control is at least 32.
  expect(box.height).toBeGreaterThanOrEqual(28);
  expect(box.paddingInline).toBeGreaterThan(0);
  expect(box.borderWidth).toBe(0);
  expect(box.radius).toBeGreaterThan(0);
});
