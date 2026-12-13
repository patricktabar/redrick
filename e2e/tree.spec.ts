import { expect, test } from '@playwright/test';

/**
 * Tree and NavigationTree are the two families the coverage gate reports as storybook-verified only:
 * React Aria's focus manager needs a real layout, so jsdom cannot drive them. These specs are the
 * missing coverage — they exercise the keyboard contract, not a smoke render.
 *
 * Rows are focused, never clicked: on a NavigationTree a click follows the link, and on a Tree it
 * toggles expansion, which is the state under test.
 */
test.describe('Tree', () => {
  test('expands and collapses with the arrow keys', async ({ page }) => {
    await page.goto('/iframe.html?id=collections-tree--playground&viewMode=story');

    const tree = page.getByRole('treegrid', { name: 'Files' });
    await expect(tree).toBeVisible();

    const src = tree.getByRole('row', { name: 'src' });
    await src.focus();
    await expect(src).toHaveAttribute('aria-expanded', 'false');

    // Right opens the branch and keeps focus, per the ARIA tree pattern.
    await page.keyboard.press('ArrowRight');
    await expect(src).toHaveAttribute('aria-expanded', 'true');
    await expect(src).toBeFocused();
    await expect(tree.getByRole('row', { name: 'index.ts' })).toBeVisible();

    // Down enters the expanded branch.
    await page.keyboard.press('ArrowDown');
    await expect(tree.getByRole('row', { name: 'index.ts' })).toBeFocused();

    // Left on a leaf returns to the parent; a second Left collapses it.
    await page.keyboard.press('ArrowLeft');
    await expect(src).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(src).toHaveAttribute('aria-expanded', 'false');
    await expect(tree.getByRole('row', { name: 'index.ts' })).toBeHidden();

    // Down walks the visible rows, not the DOM order.
    await page.keyboard.press('ArrowDown');
    await expect(tree.getByRole('row', { name: 'README.md' })).toBeFocused();
  });

  test('keeps exactly one row in the tab order', async ({ page }) => {
    await page.goto('/iframe.html?id=collections-tree--playground&viewMode=story');
    await page.getByRole('treegrid', { name: 'Files' }).getByRole('row', { name: 'src' }).focus();

    await expect(page.locator('[role="row"][tabindex="0"]')).toHaveCount(1);
  });
});

test.describe('NavigationTree', () => {
  test('expands a section and follows a link with the keyboard', async ({ page }) => {
    await page.goto('/iframe.html?id=collections-navigationtree--playground&viewMode=story');

    const tree = page.getByRole('treegrid', { name: 'Docs' });
    await expect(tree).toBeVisible();

    const guides = tree.getByRole('row', { name: 'Guides' });
    await guides.focus();
    await page.keyboard.press('ArrowRight');
    await expect(guides).toHaveAttribute('aria-expanded', 'true');

    const layout = tree.getByRole('row', { name: 'Layout' });
    await expect(layout).toBeVisible();
    // React Aria puts the navigation target on data-href, not href: the row is a div, not a link.
    await expect(layout).toHaveAttribute('data-href', '/guides/layout');

    // Enter follows the row's link the way a navigation tree is expected to.
    await layout.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/guides\/layout$/);
  });
});
