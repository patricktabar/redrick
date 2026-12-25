import { expect, test } from '@playwright/test';

/**
 * `ColorPicker.Trigger` used to be a plain button: React Aria's `ColorPicker` is a state provider
 * with no `DialogTrigger` in it, so nothing bound the button to the popover and a click opened
 * nothing (`aria-expanded` absent, zero popovers). The family now pairs the two in `Root`.
 *
 * These run against the built docs because the defect is a composition one: jsdom sees the
 * attributes, the browser is where the reporter measured `dialogs: 0  popovers: 0`.
 */
test.describe('ColorPicker', () => {
  test('opens its popover from the trigger', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--playground&viewMode=story');

    const trigger = page.locator('.rdk-color__trigger');
    const popover = page.locator('.rdk-color__popover');
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(popover).toHaveCount(0);

    await trigger.click();

    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(popover).toHaveCount(1);
    await expect(popover).toHaveAttribute('role', 'dialog');
    // The dialog is named by the trigger, and the trigger is the element the popover is anchored to.
    const triggerId = await trigger.getAttribute('id');
    expect(triggerId).toBeTruthy();
    await expect(popover).toHaveAttribute('aria-labelledby', triggerId as string);

    // Picking a preset is not a press on the trigger: the popover stays open and keeps its value.
    await popover.locator('.rdk-color__swatch-item').nth(1).click();
    await expect(popover).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(popover).toHaveCount(0);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  test('opens from the RealContent example too', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--real-content&viewMode=story');

    const trigger = page.locator('.rdk-color__trigger');
    await trigger.click();

    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.rdk-color__popover')).toBeVisible();
  });

  test('the panel has a stated width, three groups, and an area with an aspect', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--playground&viewMode=story');
    await page.locator('.rdk-color__trigger').click();

    const popover = page.locator('.rdk-color__popover');
    const box = await popover.boundingBox();
    // 248px is the panel's own width: the area used to be 100% and 160px tall inside whatever the
    // container gave it, so the same component was a letterbox in one place and a slab in another.
    expect(box?.width ?? 0).toBeGreaterThan(240);
    expect(box?.width ?? 0).toBeLessThan(252);

    await expect(popover.locator('.rdk-color__group')).toHaveCount(2);
    await expect(popover.locator('.rdk-color__swatches')).toHaveCount(1);

    const area = await popover.locator('.rdk-color__area').boundingBox();
    expect(Math.abs((area?.width ?? 0) / (area?.height ?? 1) - 2)).toBeLessThan(0.02);
  });

  test('selection is a shape the focus ring does not have, and it follows the colour', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--playground&viewMode=story');
    await page.locator('.rdk-color__trigger').click();

    const popover = page.locator('.rdk-color__popover');
    const solid = popover.locator('.rdk-color__swatch-item', { hasText: '9 · solid' });
    await solid.click();

    await expect(solid).toHaveAttribute('data-selected', 'true');
    // The check glyph is the non-chromatic signal: in a grayscale family, selection and focus are the
    // same hex, so a ring alone would not tell them apart.
    const check = await solid.locator('.rdk-color__swatch').evaluate((node) =>
      getComputedStyle(node, '::after').content,
    );
    expect(check).toContain('✓');

    const thumb = await popover.locator('.rdk-color__thumb').first().evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        shadow: style.boxShadow,
        selection: style.getPropertyValue('--rdk-color-selection').trim(),
        focusRing: style.getPropertyValue('--rdk-color-focus-ring').trim(),
      };
    });
    // The inset hairline is the shape signal; the token is the colour signal, and the two are not the
    // same custom property — that is the whole point of raising selection out of the focus ring.
    expect(thumb.shadow).toContain('inset');
    expect(thumb.selection).toBeTruthy();
    expect(thumb.selection).not.toBe(thumb.focusRing);
  });

  test('both readouts are computed: OKLCH and the ratio against the canvas', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--playground&viewMode=story');
    await page.locator('.rdk-color__trigger').click();

    const popover = page.locator('.rdk-color__popover');
    await expect(popover.locator('.rdk-color__value')).toHaveText(/^oklch\(0\.\d+ 0\.\d+ \d+\.\d\)$/);

    const ratio = await popover.locator('.rdk-color__contrast > b').textContent();
    expect(ratio).toMatch(/^\d+\.\d{2}:1$/);
    // #C33A3F on #FBF8F2 is 4.55:1: AA for body text, and the readout has to say so.
    expect(Number.parseFloat(ratio ?? '0')).toBeGreaterThan(4.5);
    await expect(popover.locator('.rdk-color__contrast')).toContainText('AA');
  });
});
