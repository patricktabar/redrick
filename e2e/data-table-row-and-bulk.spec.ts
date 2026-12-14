import { expect, test } from '@playwright/test';

/**
 * The parts of `rowAction` and `selectionBar` that only a browser can answer: tab order, a press that
 * must not travel, and a bar that arrives without taking the focus the selection already has.
 */

test.describe('DataTable rowAction', () => {
  test('the tab order is link, then the cell control, then the next row', async ({ page }) => {
    await page.goto('/iframe.html?id=collections-datatable--row-action&viewMode=story');
    await expect(page.getByRole('grid', { name: 'Deployments you can open' })).toBeVisible();

    // Walk the tab order from the top of the story and record every stop.
    const stops: string[] = [];
    for (let index = 0; index < 12; index += 1) {
      await page.keyboard.press('Tab');
      stops.push(
        await page.evaluate(() => {
          const element = document.activeElement as HTMLElement | null;
          if (!element) return 'none';
          const row = element.closest('[role="row"]')?.getAttribute('data-key') ?? '-';
          const label = (element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 24);
          return `${element.tagName}|${String(element.className).slice(0, 34)}|${label}|${row}`;
        }),
      );
    }

    // React Aria enters the grid once, on the first row; from there the links are the stops.
    expect(stops[0]?.startsWith('TR|rdk-table__row')).toBe(true);

    const firstLink = stops.findIndex((stop) => stop.startsWith('A|') || stop.startsWith('BUTTON|rdk-data-table__row-link'));
    expect(firstLink).toBeGreaterThan(0);
    expect(stops[firstLink]).toContain('d0');
    expect(stops[firstLink + 1]).toMatch(/^BUTTON\|rdk-button/);
    expect(stops[firstLink + 2]).toMatch(/^SELECT\|/);
    expect(stops[firstLink + 3]).toMatch(/^BUTTON\|rdk-data-table__row-link/);
    expect(stops[firstLink + 3]).toContain('|d1');

    // One navigation target per row: four rows walked, four links, no cell in the sequence.
    expect(stops.filter((stop) => stop.includes('rdk-data-table__row-link'))).toHaveLength(4);
    expect(stops.filter((stop) => stop.startsWith('TD|'))).toHaveLength(0);
  });

  test('a press on the plain row opens it once; a press on a cell control does only its own work', async ({ page }) => {
    await page.goto('/iframe.html?id=collections-datatable--row-action&viewMode=story');
    const log = page.locator('span[aria-live="polite"]').first();
    await expect(log).toHaveText('No row opened yet.');

    const grid = page.getByRole('grid', { name: 'Deployments you can open' });
    const secondRow = grid.getByRole('row').nth(2);

    // A plain cell: the branch text of row one, which is not the row header and holds no control.
    await secondRow.getByText('feat/radius').click();
    await expect(log).toHaveText('Opened: d1');

    // A control inside the same row fires alone; the row does not open a second time.
    await secondRow.getByRole('button', { name: 'Promote' }).click();
    await expect(log).toHaveText('Opened: d1, promote Comet · preview');

    // The select keeps its press: focus moves into it and the row log does not change.
    await secondRow.getByRole('combobox').focus();
    await expect(secondRow.getByRole('combobox')).toBeFocused();
    await expect(log).toHaveText('Opened: d1, promote Comet · preview');
  });

  test('with selection on, a row press opens and never ticks the box', async ({ page }) => {
    await page.goto('/iframe.html?id=collections-datatable--row-action-with-selection&viewMode=story');
    const grid = page.getByRole('grid', { name: 'Deployments' });
    const firstRow = grid.getByRole('row').nth(1);
    await expect(firstRow).toHaveAttribute('aria-selected', 'false');

    // The row's plain area navigates (the href moves the hash) and leaves the selection alone.
    await firstRow.getByText('main', { exact: true }).click();
    await expect(page).toHaveURL(/#d0$/);
    await expect(firstRow).toHaveAttribute('aria-selected', 'false');

    // The checkbox is still the only affordance that selects.
    await firstRow.locator('label.rdk-checkbox').click();
    await expect(firstRow).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('DataTable selectionBar', () => {
  test('three of eight shows the bar, Escape clears it, a failed action keeps it', async ({ page }) => {
    await page.goto('/iframe.html?id=collections-datatable--selection-bar&viewMode=story');
    const grid = page.getByRole('grid', { name: 'Deployments' });
    const bar = page.getByRole('region', { name: 'Deployments selection' });
    await expect(bar).toHaveCount(0);

    const boxes = grid.locator('tbody label.rdk-checkbox');
    await boxes.nth(0).click();
    await boxes.nth(1).click();
    await boxes.nth(2).click();
    // The region is a wrapper; the surface inside it is the floating toolbar.
    await expect(bar.getByRole('toolbar')).toBeVisible();
    await expect(bar).toContainText('3 selected');
    await expect(bar).toContainText('2.4 GB of build logs');

    await page.keyboard.press('Escape');
    await expect(bar).toHaveCount(0);
    await expect(grid.locator('tbody input[type="checkbox"]:checked')).toHaveCount(0);

    // A failed action keeps the rows selected and prints role=alert inside the bar.
    await boxes.nth(0).click();
    await boxes.nth(1).click();
    await boxes.nth(2).click();
    await bar.getByRole('button', { name: 'Archive' }).click();
    await expect(bar.getByRole('alert')).toContainText('Archive failed');
    await expect(grid.locator('tbody input[type="checkbox"]:checked')).toHaveCount(3);

    // The clear control takes the selection with it.
    await bar.getByRole('button', { name: 'Clear selection' }).click();
    await expect(bar).toHaveCount(0);
  });

  test('select-all is mixed after a partial selection, and the bar never takes focus', async ({ page }) => {
    await page.goto('/iframe.html?id=collections-datatable--selection-bar&viewMode=story');
    const grid = page.getByRole('grid', { name: 'Deployments' });
    const header = grid.locator('thead input[type="checkbox"]');
    const box = grid.locator('tbody input[type="checkbox"]').nth(2);

    await grid.locator('tbody label.rdk-checkbox').nth(2).click();
    // React Aria reports the third state on the native input, which assistive tech announces as "mixed".
    expect(await header.evaluate((input: HTMLInputElement) => input.indeterminate)).toBe(true);
    // The bar appeared where the selection is; the focus the press gave the checkbox stayed put.
    expect(await box.evaluate((element) => element === document.activeElement)).toBe(true);

    await grid.locator('thead label.rdk-checkbox').click();
    expect(await header.evaluate((input: HTMLInputElement) => input.indeterminate)).toBe(false);
    expect(await header.evaluate((input: HTMLInputElement) => input.checked)).toBe(true);
    await expect(page.getByRole('region', { name: 'Deployments selection' })).toContainText('8 selected');
  });
});
