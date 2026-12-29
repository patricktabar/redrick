import { expect, test } from '@playwright/test';

/**
 * #475 — the inspector: hover highlights with the ring and the name tag, a click pins, Escape releases, and the
 * panel reads the component (identity, tokens table, alignment bar, override source, tabs, axe contrast).
 */
test('hovering a Select highlights it, pins on click and fills the panel', async ({ page }) => {
  await page.goto('/iframe.html?id=tools-redrickdevtools--inspecting&viewMode=story');
  const trigger = page.locator('.rdk-select__trigger');
  await trigger.waitFor();

  await trigger.hover();
  await expect(page.locator('.rdk-devtools__ring')).toBeVisible();
  const footerHeight = (await page.locator('.rdk-devtools__foot').boundingBox())!.height;
  await expect(page.locator('.rdk-devtools__tag')).toHaveText('<Select>');
  expect((await page.locator('.rdk-devtools__foot').boundingBox())!.height).toBeCloseTo(footerHeight, 0);
  await expect(page.locator('.rdk-devtools__component')).toContainText('<Select>');
  await expect(page.locator('.rdk-devtools__tagline')).toContainText('rdk-select__trigger');

  // The Tokens tab: rows, a token/value stack and the alignment note.
  await expect(page.locator('.rdk-devtools__table')).toContainText('background-color');
  await expect(page.locator('.rdk-devtools__table')).toContainText('--rdk-color-bg-field');
  await expect(page.locator('.rdk-devtools__note')).toContainText('aligned');
  await expect(page.locator('.rdk-devtools__distance')).toBeVisible();

  // A click pins: the Release control appears and the selection survives the pointer leaving.
  await trigger.click();
  await expect(page.locator('.rdk-devtools__release')).toBeVisible();
  await page.mouse.move(900, 600);
  await expect(page.locator('.rdk-devtools__tag')).toHaveText('<Select>');
  expect((await page.locator('.rdk-devtools__foot').boundingBox())!.height).toBeCloseTo(footerHeight, 0);

  // Escape releases the pin; nothing is hovered under the pointer, so the overlay goes away.
  await page.keyboard.press('Escape');
  await expect(page.locator('.rdk-devtools__release')).toBeHidden();
  await expect(page.locator('.rdk-devtools__tag')).toBeHidden();
});

test('an inline style shows as an override and the alignment bar drops to warning', async ({ page }) => {
  await page.goto('/iframe.html?id=tools-redrickdevtools--inspecting&viewMode=story');
  const button = page.locator('.rdk-button').first();
  await button.waitFor();
  await button.hover();

  await expect(page.locator('.rdk-devtools__component')).toContainText('<Button>');
  await expect(page.locator('.rdk-devtools__status')).toContainText('1 override');
  await expect(page.locator('.rdk-devtools__status')).toHaveAttribute('data-tone-match', 'warning');
  await expect(page.locator('.rdk-devtools__origin')).toHaveText('STYLE');
  await expect(page.locator('.rdk-devtools__distance')).toHaveAttribute('data-tone', 'warning');
  await expect(page.locator('.rdk-devtools__note')).toContainText('1 of');
});

test('the tabs switch panes and the A11y tab shows the axe contrast result', async ({ page }) => {
  await page.goto('/iframe.html?id=tools-redrickdevtools--inspecting&viewMode=story');
  const trigger = page.locator('.rdk-select__trigger');
  await trigger.waitFor();
  await trigger.hover();

  await page.getByRole('tab', { name: /States/ }).click();
  await expect(page.locator('.rdk-devtools__pane')).toHaveAttribute('data-tab', 'states');
  await expect(page.locator('.rdk-devtools__table')).toContainText('data-rdk-part');

  await page.getByRole('tab', { name: /A11y/ }).click();
  await expect(page.locator('.rdk-devtools__pane')).toHaveAttribute('data-tab', 'a11y');
  await expect(page.locator('.rdk-devtools__table')).toContainText('role');
  await expect(page.locator('.rdk-devtools__table')).toContainText('contrast');
  // axe-core runs on the element: the ratio or N/A, never an empty cell.
  await expect(page.locator('.rdk-devtools__table')).toContainText(/[0-9]+\.[0-9]{2} : 1|N\/A/);

  await page.getByRole('tab', { name: /Box/ }).click();
  await expect(page.locator('.rdk-devtools__pane')).toHaveAttribute('data-tab', 'box');
  await expect(page.locator('.rdk-devtools__table')).toContainText('box-sizing');
});

test('the panel keeps one height across tabs, the header sticks and the scrollbar is visible', async ({ page }) => {
  await page.goto('/iframe.html?id=tools-redrickdevtools--inspecting&viewMode=story');
  const trigger = page.locator('.rdk-select__trigger');
  await trigger.waitFor();
  await trigger.hover();

  const panel = page.locator('.rdk-devtools__panel');
  const height = async () => (await panel.boundingBox())!.height;
  const tokensHeight = await height();
  for (const name of [/States/, /A11y/, /Box/, /Tokens/]) {
    await page.getByRole('tab', { name }).click();
    expect(Math.abs((await height()) - tokensHeight)).toBeLessThan(0.5);
  }

  // The scroll area is the overlay variant: its bar sits above the rows and fades until the table is hovered.
  await expect(page.locator('.rdk-devtools__tablewrap .os-scrollbar-vertical')).toHaveCount(1);
  const barBox = (await page.locator('.rdk-devtools__tablewrap .os-scrollbar-vertical').boundingBox())!;
  expect(barBox.width).toBeGreaterThan(4);
  const headBefore = (await page.locator('.rdk-devtools__table .rdk-table__column').first().boundingBox())!;
  const firstRow = page.locator('.rdk-devtools__table .rdk-table__row').first();
  const rowBefore = (await firstRow.boundingBox())!;
  await page.locator('.rdk-devtools__tablewrap').hover();
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(150);
  const headAfter = (await page.locator('.rdk-devtools__table .rdk-table__column').first().boundingBox())!;
  const rowAfter = (await firstRow.boundingBox())!;
  expect(Math.abs(headAfter.y - headBefore.y)).toBeLessThan(2);
  expect(rowAfter.y).toBeLessThan(rowBefore.y - 20);
  await expect(page.locator('.rdk-devtools__tablewrap .os-scrollbar-vertical')).toHaveClass(/os-scrollbar-visible/);
  expect(await page.locator('.rdk-devtools__table .rdk-table__column').first().evaluate((node) => getComputedStyle(node).position)).toBe(
    'sticky',
  );
});

test('the empty state keeps the vertical rhythm and the scroll pane fills the panel', async ({ page }) => {
  await page.goto('/iframe.html?id=tools-redrickdevtools--inspecting&viewMode=story');
  await page.locator('.rdk-devtools__panel').waitFor();
  const boxes = await page.evaluate(() => {
    const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    return {
      identity: rect('.rdk-devtools__identity'),
      bar: rect('.rdk-devtools__distance'),
      tabs: rect('.rdk-devtools__tabs'),
      scroll: rect('.rdk-devtools__pane'),
    };
  });
  expect(boxes.bar.top - boxes.identity.bottom).toBeCloseTo(2, 0);
  expect(boxes.tabs.top - boxes.bar.bottom).toBeCloseTo(16, 0);
  expect(boxes.scroll.top - boxes.tabs.bottom).toBeCloseTo(6, 0);
  expect(boxes.scroll.height).toBeGreaterThan(300);
});
