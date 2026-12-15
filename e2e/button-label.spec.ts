import { expect, test } from '@playwright/test';

/**
 * #180 — a label that does not fit must not leave the button.
 *
 * The issue was reported vertically: the label wrapped inside the fixed `block-size` and the first line painted
 * above the border. `white-space: nowrap` answers that half, and the box keeps its height. The other half is
 * the same rule on the inline axis: an over-long label painted straight through the border and over the control
 * beside it, because nothing in the box was allowed to give way and nothing clipped.
 *
 * jsdom has no layout, so this is the only place the shape can be checked against a real engine and real fonts.
 * Two measurements: the label's border box against the button's inner box, and the height against the size token.
 */

interface Measurement {
  size: string;
  height: number;
  tokenHeight: number | null;
  lineHeight: number;
  labelLines: number;
  labelOutsideLeft: number;
  labelOutsideRight: number;
  labelOutsideTop: number;
  labelOutsideBottom: number;
  buttonScrollWidth: number;
  buttonClientWidth: number;
  labelScrollWidth: number;
  labelClientWidth: number;
  whiteSpace: string;
  textOverflow: string;
}

/**
 * Runs in the page. It takes its own measurements and returns numbers only: a rect comparison, not a snapshot,
 * so the thresholds below are the whole contract.
 */
const measure = (button: HTMLElement): Measurement => {
  const label = button.querySelector<HTMLElement>('.rdk-button__label');
  if (!label) throw new Error('no .rdk-button__label in this button');

  const box = button.getBoundingClientRect();
  const text = label.getBoundingClientRect();
  const styles = getComputedStyle(button);
  const labelStyles = getComputedStyle(label);

  // The inner edge of the border: a label outside it is paint outside the control.
  const innerLeft = box.left + button.clientLeft;
  const innerTop = box.top + button.clientTop;
  const innerRight = innerLeft + button.clientWidth;
  const innerBottom = innerTop + button.clientHeight;

  const lineHeight = parseFloat(styles.lineHeight);
  // The token computes to `calc(40px * 1)`: the number is the ladder rung, the calc is how density applies it.
  const token = /([\d.]+)px/.exec(styles.getPropertyValue('--rdk-button-height'));

  return {
    size: button.dataset.size ?? 'md',
    height: +box.height.toFixed(2),
    tokenHeight: token ? +token[1] : null,
    lineHeight: +lineHeight.toFixed(2),
    labelLines: +(text.height / lineHeight).toFixed(2),
    labelOutsideLeft: +(innerLeft - text.left).toFixed(2),
    labelOutsideRight: +(text.right - innerRight).toFixed(2),
    labelOutsideTop: +(innerTop - text.top).toFixed(2),
    labelOutsideBottom: +(text.bottom - innerBottom).toFixed(2),
    buttonScrollWidth: button.scrollWidth,
    buttonClientWidth: button.clientWidth,
    labelScrollWidth: label.scrollWidth,
    labelClientWidth: label.clientWidth,
    whiteSpace: labelStyles.whiteSpace,
    textOverflow: labelStyles.textOverflow,
  };
};

test('the label is one line inside the border, and the box is exactly the size token', async ({ page }) => {
  await page.goto('/iframe.html?id=actions-button--sizes&viewMode=story');

  const buttons = page.locator('.rdk-button[data-size]');
  await expect(buttons.first()).toBeVisible();
  const count = await buttons.count();
  expect(count, 'the Sizes story renders the whole ladder').toBe(5);

  for (let index = 0; index < count; index += 1) {
    const m = await buttons.nth(index).evaluate(measure);
    const at = `${m.size}: ${JSON.stringify(m)}`;

    expect(m.tokenHeight, at).not.toBeNull();
    expect(m.height, at).toBe(m.tokenHeight);
    expect(m.labelLines, at).toBeLessThan(1.05);
    expect(m.whiteSpace, at).toBe('nowrap');
    expect(m.labelOutsideLeft, at).toBeLessThanOrEqual(0.5);
    expect(m.labelOutsideRight, at).toBeLessThanOrEqual(0.5);
    expect(m.labelOutsideTop, at).toBeLessThanOrEqual(0.5);
    expect(m.labelOutsideBottom, at).toBeLessThanOrEqual(0.5);
    expect(m.buttonScrollWidth, at).toBeLessThanOrEqual(m.buttonClientWidth);
  }
});

test('a box narrower than its label ellipsises instead of painting over its neighbour', async ({ page }) => {
  await page.goto('/iframe.html?id=actions-button--playground&viewMode=story');

  const button = page.locator('.rdk-button').first();
  await expect(button).toBeVisible();

  // 60px against a label that measures 59: the ticket's case — a box narrower than its own text.
  await button.evaluate((element: HTMLElement) => {
    element.style.setProperty('max-inline-size', '60px');
  });

  const m = await button.evaluate(measure);
  const at = JSON.stringify(m);

  expect(m.height, `the box keeps its height while the label is cut: ${at}`).toBe(m.tokenHeight);
  expect(m.labelLines, `the truncated label is still one line: ${at}`).toBeLessThan(1.05);
  expect(m.labelOutsideLeft, `label inside the left edge: ${at}`).toBeLessThanOrEqual(0.5);
  expect(m.labelOutsideRight, `label inside the right edge: ${at}`).toBeLessThanOrEqual(0.5);
  expect(m.buttonScrollWidth, `nothing spills horizontally: ${at}`).toBeLessThanOrEqual(m.buttonClientWidth);

  // The cut reads as an ellipsis: the label is narrower than its text, and the overflow is the ellipsis kind.
  expect(m.labelScrollWidth, `the label was not actually truncated: ${at}`).toBeGreaterThan(m.labelClientWidth);
  expect(m.textOverflow, `the cut is not an ellipsis: ${at}`).toBe('ellipsis');

  // And the whole string is still there for anything that reads the DOM rather than the paint.
  await expect(button).toHaveAccessibleName('Continue');
});

test('a row with no room scrolls instead of squeezing the button into a stub', async ({ page }) => {
  await page.goto('/iframe.html?id=actions-button--playground&viewMode=story');

  const button = page.locator('.rdk-button').first();
  await expect(button).toBeVisible();

  const before = await button.evaluate(measure);

  // A 60px row holding an 85px button: no room at all — the ticket's case, and the reason `flex: none` is on the
  // root. A squeezed button would truncate here; a row that scrolls keeps the label readable and the defect visible.
  const row = await button.evaluate((element: HTMLElement) => {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display:flex;gap:8px;inline-size:60px;';
    element.parentElement?.insertBefore(wrapper, element);
    wrapper.append(element);
    const box = wrapper.getBoundingClientRect();
    return { clientWidth: wrapper.clientWidth, scrollWidth: wrapper.scrollWidth, left: box.left, width: box.width };
  });

  const after = await button.evaluate(measure);

  expect(after.height, `the height never moves: ${JSON.stringify(after)}`).toBe(before.height);
  expect(after.labelLines, `the label is still one line: ${JSON.stringify(after)}`).toBeLessThan(1.05);
  expect(
    after.labelScrollWidth,
    `the label was squeezed rather than the row: ${JSON.stringify(after)}`,
  ).toBeLessThanOrEqual(after.labelClientWidth);
  expect(after.labelOutsideRight, 'label inside the right edge').toBeLessThanOrEqual(0.5);

  // The row is what gives: it overflows, which a caller can see and fix.
  expect(row.scrollWidth, `the row hides its overflow: ${JSON.stringify(row)}`).toBeGreaterThan(row.clientWidth);
});
