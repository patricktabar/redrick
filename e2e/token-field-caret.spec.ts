import { expect, test } from '@playwright/test';

/**
 * The caret slot (#110).
 *
 * `TokenInput` is one contenteditable div, not a flex row with a nested `<input>`: every token is wrapped in a
 * `[data-react-aria-token]` span padded with a zero-width space, and that text is the only place the browser
 * accepts a caret. At the end of the value the caret therefore sits *inside* the last token's wrapper; with no
 * slot of its own it landed on the chip's right edge — 0px of clearance, reading as part of the chip.
 *
 * jsdom has no layout, so this is the one place the rule can be checked. The threshold is the issue's: at
 * least 4px between the last chip and the caret. Measured in both directions, because the slot is a logical
 * inline margin.
 */
const measure = (element: HTMLElement) => {
  element.focus();

  // The caret's position is the end of the last text node in the field: the trailing zero-width space.
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node: Text | null = null;
  while (walker.nextNode()) if (walker.currentNode.nodeValue) node = walker.currentNode as Text;
  const range = document.createRange();
  range.setStart(node!, node!.nodeValue!.length);
  range.collapse(true);
  const selection = window.getSelection()!;
  selection.removeAllRanges();
  selection.addRange(range);

  const tokens = [...element.querySelectorAll('.rdk-token-field__token')];
  const last = tokens.at(-1)!.getBoundingClientRect();
  const caret = range.getBoundingClientRect();
  const rtl = getComputedStyle(element).direction === 'rtl';

  return {
    leftToRight: !rtl,
    // In RTL the line runs the other way, so the slot is on the token's left.
    gapPx: +(rtl ? last.left - caret.left : caret.left - last.right).toFixed(2),
    lastTokenEdge: +(rtl ? last.left : last.right).toFixed(2),
    caretX: +caret.left.toFixed(2),
  };
};

test('the caret clears the last token in both directions', async ({ page }) => {
  await page.goto('/iframe.html?id=components-tokenfield--playground&viewMode=story');
  const field = page.locator('.rdk-token-field__input');
  await expect(field).toBeVisible();

  const ltr = await field.evaluate(measure);
  expect(ltr.gapPx, `LTR: ${JSON.stringify(ltr)}`).toBeGreaterThanOrEqual(4);

  await field.evaluate((element) => {
    element.setAttribute('dir', 'rtl');
    element.parentElement?.setAttribute('dir', 'rtl');
  });
  const rtl = await field.evaluate(measure);
  expect(rtl.leftToRight, 'the field reports rtl').toBe(false);
  expect(rtl.gapPx, `RTL: ${JSON.stringify(rtl)}`).toBeGreaterThanOrEqual(4);
});
