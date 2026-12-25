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

    // Square: the area was 2:1 and grew or shrank with whatever width the container gave it.
    const area = await popover.locator('.rdk-color__area').boundingBox();
    expect(Math.abs((area?.width ?? 0) / (area?.height ?? 1) - 1)).toBeLessThan(0.02);
  });

  test('selection is a shape the focus ring does not have, and it follows the colour', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--playground&viewMode=story');
    await page.locator('.rdk-color__trigger').click();

    const popover = page.locator('.rdk-color__popover');
    const solid = popover.locator('.rdk-color__swatch-item[aria-label="color.accent.9"]');
    await solid.click();

    await expect(solid).toHaveAttribute('data-selected', 'true');
    // The check glyph is the non-chromatic signal: in a grayscale family, selection and focus are the
    // same hex, so a ring alone would not tell them apart.
    // The mark is drawn (two borders at 42deg), not typed: at 22px the ✓ glyph read as a slash.
    const mark = await solid.locator('.rdk-color__swatch').evaluate((node) => {
      const style = getComputedStyle(node, '::after');
      return { width: Number.parseFloat(style.width), stroke: style.borderInlineEndWidth };
    });
    expect(mark.width).toBeGreaterThan(2);
    expect(Number.parseFloat(mark.stroke)).toBeGreaterThan(0);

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

  test('the field writes the format it is told to, and reads every format it can', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--with-alpha&viewMode=story');
    await page.locator('.rdk-color__trigger').click();

    const popover = page.locator('.rdk-color__popover');
    const field = popover.locator('.rdk-color__input');
    // format='rgb' + alpha: the channel is written, not implied.
    await expect(field).toHaveValue('rgb(186 69 70 / 0.55)');
    await expect(popover.locator('.rdk-color__slider--alpha')).toHaveCount(1);
    // 0.55 over the canvas is not the ink's own ratio: the readout says it composited.
    await expect(popover.locator('.rdk-color__contrast')).toHaveAttribute('data-composited', 'true');

    // Typing oklch() is parsed even though the field writes rgb(): one parser, four formats.
    await field.fill('oklch(0.7 0.1 250)');
    await expect(field).toHaveAttribute('data-format', 'rgb');
    const value = await popover.locator('.rdk-color__value').textContent();
    expect(value).toMatch(/^oklch\(0\.70\d 0\.09\d 2[45]\d\.\d\)$/);

    // A colour that matches no swatch is not a token, and the panel says so.
    await expect(popover.locator('.rdk-color__match')).toHaveAttribute('data-match', 'free');

    // Garbage is refused, and the colour does not move on it.
    await field.fill('not a colour');
    await expect(field).toHaveAttribute('data-invalid', 'true');
    expect(await popover.locator('.rdk-color__value').textContent()).toMatch(/^oklch\(0\.7/);
  });

  test('the swatches answer what the value is', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--two-ramps&viewMode=story');
    await page.locator('.rdk-color__trigger').click();

    const popover = page.locator('.rdk-color__popover');
    await expect(popover.locator('.rdk-color__ramp')).toHaveCount(2);
    await expect(popover.locator('.rdk-color__match')).toHaveText('color.accent.9');

    await page.goto('/iframe.html?id=pickers-colorpicker--free-value&viewMode=story');
    await page.locator('.rdk-color__trigger').click();
    await expect(page.locator('.rdk-color__popover .rdk-color__match')).toHaveText(
      'not a token — free value',
    );
  });

  test('the format switch rewrites the field, and the handle sits on its bar', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--playground&viewMode=story');
    await page.locator('.rdk-color__trigger').click();

    const popover = page.locator('.rdk-color__popover');
    await expect(popover.locator('.rdk-color__input')).toHaveValue(/^#[0-9a-f]{6}$/);

    const select = popover.locator('.rdk-color__format-select-input');
    await select.selectOption('rgb');
    await expect(popover.locator('.rdk-color__input')).toHaveValue(/^rgb\(/);
    await select.selectOption('oklch');
    await expect(popover.locator('.rdk-color__input')).toHaveValue(/^oklch\(/);

    // React Aria anchors a thumb at the track's top edge; a handle that floats 8px above the bar is a
    // defect you only see, so it is measured here.
    const offset = await popover.locator('.rdk-color__slider').first().evaluate((slider) => {
      const track = slider.querySelector('.rdk-color__track')!.getBoundingClientRect();
      const thumb = slider.querySelector('.rdk-color__thumb')!.getBoundingClientRect();
      return Math.abs(thumb.top + thumb.height / 2 - (track.top + track.height / 2));
    });
    expect(offset).toBeLessThan(1);

    // Square, with a corner one step tighter than the panel's: not 2:1 inside a 12px radius.
    const area = await popover.locator('.rdk-color__area').evaluate((node) => {
      const box = node.getBoundingClientRect();
      return { ratio: box.width / box.height, radius: Number.parseFloat(getComputedStyle(node).borderRadius) };
    });
    expect(area.ratio).toBeCloseTo(1, 1);
    expect(area.radius).toBeLessThan(8);
  });

  test('the swatch cap counts what it hides', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--swatch-cap&viewMode=story');
    await page.locator('.rdk-color__trigger').click();

    const popover = page.locator('.rdk-color__popover');
    await expect(popover.locator('.rdk-color__swatch-item')).toHaveCount(6);
    await expect(popover.locator('.rdk-color__match')).toContainText('+12');
  });

  test('the switch is the same control in a row', async ({ page }) => {
    await page.goto('/iframe.html?id=pickers-colorpicker--formats-switch&viewMode=story');
    await page.locator('.rdk-color__trigger').click();

    const popover = page.locator('.rdk-color__popover');
    await expect(popover.locator('.rdk-color__format')).toHaveCount(4);
    await expect(popover.locator('.rdk-color__format-select')).toHaveCount(0);

    await popover.locator('.rdk-color__format', { hasText: 'HSL' }).click();
    await expect(popover.locator('.rdk-color__input')).toHaveValue(/^hsl\(/);
    await expect(popover.locator('.rdk-color__format[data-active]')).toHaveText('HSL');

    // Full width: the four cells span the field, they are not a chip that floats left.
    const widths = await popover.locator('.rdk-color__formats').evaluate((node) => {
      const row = node.getBoundingClientRect();
      const cells = [...node.querySelectorAll('.rdk-color__format')].map((cell) => cell.getBoundingClientRect());
      return { row: row.width, covered: cells.reduce((sum, cell) => sum + cell.width, 0) / row.width };
    });
    expect(widths.covered).toBeGreaterThan(0.85);
  });
});
