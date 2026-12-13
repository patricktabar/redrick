import { expect, test } from '@playwright/test';

/**
 * The table hung the renderer on the first pointer press: TanStack's row model was rebuilt on every
 * render because `state` and `items` arrived as fresh objects, the collection saw new rows, and the
 * cycle never settled. jsdom cannot see it — React there never blocks — so this spec is the only
 * place the regression can fail: a frozen page makes every call below time out.
 */
test.describe('DataTable', () => {
  test('sorts, selects and keeps answering after a pointer press', async ({ page }) => {
    await page.goto('/iframe.html?id=collections-datatable--playground&viewMode=story');

    const grid = page.getByRole('grid', { name: 'Deployments' });
    await expect(grid).toBeVisible();

    const status = page.getByRole('columnheader', { name: 'Status' });
    await status.click();
    await expect(status).toHaveAttribute('aria-sort', 'ascending');

    await grid.locator('thead label.rdk-checkbox').click();
    await expect(grid.locator('tbody label.rdk-checkbox[data-selected="true"]').first()).toBeVisible();

    // A row press is the interaction that used to start the loop.
    await grid.getByRole('rowheader').first().click();
    await expect(grid).toBeVisible();
  });
});
