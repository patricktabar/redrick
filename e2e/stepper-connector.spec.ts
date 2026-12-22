import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/**
 * The stepper's connector is the point of the component: it has to join the indicators, not trail off where a label
 * happens to end. These are geometric because the defect was geometric — the line used to be a flex sibling of the title,
 * so a long label shortened it and the last stretch before each marker stayed empty.
 */
const rows = (page: Page) =>
  page.evaluate(() => {
    const stepper = document.querySelector<HTMLElement>('.rdk-stepper')!;
    const steps = [...stepper.querySelectorAll<HTMLElement>('.rdk-stepper__step')];
    return {
      size: stepper.dataset.size ?? 'md',
      orientation: stepper.dataset.orientation ?? 'horizontal',
      steps: steps.map((step) => {
        const marker = step.querySelector<HTMLElement>('.rdk-stepper__marker')!.getBoundingClientRect();
        const box = step.getBoundingClientRect();
        const before = getComputedStyle(step, '::before');
        const after = getComputedStyle(step, '::after');
        return {
          marker: { left: marker.left, right: marker.right, top: marker.top, bottom: marker.bottom, width: marker.width },
          box: { left: box.left, right: box.right, top: box.top, bottom: box.bottom },
          after: { content: after.content, top: after.top, left: after.left, height: after.height },
          before: { content: before.content, height: before.height },
        };
      }),
    };
  });

test('horizontal: the line runs between markers on their centre, and is not shortened by a long label', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=navigation-stepper--playground&viewMode=story');
  await page.waitForSelector('.rdk-stepper__marker');

  const { steps } = await rows(page);
  for (let i = 0; i < steps.length - 1; i += 1) {
    const step = steps[i]!;
    const next = steps[i + 1]!;
    const lineTop = step.box.top + Number.parseFloat(step.after.top);
    const markerCentre = (step.marker.top + step.marker.bottom) / 2;
    // On the marker's centre line…
    expect(Math.abs(lineTop - markerCentre)).toBeLessThanOrEqual(1);
    // …and reaching the next marker's left edge, which is where the step ends.
    expect(Math.abs(step.box.right - next.marker.left)).toBeLessThanOrEqual(1);
  }
  // The last step draws no line: nothing to connect to.
  expect(steps.at(-1)!.after.content).toBe('none');
});

test('the marker is big enough for its content, at both sizes', async ({ page }) => {
  await page.goto('/iframe.html?id=navigation-stepper--sizes&viewMode=story');
  await page.waitForSelector('.rdk-stepper__marker');

  const widths = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.rdk-stepper')].map((stepper) => ({
      size: stepper.dataset.size ?? 'md',
      marker: Math.round(stepper.querySelector<HTMLElement>('.rdk-stepper__marker')!.getBoundingClientRect().width),
    })),
  );
  const sm = widths.find((entry) => entry.size === 'sm')!;
  const md = widths.find((entry) => entry.size === 'md')!;
  // A dot, and a circle that holds a 13px label with air around it.
  expect(sm.marker).toBeLessThanOrEqual(12);
  expect(md.marker).toBeGreaterThanOrEqual(28);
});

test('vertical: consecutive segments meet, and stop at the next marker', async ({ page }) => {
  await page.goto('/iframe.html?id=navigation-stepper--vertical&viewMode=story');
  await page.waitForSelector('.rdk-stepper__marker');

  const { steps } = await rows(page);
  for (let i = 0; i < steps.length - 1; i += 1) {
    const step = steps[i]!;
    const next = steps[i + 1]!;
    expect(step.before.content).not.toBe('none');
    // The marker is at the step's top edge…
    expect(Math.abs(step.marker.top - step.box.top)).toBeLessThanOrEqual(1);
    // …the segment starts at its bottom edge and reaches the next marker's top, crossing the gap between steps.
    const expected = next.marker.top - step.marker.bottom;
    expect(Math.abs(Number.parseFloat(step.before.height) - expected)).toBeLessThanOrEqual(1);
  }
  expect(steps.at(-1)!.before.content).toBe('none');
});
