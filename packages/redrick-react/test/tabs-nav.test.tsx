import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NavTabs } from '../src/components/tabs-nav/index.ts';

const tabsCss = readFileSync(join(process.cwd(), 'src/components/tabs/tabs.css'), 'utf8');
const navCss = readFileSync(join(process.cwd(), 'src/components/tabs-nav/tabs-nav.css'), 'utf8');

const withStylesheet = () => {
  const style = document.createElement('style');
  style.dataset.rdkTabsNavTest = 'true';
  style.textContent = tabsCss;
  document.head.append(style);
};

afterEach(() => {
  document.querySelectorAll('style[data-rdk-tabs-nav-test]').forEach((node) => node.remove());
});

const renderNav = () =>
  render(
    <NavTabs.Root aria-label='Stato'>
      <NavTabs.Link
        href='/jobs'
        current
      >
        Attive
      </NavTabs.Link>
      <NavTabs.Link href='/jobs?stato=storico'>Storicizzate</NavTabs.Link>
    </NavTabs.Root>,
  );

describe('NavTabs', () => {
  it('renders a nav landmark with a real anchor per tab', () => {
    const { container } = renderNav();
    expect(screen.getByRole('navigation', { name: 'Stato' })).toBeInTheDocument();
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/jobs', '/jobs?stato=storico']);
    expect(links[0]).toHaveAttribute('aria-current', 'page');
    expect(links[1]).not.toHaveAttribute('aria-current');
    expect(container.querySelectorAll('[role="tab"], [aria-controls]')).toHaveLength(0);
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  });

  it('accepts aria-current directly, for a consumer that computes it itself', () => {
    render(
      <NavTabs.Root aria-label='Settings'>
        <NavTabs.Link
          href='/settings/profile'
          aria-current='page'
        >
          Profile
        </NavTabs.Link>
      </NavTabs.Root>,
    );
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('aria-current', 'page');
  });

  it('draws the active underline from CSS on [aria-current="page"]', () => {
    const rule = /\.rdk-tabs__tab\[aria-current='page'\]\s*\{([^}]*)\}/.exec(tabsCss)?.[1] ?? '';
    expect(rule).toMatch(/box-shadow:\s*inset 0 -2px 0 0 var\(--rdk-tabs-indicator/);
    expect(navCss).toContain("@import '../tabs/tabs.css'");
  });

  it('paints the underline on the current link and not on the others', () => {
    withStylesheet();
    renderNav();
    const current = screen.getByRole('link', { name: 'Attive' });
    const other = screen.getByRole('link', { name: 'Storicizzate' });
    expect(getComputedStyle(current).boxShadow).toMatch(/inset/);
    expect(getComputedStyle(other).boxShadow).not.toMatch(/inset/);
    expect(getComputedStyle(current).textDecoration).not.toContain('underline');
    expect(getComputedStyle(other).textDecoration).not.toContain('underline');
  });
});
