import { expect, test, type Page } from '@playwright/test';

/**
 * The creation slot is a keyboard surface: it opens from Enter on its trigger, lands on the first
 * field, refuses a duplicate without dropping the focus, and gives the trigger back on Escape.
 * jsdom can hold most of that state; what it cannot see is that Enter in a field really submits the
 * form the slot renders, which is the whole contract of `renderEditor` inside a `<form>`.
 */
const STORY = '/iframe.html?id=collections-datatable--add-row&viewMode=story';

const activeElement = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement as HTMLElement | null;
    return {
      tag: element?.tagName ?? '',
      inSlot: Boolean(element?.closest('.rdk-data-table__add-row')),
      isTrigger: Boolean(element?.classList.contains('rdk-data-table__add-row-trigger')),
      isFirstField: element === document.querySelector('.rdk-data-table__add-row input'),
    };
  });

/** Tab from the top of the document until the slot's trigger has the focus. */
async function tabToTrigger(page: Page) {
  for (let index = 0; index < 120; index += 1) {
    await page.keyboard.press('Tab');
    if ((await activeElement(page)).isTrigger) return true;
  }
  return false;
}

const rowCount = (page: Page) => page.locator('.rdk-data-table tbody tr').count();

test.describe('DataTable addRow', () => {
  test('opens from the keyboard, keeps a refused confirm open, and appends once', async ({ page }) => {
    await page.goto(STORY);
    await expect(page.getByRole('grid')).toBeVisible();

    const slot = page.locator('.rdk-data-table__add-row');
    await expect(slot).toHaveAttribute('data-state', 'rest');
    // The trigger carries a leading `+` since #339 — it is part of the ruled treatment, and the accessible name stays the
    // label because the plus is `aria-hidden`. This pins the visible text without freezing the glyph choice.
    await expect(page.locator('.rdk-data-table__add-row-trigger')).toHaveText(/^\+?New deployment$/);

    expect(await tabToTrigger(page)).toBe(true);
    await page.keyboard.press('Enter');

    await expect(slot).toHaveAttribute('data-state', 'editing');
    const onOpen = await activeElement(page);
    expect(onOpen.isFirstField).toBe(true);

    const before = await rowCount(page);

    // "Apollo · production" is the row the story refuses to create twice.
    await page.keyboard.type('Apollo · production');
    await page.keyboard.press('Enter');

    const error = page.locator('.rdk-data-table__add-row-error');
    await expect(error).toBeVisible();
    await expect(error).toContainText('already exists');
    await expect(slot).toHaveAttribute('data-state', 'editing');
    expect((await activeElement(page)).inSlot).toBe(true);
    expect(await rowCount(page)).toBe(before);

    // A unique name goes through: the row is appended exactly once and the trigger comes back focused.
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('Apollo · staging');
    await page.keyboard.press('Enter');

    await expect(slot).toHaveAttribute('data-state', 'rest');
    await expect(page.getByRole('rowheader', { name: 'Apollo · staging' })).toBeVisible();
    expect(await rowCount(page)).toBe(before + 1);
    expect((await activeElement(page)).isTrigger).toBe(true);
  });

  test('Escape cancels without appending and returns focus to the trigger', async ({ page }) => {
    await page.goto(STORY);
    await expect(page.getByRole('grid')).toBeVisible();

    const slot = page.locator('.rdk-data-table__add-row');
    const before = await rowCount(page);

    expect(await tabToTrigger(page)).toBe(true);
    await page.keyboard.press('Enter');
    await expect(slot).toHaveAttribute('data-state', 'editing');
    expect((await activeElement(page)).isFirstField).toBe(true);

    await page.keyboard.type('Never created');
    await page.keyboard.press('Escape');

    await expect(slot).toHaveAttribute('data-state', 'rest');
    expect(await rowCount(page)).toBe(before);
    expect((await activeElement(page)).isTrigger).toBe(true);
  });
});
