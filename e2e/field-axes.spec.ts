import { expect, test } from '@playwright/test';

/**
 * The field axes are CSS state, not a screenshot: the browser has to report the sheen in
 * `background-image`, the pill in `border-radius`, the glass in `backdrop-filter`, and the solid
 * fallback is pinned in the stylesheet contract test. These assertions read computed values from a real
 * engine so a rule that stops matching cannot hide behind a passing unit test.
 */

const computed = (selector: string, properties: string[]) => (element: Element) => {
  const style = getComputedStyle(element);
  return Object.fromEntries(properties.map((property) => [property, style.getPropertyValue(property)]));
};

test('SearchField pill + glass computes a glass capsule with sheen and a visible focus ring', async ({ page }) => {
  await page.goto('/iframe.html?id=forms-searchfield--pill-glass&viewMode=story');
  const root = page.locator('.rdk-search').first();
  await expect(root).toBeVisible();
  await expect(root).toHaveAttribute('data-shape', 'pill');
  await expect(root).toHaveAttribute('data-surface', 'glass');

  const group = page.locator('.rdk-search__group').first();
  const styles = await group.evaluate(
    computed('.rdk-search__group', [
      'border-radius',
      'background-image',
      'backdrop-filter',
      'box-shadow',
      'background-color',
    ]),
  );
  expect(styles['border-radius']).not.toBe('0px');
  expect(parseFloat(styles['border-radius'])).toBeGreaterThanOrEqual(999);
  expect(styles['background-image']).toContain('linear-gradient');
  expect(styles['backdrop-filter']).toContain('blur');
  expect(styles['background-color']).not.toBe('rgba(0, 0, 0, 0)');

  const input = page.locator('.rdk-search__input').first();
  const ink = await input.evaluate(computed('.rdk-search__input', ['color']));
  expect(ink.color).not.toContain('rgba(0, 0, 0, 0)');

  await input.focus();
  const focused = await group.evaluate(computed('.rdk-search__group', ['box-shadow', 'border-color']));
  expect(focused['box-shadow']).toContain('1px');
  expect(focused['box-shadow']).not.toBe(styles['box-shadow']);

  const clear = page.locator('.rdk-search__clear');
  if (await clear.count()) {
    const clearRadius = await clear.first().evaluate((element) => getComputedStyle(element).borderRadius);
    expect(parseFloat(clearRadius)).toBeGreaterThanOrEqual(999);
  }
});

test('TextField pill + glass rounds group, clear and addon but keeps one sheen', async ({ page }) => {
  await page.goto('/iframe.html?id=forms-textfield--shape-and-surface&viewMode=story');
  const field = page.locator('.rdk-field[data-shape="pill"]').first();
  await expect(field).toBeVisible();
  await expect(field).toHaveAttribute('data-surface', 'glass');

  const group = field.locator('.rdk-field__group').first();
  const groupStyles = await group.evaluate(
    computed('.rdk-field__group', ['border-radius', 'background-image', 'backdrop-filter']),
  );
  expect(parseFloat(groupStyles['border-radius'])).toBeGreaterThanOrEqual(999);
  expect(groupStyles['background-image']).toContain('linear-gradient');
  expect(groupStyles['backdrop-filter']).toContain('blur');

  const inputStyles = await field
    .locator('.rdk-field__control')
    .first()
    .evaluate(computed('.rdk-field__control', ['background-image']));
  expect(inputStyles['background-image']).toBe('none');

  const clear = field.locator('.rdk-field__clear');
  await expect(clear).toBeVisible();
  const clearRadius = await clear.evaluate((element) => getComputedStyle(element).borderRadius);
  expect(parseFloat(clearRadius)).toBeGreaterThanOrEqual(999);

  const addonRadius = await field
    .locator('.rdk-field__addon')
    .first()
    .evaluate((element) => getComputedStyle(element).borderRadius);
  expect(parseFloat(addonRadius)).toBeGreaterThanOrEqual(999);
});

test('Select and ComboBox triggers take pill and glass', async ({ page }) => {
  await page.goto('/iframe.html?id=forms-select--shape-and-surface&viewMode=story');
  const selectTrigger = page.locator('.rdk-select[data-shape="pill"] .rdk-select__trigger').first();
  await expect(selectTrigger).toBeVisible();
  const selectStyles = await selectTrigger.evaluate(
    computed('.rdk-select__trigger', ['border-radius', 'background-image', 'backdrop-filter']),
  );
  expect(parseFloat(selectStyles['border-radius'])).toBeGreaterThanOrEqual(999);
  expect(selectStyles['background-image']).toContain('linear-gradient');
  expect(selectStyles['backdrop-filter']).toContain('blur');

  await page.goto('/iframe.html?id=forms-combobox--shape-and-surface&viewMode=story');
  const comboGroup = page.locator('.rdk-combobox[data-shape="pill"] .rdk-combobox__group').first();
  await expect(comboGroup).toBeVisible();
  const comboStyles = await comboGroup.evaluate(
    computed('.rdk-combobox__group', ['border-radius', 'background-image', 'backdrop-filter']),
  );
  expect(parseFloat(comboStyles['border-radius'])).toBeGreaterThanOrEqual(999);
  expect(comboStyles['background-image']).toContain('linear-gradient');
  expect(comboStyles['backdrop-filter']).toContain('blur');
});

test('every filled field story paints the shared sheen', async ({ page }) => {
  const stories: [string, string][] = [
    ['forms-textfield--playground', '.rdk-field__control'],
    ['forms-textarea--playground', '.rdk-field__control'],
    ['forms-searchfield--playground', '.rdk-search__group'],
    ['forms-numberfield--playground', '.rdk-number__group'],
    ['forms-select--playground', '.rdk-select__trigger'],
    ['forms-combobox--playground', '.rdk-combobox__group'],
    ['forms-tagsinput--playground', '.rdk-tags-input__frame'],
    ['forms-tokenfield--playground', '.rdk-token-field__input'],
    ['forms-pininput--playground', '.rdk-pin__slot'],
    ['pickers-datefield--playground', '.rdk-date__input'],
    ['pickers-timefield--playground', '.rdk-date__input'],
    ['pickers-datepicker--playground', '.rdk-date__group'],
    ['pickers-daterangepicker--playground', '.rdk-date__group'],
    ['pickers-colorpicker--playground', '.rdk-color__trigger'],
    ['data-ai-promptinput--playground', '.rdk-prompt__field'],
    ['content-codeeditor--playground', '.rdk-code-editor'],
  ];

  for (const [id, selector] of stories) {
    await page.goto(`/iframe.html?id=${id}&viewMode=story`);
    const target = page.locator(selector).first();
    await expect(target, id).toBeVisible();
    const image = await target.evaluate((element) => getComputedStyle(element).backgroundImage);
    expect(image, id).toContain('linear-gradient');
  }
});
