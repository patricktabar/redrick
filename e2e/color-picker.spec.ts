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
    await page.goto('/iframe.html?id=components-colorpicker--playground&viewMode=story');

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
    await page.goto('/iframe.html?id=components-colorpicker--real-content&viewMode=story');

    const trigger = page.locator('.rdk-color__trigger');
    await trigger.click();

    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.rdk-color__popover')).toBeVisible();
  });
});
