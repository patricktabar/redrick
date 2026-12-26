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

    it('gives every tone its own pair of ramp steps, neutral included', () => {
      // Accent is the base rule; the other four override it.
      for (const tone of ['neutral', 'danger', 'success', 'warning']) {
        const body = rule(`[data-emphasis='gradient'][data-tone='${tone}']`);
        expect(body).toContain(`--rdk-color-${tone}-10`);
        expect(body).toContain(`--rdk-color-${tone}-11`);
      }
      // The base rule is the accent pair, so an unknown tone cannot borrow another component's tokens.
      const base = rule("[data-emphasis='gradient']");
      expect(base).toContain('var(--rdk-color-accent-10)');
      expect(base).toContain('var(--rdk-color-accent-11)');
    });

    it('paints one tile of the border box, so the fill cannot restart in the 1px border strip', () => {
      const base = rule("[data-emphasis='gradient']");
      expect(base).toContain('background-repeat: no-repeat');
      expect(base).toContain('background-origin: border-box');
    });

    it('survives hover: the hover rule sets a colour, not the background shorthand', () => {
      // `background:` would reset background-image and the gradient would vanish under the pointer.
      const hover = rule('.rdk-button[data-hovered]');
      expect(hover).toContain('background-color:');
      expect(hover).not.toMatch(/background:\s/);
    });
  });
});
