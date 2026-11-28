import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App.tsx';

/**
 * axe in jsdom, not a browser: colour contrast cannot be computed without layout, so that rule is off
 * here and checked in the browser sweep instead. Everything structural — roles, names, landmarks,
 * duplicate ids, form wiring — is covered on every page.
 */
const audit = async () =>
  axe.run(document.documentElement, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'],
    rules: { 'color-contrast': { enabled: false } },
  });

const summarise = (result: axe.AxeResults) =>
  result.violations.map((violation) => `${violation.id} (${violation.nodes.length})`);

// jsdom ships neither a title nor a lang; the real page gets both from index.html (asserted in html.test.ts).
beforeEach(() => {
  document.title = 'Redrick console';
  document.documentElement.lang = 'en';
});

describe('accessibility of the example screens', () => {
  it('overview has no structural violations', async () => {
    render(<App />);
    expect(summarise(await audit())).toEqual([]);
  });

  it('every page in the rail is clean', async () => {
    render(<App />);
    for (const page of ['Deployments', 'Activity', 'Domains', 'Settings', 'Component gallery']) {
      await userEvent.click(screen.getByRole('link', { name: page }));
      const violations = summarise(await audit());
      expect(violations, `${page}: ${violations.join(', ')}`).toEqual([]);
    }
  }, 60_000);
});
