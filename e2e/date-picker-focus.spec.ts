import { expect, test } from '@playwright/test';

/**
 * Issue #364: a composed DatePicker painted two focus rings — the group's rounded one and the input's
 * square one, both 1px and both from the `:focus-within` pair in date-field.css. The group owns the
 * ring; the input inside it must paint none, while a standalone date field (its own control, no group)
 * keeps its own.
 *
 * The measurement is a computed style, not a screenshot: `box-shadow`/`outline` is what paints a ring,
 * so the assertion names the element that carries it.
 */
test('a composed DatePicker paints one ring, and it is the group', async ({ page }) => {
  await page.goto('/iframe.html?id=foundations-form-controls--all-sizes&viewMode=story');

  const groups = page.locator('.rdk-datepicker__group');
  await expect(groups.first()).toBeVisible();
  const pickerCount = await page.locator('.rdk-datepicker').count();
  expect(pickerCount).toBeGreaterThan(0);

  const measured = await page.evaluate(() => {
    const paintsRing = (el: Element) => {
      const s = getComputedStyle(el);
      return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
    };

    return [...document.querySelectorAll('.rdk-datepicker')].map((root) => {
      const group = root.querySelector('.rdk-datepicker__group') as HTMLElement;
      const input = group.querySelector('.rdk-datepicker__input') as HTMLElement;
      const restingBorder = getComputedStyle(group).borderTopColor;
      // The input div is role="presentation"; React Aria keeps focus on the segments, so focusing the
      // first segment is what focusing the field does.
      (input.querySelector('[role="spinbutton"]') as HTMLElement).focus();

      return {
        size: root.getAttribute('data-size'),
        focusedSegment: document.activeElement?.getAttribute('role') === 'spinbutton',
        restingBorder,
        focusedBorder: getComputedStyle(group).borderTopColor,
        ringed: [group, ...group.querySelectorAll('*')].filter(paintsRing).map((el) => el.className),
      };
    });
  });

  expect(measured).toHaveLength(pickerCount);
  for (const picker of measured) {
    expect(picker.focusedSegment, `picker ${picker.size} did not take focus`).toBe(true);
    // Exactly one element paints a ring, and it is the composed field container.
    expect(picker.ringed, `picker ${picker.size} rings`).toEqual(['rdk-date__group rdk-datepicker__group']);
    // And that ring is the focus token, not the resting border.
    expect(picker.focusedBorder).not.toBe(picker.restingBorder);
  }
});

test('a standalone DateField keeps its own focus ring', async ({ page }) => {
  await page.goto('/iframe.html?id=pickers-datefield--playground&viewMode=story');

  const input = page.locator('.rdk-date__input');
  await expect(input).toBeVisible();

  const measured = await input.evaluate((el) => {
    (el.querySelector('[role="spinbutton"]') as HTMLElement).focus();
    const s = getComputedStyle(el);
    return { boxShadow: s.boxShadow, border: s.borderTopColor };
  });

  expect(measured.boxShadow).not.toBe('none');
});
