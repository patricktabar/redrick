import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { APP_SHELL_NARROW_AT, AppShell } from '../src/components/app-shell/app-shell.tsx';
import { Sidebar } from '../src/components/sidebar/sidebar.tsx';

const shell = () => (
  <AppShell.Root>
    <Sidebar.Root>
      <Sidebar.Section label='Workspace'>
        <Sidebar.Item
          href='/deploys'
          label='Deploys'
        />
      </Sidebar.Section>
    </Sidebar.Root>
    <AppShell.Header>
      <h1>Deployments</h1>
    </AppShell.Header>
    <AppShell.Content>Content</AppShell.Content>
  </AppShell.Root>
);

const css = readFileSync(join(process.cwd(), 'src/components/app-shell/app-shell.css'), 'utf8');

describe('AppShell', () => {
  it('renders the rail, the header and the content as landmarks', () => {
    render(shell());
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Content');
    expect(screen.getByRole('heading', { level: 1, name: 'Deployments' })).toBeInTheDocument();
  });

  it('is a container, so the breakpoint is the shell and not the viewport', () => {
    expect(css).toMatch(/container-type:\s*inline-size/);
    expect(css).toMatch(/container-name:\s*rdk-shell/);
    expect(css).not.toMatch(/@media[^{]*max-width/);
  });

  it('keeps the stylesheet breakpoint in step with the exported constant', () => {
    const match = css.match(/@container rdk-shell \(max-width: (\d+)px\)/);
    expect(match).not.toBeNull();
    // `max-width: 719px` is "below 720", which is what the constant promises.
    expect(Number(match?.[1]) + 1).toBe(APP_SHELL_NARROW_AT);
  });
});
