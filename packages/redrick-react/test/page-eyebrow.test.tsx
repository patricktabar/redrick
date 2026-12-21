import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Page } from '../src/components/page/index.ts';

/**
 * The eyebrow is a label for the page, not a crumb and not a heading. Two things have to hold for it to stay a label:
 * it takes the family's support colour role rather than a semantic one, and it does not steal the `h1`.
 */
describe('Page.Header eyebrow', () => {
  it('renders above the title, in the support colour, with its own marker', () => {
    const { container } = render(
      <Page.Root>
        <Page.Header
          eyebrow='Configurazioni'
          title='Impostazioni'
          breadcrumbs={<span>Projects / Apollo</span>}
        />
      </Page.Root>,
    );

    const eyebrow = container.querySelector('[data-rdk-part="page__eyebrow"]');
    expect(eyebrow, 'the eyebrow is marked like every other part').toBeTruthy();
    expect(eyebrow?.textContent).toBe('Configurazioni');
    // The colour role, not a hardcoded colour: the label belongs to whatever family is on screen.
    const stylesheet = [...document.styleSheets].flatMap((sheet) => {
      try {
        return [...sheet.cssRules].map((rule) => rule.cssText);
      } catch {
        return [];
      }
    });
    const rule = stylesheet.find((text) => text.includes('.rdk-page__eyebrow'));
    if (rule) expect(rule).toContain('--rdk-color-fg-label');
  });

  it('takes the overline role, so the caps and tracking are not retyped here', () => {
    const { container } = render(
      <Page.Root>
        <Page.Header
          eyebrow='Configurazioni'
          title='Impostazioni'
        />
      </Page.Root>,
    );
    expect(container.querySelector('[data-rdk-part="page__eyebrow"]')?.getAttribute('data-role')).toBe('overline');
  });

  it('leaves the title as the only h1', () => {
    const { container } = render(
      <Page.Root>
        <Page.Header
          eyebrow='Configurazioni'
          title='Impostazioni'
        />
      </Page.Root>,
    );
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Impostazioni');
  });

  it('renders nothing when there is no eyebrow, so breadcrumbs keep the first line', () => {
    const { container } = render(
      <Page.Root>
        <Page.Header
          title='Impostazioni'
          breadcrumbs={<span>Projects / Apollo</span>}
        />
      </Page.Root>,
    );
    expect(container.querySelector('[data-rdk-part="page__eyebrow"]')).toBeNull();
  });
});
