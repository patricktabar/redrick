import { expect, test, type Page } from '@playwright/test';

/**
 * The effects layer is a stylesheet, so a unit test cannot see it: a stray `@layer`, a typo in a `@property`
 * name or a mask that never composites all leave the story rendering fine and the effect absent. These specs
 * read the computed style of the pseudo-element that actually paints, and one of them samples the animated
 * angle twice to prove `@property` registered — an unregistered property would not interpolate at all.
 *
 * The reduced-motion pass is the contract: every effect keeps its shape and loses its movement.
 */

const OVERVIEW = '/iframe.html?id=foundations-effects--overview&viewMode=story';

interface PseudoStyle {
  backgroundImage: string;
  animationName: string;
  maskComposite: string;
  position: string;
  filter: string;
  zIndex: string;
}

const pseudo = (page: Page, selector: string): Promise<PseudoStyle> =>
  page.locator(selector).evaluate((el) => {
    const style = getComputedStyle(el, '::before');
    return {
      backgroundImage: style.backgroundImage,
      animationName: style.animationName,
      maskComposite: style.maskComposite,
      position: style.position,
      filter: style.filter,
      zIndex: style.zIndex,
    };
  });

const own = (
  page: Page,
  selector: string,
  property: 'animationName' | 'backgroundSize' | 'color' | 'backgroundImage',
) => page.locator(selector).evaluate((el, prop) => getComputedStyle(el)[prop as 'animationName'], property);

test.describe('Effects', () => {
  test('glow paints a vertical halo around the element without covering it', async ({ page }) => {
    await page.goto(OVERVIEW);

    const halo = await pseudo(page, '[data-fx-demo="glow"]');
    // A top-to-bottom gradient, not a radial one: a radial gradient is an ellipse in a non-square box and does
    // not follow the element's radius. `linear-gradient` is constant across the inline axis, so the band the
    // mask cuts follows the rounded rectangle.
    expect(halo.backgroundImage).toContain('linear-gradient');
    expect(halo.backgroundImage).not.toContain('radial-gradient');
    expect(halo.position).toBe('absolute');
    // Behind the fill, so the blur does not tint the surface along its top edge.
    expect(halo.zIndex).toBe('-1');
    // Masked to the band outside the element: `exclude` in Chromium, `xor` in WebKit. The pseudo has two mask
    // layers, so the computed value repeats the keyword once per layer.
    expect(['exclude', 'xor']).toContain(halo.maskComposite.split(',')[0].trim());
    expect(halo.filter).toContain('blur');
  });

  test('border-spin masks a conic gradient to the edge and rotates it', async ({ page }) => {
    await page.goto(OVERVIEW);

    const ring = await pseudo(page, '[data-fx-demo="border-spin"]');
    expect(ring.backgroundImage).toContain('conic-gradient');
    // `exclude` in Chromium; `xor` is the WebKit spelling of the same two-layer composite.
    expect(['exclude', 'xor']).toContain(ring.maskComposite.split(',')[0].trim());
    expect(ring.animationName).toBe('rdk-fx-spin');

    // The angle has to move: without `@property` the custom property is not interpolable, so it would sit
    // at one value while the gradient stayed still.
    const angle = () =>
      page
        .locator('[data-fx-demo="border-spin"]')
        .evaluate((el) => getComputedStyle(el, '::before').getPropertyValue('--rdk-fx-angle').trim());
    const first = await angle();
    await page.waitForTimeout(300);
    const second = await angle();
    expect(first).not.toBe('');
    expect(second).not.toBe(first);
  });

  test('shimmer sweeps a block and clips the same sweep to type', async ({ page }) => {
    await page.goto(OVERVIEW);

    expect(await own(page, '[data-fx-demo="shimmer"]', 'animationName')).toBe('rdk-fx-shimmer');
    expect(await own(page, '[data-fx-demo="shimmer"]', 'backgroundSize')).toBe('200% 100%');

    const ink = await page.locator('[data-fx-demo="shimmer-text"]').evaluate((el) => {
      const style = getComputedStyle(el);
      return { clip: style.backgroundClip, color: style.color, animation: style.animationName };
    });
    expect(ink.clip).toBe('text');
    expect(ink.color).toBe('rgba(0, 0, 0, 0)');
    expect(ink.animation).toBe('rdk-fx-shimmer');
  });

  test('the skeleton keeps the shared sweep after the extraction', async ({ page }) => {
    await page.goto('/iframe.html?id=feedback-status-skeleton--card&viewMode=story');

    const line = page.locator('.rdk-skeleton__line').first();
    await expect(line).toBeVisible();
    expect(await line.evaluate((el) => getComputedStyle(el).animationName)).toBe('rdk-fx-shimmer');
  });

  test('reduced motion keeps every shape and stops every animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(OVERVIEW);

    const demos = ['glow', 'border-spin', 'shimmer', 'shimmer-text'];
    for (const demo of demos) {
      const animations = await page.locator(`[data-fx-demo="${demo}"]`).evaluate((el) => ({
        own: getComputedStyle(el).animationName,
        before: getComputedStyle(el, '::before').animationName,
      }));
      expect(animations.own, `${demo} itself`).toBe('none');
      expect(animations.before, `${demo} halo/ring`).toBe('none');
    }

    // The halo and the ring are still painted; only the movement is gone.
    expect((await pseudo(page, '[data-fx-demo="glow"]')).backgroundImage).toContain('linear-gradient');
    expect((await pseudo(page, '[data-fx-demo="border-spin"]')).backgroundImage).toContain('conic-gradient');

    // Type gets its ink back instead of staying transparent with a frozen sweep.
    expect(await own(page, '[data-fx-demo="shimmer-text"]', 'color')).not.toBe('rgba(0, 0, 0, 0)');
    expect(await own(page, '[data-fx-demo="shimmer-text"]', 'backgroundImage')).toBe('none');
  });
});
