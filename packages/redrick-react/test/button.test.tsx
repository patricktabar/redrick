import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { expectConformant } from './conformance.tsx';

const stylesheet = readFileSync(join(process.cwd(), 'src/components/button/button.css'), 'utf8');

/**
 * The rule lives in the stylesheet, so the assertion has to be a stylesheet assertion. jsdom has no layout:
 * `scrollWidth` and `clientWidth` are both 0 there, so a test that compares them proves nothing about whether
 * a label can escape its border. The geometry — a label inside the border box, one line tall, ellipsised when
 * the box is narrower than the text — is measured in `e2e/button-label.spec.ts`, against a real engine.
 */
const withStylesheet = () => {
  const style = document.createElement('style');
  style.dataset.rdkButtonTest = 'true';
  style.textContent = stylesheet;
  document.head.append(style);
};

afterEach(() => {
  document.querySelectorAll('style[data-rdk-button-test]').forEach((node) => node.remove());
});

describe('Button', () => {
  it('meets the shared contract', () => {
    expectConformant(<Button>Save</Button>, {
      role: 'button',
      name: 'Save',
      extra: (el) => {
        expect(el).toHaveAttribute('data-emphasis', 'solid');
        expect(el).toHaveAttribute('data-tone', 'accent');
        expect(el).toHaveAttribute('type', 'button');
      },
    });
  });

  it('fires onPress once per click', async () => {
    const onPress = vi.fn();
    render(<Button onPress={onPress}>Go</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire when disabled', async () => {
    const onPress = vi.fn();
    render(
      <Button
        isDisabled
        onPress={onPress}
      >
        Stop
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('always renders a native button element', () => {
    render(<Button>Plain</Button>);
    expect(screen.getByRole('button', { name: 'Plain' }).tagName).toBe('BUTTON');
  });

  it('accepts variant as an alias of emphasis', () => {
    render(<Button variant='outline'>Alias</Button>);
    expect(screen.getByRole('button', { name: 'Alias' })).toHaveAttribute('data-emphasis', 'outline');
  });

  it('keeps the consumer className last', () => {
    render(<Button className='mine'>x</Button>);
    expect(screen.getByRole('button', { name: 'x' }).className).toMatch(/mine$/);
  });

  it('publishes tone and size as attributes', () => {
    render(
      <Button
        tone='danger'
        size='sm'
      >
        Del
      </Button>,
    );
    const el = screen.getByRole('button', { name: 'Del' });
    expect(el).toHaveAttribute('data-tone', 'danger');
    expect(el).toHaveAttribute('data-size', 'sm');
    expect(el.className).toContain('rdk-button--sm');
  });

  it('drops the inline padding for an icon-only button and keeps its name', () => {
    render(
      <Button
        isIconOnly
        shape='circle'
        aria-label='Open settings'
      >
        <svg aria-hidden='true' />
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Open settings' });
    expect(button).toHaveAttribute('data-icon-only', 'true');
    expect(button).toHaveAttribute('data-shape', 'circle');
    expect(button).not.toHaveAttribute('data-shape', 'square');
  });

  it('is a square by default and not icon-only unless asked', () => {
    const { rerender } = render(
      <Button
        isIconOnly
        aria-label='Add'
      >
        +
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Add' })).toHaveAttribute('data-shape', 'square');

    rerender(<Button>Add</Button>);
    expect(screen.getByRole('button', { name: 'Add' })).not.toHaveAttribute('data-icon-only');
  });

  it('walks the whole control ladder, xs to xl', () => {
    for (const size of ['xs', 'sm', 'md', 'lg', 'xl'] as const) {
      const { unmount } = render(<Button size={size}>{size}</Button>);
      const button = screen.getByRole('button', { name: size });
      expect(button).toHaveAttribute('data-size', size);
      expect(button.className).toContain(`rdk-button--${size}`);
      unmount();
    }
  });

  it('keeps a disabled button focusable when asked, and never fires its press', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const { getByRole } = render(
      <Button
        isDisabled
        isFocusableWhenDisabled
        onPress={onPress}
      >
        Publish
      </Button>,
    );
    const button = getByRole('button');
    expect(button).not.toHaveAttribute('disabled');
    expect(button).toHaveAttribute('aria-disabled', 'true');

    button.focus();
    expect(document.activeElement).toBe(button);

    await user.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('still uses the native attribute when the focus is not wanted', () => {
    const { getByRole } = render(<Button isDisabled>Publish</Button>);
    expect(getByRole('button')).toHaveAttribute('disabled');
  });

  it('gives the label its own box, so the text is the part that can be truncated', () => {
    render(<Button>Open demo app ↗</Button>);
    const button = screen.getByRole('button', { name: 'Open demo app ↗' });
    const label = button.querySelector('.rdk-button__label');
    expect(label).not.toBeNull();
    expect(label?.parentElement).toHaveClass('rdk-button__content');
    // The whole string stays in the DOM: truncation is paint, never content.
    expect(label?.textContent).toBe('Open demo app ↗');
  });

  it('is one line by construction: the sheet says nowrap and ellipsis, on the root and the label', () => {
    withStylesheet();

    render(<Button size='lg'>Open demo app ↗</Button>);
    const button = screen.getByRole('button', { name: 'Open demo app ↗' });
    const content = button.querySelector('.rdk-button__content') as HTMLElement;
    const label = button.querySelector('.rdk-button__label') as HTMLElement;

    // A fixed block-size plus a wrapping label is the bug: the line must not break, anywhere.
    expect(getComputedStyle(button).whiteSpace).toBe('nowrap');
    expect(getComputedStyle(label).whiteSpace).toBe('nowrap');

    // Nothing the box holds may paint outside it, and what is cut reads as an ellipsis, not a severed word.
    expect(getComputedStyle(button).overflowX).toBe('hidden');
    expect(getComputedStyle(label).overflowX).toBe('hidden');
    expect(getComputedStyle(label).textOverflow).toBe('ellipsis');

    // The box is not squeezed by a flex row: a row with no room scrolls, it does not stub the label.
    expect(getComputedStyle(button).flexShrink).toBe('0');

    // Both flex steps must be allowed to shrink below min-content, or the ellipsis never gets a chance.
    expect(getComputedStyle(content).minInlineSize).toBe('0px');
    expect(getComputedStyle(label).minInlineSize).toBe('0px');
  });

  it('keeps the label in the DOM while pending, so the box never resizes mid-work', () => {
    render(<Button isPending>Saving…</Button>);
    const label = screen.getByRole('button', { name: /Saving/ }).querySelector('.rdk-button__label');
    expect(label?.textContent).toBe('Saving…');
  });

  /*
   * The gradient fill used to be handed to `data-rdk-gradient`, which on a surface already means a
   * decorative wash (accent | aurora | mesh | scrim). A tone="accent" button matched the wash rule and
   * painted a pale accent surface with dark ink; a tone="neutral" button matched nothing and fell
   * through to the accent stops, so a neutral control came out red.
   */
  describe('the gradient fill', () => {
    const rule = (selector: string) => {
      const start = stylesheet.indexOf(selector);
      expect(start).toBeGreaterThan(-1);
      return stylesheet.slice(start, stylesheet.indexOf('}', start));
    };

    it('is keyed on data-tone, never on the shared data-rdk-gradient attribute', () => {
      render(
        <Button
          emphasis='gradient'
          tone='accent'
        >
          Upgrade
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Upgrade' });
      expect(button).toHaveAttribute('data-tone', 'accent');
      expect(button).not.toHaveAttribute('data-rdk-gradient');
    });

    it('gives every tone two families: its own at step 9, a neighbour at 9', () => {
      // Accent is the base rule; the other tones override it.
      for (const [tone, comp] of [
        ['neutral', 'neutral-7'],
        ['danger', 'warning-9'],
        ['success', 'info-9'],
        ['warning', 'danger-9'],
        ['info', 'accent-9'],
      ] as const) {
        const body = rule(`[data-emphasis='gradient'][data-tone='${tone}']`);
        expect(body).toContain(`--rdk-button-ramp-mid: var(--rdk-color-${tone}-9)`);
        expect(body).toContain(`--rdk-button-ramp-comp: var(--rdk-color-${comp})`);
      }
      const base = rule("[data-emphasis='gradient']");
      expect(base).toContain('--rdk-button-ramp-mid: var(--rdk-color-accent-9)');
      expect(base).toContain('--rdk-button-ramp-comp: var(--rdk-color-warning-9)');
    });

    it('is a glass capsule: a gradient rim, a glow inside the bottom edge, a lit top', () => {
      const base = rule("[data-emphasis='gradient']");
      // The rim is a gradient in the border box: lit top-left, gone at mid-run, lit bottom-right.
      expect(base).toContain('background-clip: padding-box, padding-box, padding-box, border-box');
      expect(base).toContain('background-origin: padding-box, padding-box, padding-box, border-box');
      expect(base).toContain('linear-gradient(150deg, color-mix(in oklab, var(--rdk-button-ramp-mid) 30%, white) 0%');
      expect(base).not.toContain('border-color:');
      // Two radials (the glow and the neighbour's breath) over a top-shaded linear base, plus the rim.
      expect(base.match(/radial-gradient\(/g)).toHaveLength(2);
      expect(base.match(/linear-gradient\(/g)).toHaveLength(2);
      expect(base).toContain('color-mix(in oklab, var(--rdk-button-ramp-mid) 82%, black)');
      expect(base).toContain('color-mix(in oklab, var(--rdk-button-ramp-mid) 55%, white)');
      // The capsule's thickness: an inset shadow top and bottom, and a hairline under the rim.
      expect(base).toContain('inset 0 2px 5px rgb(0 0 0 / 0.38)');
      expect(base).toContain('inset 0 -3px 9px rgb(255 255 255 / 0.12)');
      // Step 9 is the ceiling for a light stop: white ink measures 4.04:1 on step 8.
      expect(base).not.toMatch(/--rdk-button-ramp-(mid|comp):\s*var\(--rdk-color-[a-z]+-[5-8]\)/);
    });

    it('keeps the neighbour warm: accent goes to warning, not info', () => {
      // A blue corner on a red capsule read as a foreign colour rather than as depth.
      const base = rule("[data-emphasis='gradient']");
      expect(base).toContain('--rdk-button-ramp-comp: var(--rdk-color-warning-9)');
    });

    it('paints one tile of the border box, so the fill cannot restart in the 1px border strip', () => {
      const base = rule("[data-emphasis='gradient']");
      expect(base).toContain('background-repeat: no-repeat');
      // The fill layers sit in the padding box; the rim layer is the only one that owns the border box.
      expect(base).toContain('background-origin: padding-box, padding-box, padding-box, border-box');
    });

    it('survives hover: the hover rule sets a colour, not the background shorthand', () => {
      // `background:` would reset background-image and the gradient would vanish under the pointer.
      const hover = rule('.rdk-button[data-hovered]');
      expect(hover).toContain('background-color:');
      expect(hover).not.toMatch(/background:\s/);
    });
  });

  /*
   * An outline button's border is the tone's; a grey hover fill under it read as two materials. The hover
   * is the tone's own tint, the same step the soft fill sits on.
   */
  describe('the outline hover', () => {
    const start = stylesheet.indexOf(".rdk-button[data-emphasis='outline']");
    const outline = stylesheet.slice(start, stylesheet.indexOf('}', start));

    it('takes the tone tint, not the neutral hover', () => {
      expect(outline).toContain('--rdk-button-bg-hover: var(--rdk-t-subtle)');
      expect(outline).not.toContain('--rdk-color-bg-hover');
    });
  });

  /*
   * A soft button used to darken by laying neutral ink over its fill: 5% of `--rdk-color-fg-default`
   * carried 29% of the chroma the hue has at that lightness (0.0225 against 0.0787 on accent), so a
   * soft accent read grey rather than deep.
   */
  describe('the soft fill', () => {
    const rule = (selector: string) => {
      const start = stylesheet.indexOf(selector);
      expect(start).toBeGreaterThan(-1);
      return stylesheet.slice(start, stylesheet.indexOf('}', start));
    };

    it('darkens through its own ramp, two steps above the fill', () => {
      const base = rule("[data-emphasis='soft']");
      expect(base).toContain('--rdk-button-ramp-top: var(--rdk-color-accent-5)');
      expect(base).toContain('linear-gradient(180deg, var(--rdk-button-ramp-top), var(--rdk-t-subtle))');
      // `--rdk-t-subtle` is step 3, so 5 → 3 is two steps in the same hue, in every tone.
      for (const tone of ['neutral', 'danger', 'success', 'warning', 'info']) {
        expect(rule(`[data-emphasis='soft'][data-tone='${tone}']`)).toContain(
          `--rdk-button-ramp-top: var(--rdk-color-${tone}-5)`,
        );
      }
    });

    it('no longer takes the neutral sheen, which is what greyed it', () => {
      render(<Button emphasis='soft'>Quiet</Button>);
      expect(screen.getByRole('button', { name: 'Quiet' })).not.toHaveAttribute('data-rdk-sheen');
      // Solid still carries the material.
      render(<Button emphasis='solid'>Loud</Button>);
      expect(screen.getByRole('button', { name: 'Loud' })).toHaveAttribute('data-rdk-sheen', 'accent');
    });
  });
});
