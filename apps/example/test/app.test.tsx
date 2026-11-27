import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App.tsx';
import { deployments } from '../src/data.ts';

describe('example console', () => {
  it('opens on the overview with charts and the team', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Apollo' })).toBeInTheDocument();
    expect(screen.getAllByText('Revenue vs costs').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Build minutes by week').length).toBeGreaterThan(0);
    expect(screen.getByText('emily.adams@example.com')).toBeInTheDocument();
    expect(screen.getAllByRole('img', { name: 'Ada Lovelace' })[0]).toHaveAttribute('src', '/avatars/p12.jpg');
  });

  it('navigates to the deployments table from the sidebar', async () => {
    render(<App />);
    const nav = within(screen.getByRole('navigation', { name: 'Console' }));
    await userEvent.click(nav.getByRole('link', { name: 'Deployments' }));
    expect(nav.getByRole('link', { name: 'Deployments' })).toHaveAttribute('aria-current', 'page');
    const table = screen.getByRole('grid', { name: 'Deployments' });
    for (const deployment of deployments) {
      expect(within(table).getByText(deployment.message)).toBeInTheDocument();
    }
    expect(screen.getByText('Showing 8 of 8 deployments')).toBeInTheDocument();
  });

  it('opens the deployment form in a modal dialog', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'New deployment' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'New deployment' })).toBeInTheDocument();
    expect(within(dialog).getByRole('textbox', { name: 'Branch' })).toHaveValue('main');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the settings form on the settings page', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('link', { name: 'Settings' }));
    expect(screen.getByRole('textbox', { name: 'Project name' })).toHaveValue('Apollo');
    expect(screen.getByRole('button', { name: 'Delete project' })).toBeInTheDocument();
  });

  it('filters the activity feed', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('link', { name: 'Activity' }));
    expect(screen.getByText(/closed the Q2 invoice/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Comments' }));
    expect(screen.queryByText(/closed the Q2 invoice/)).not.toBeInTheDocument();
    expect(screen.getByText(/approved the avatar refresh/)).toBeInTheDocument();
  });

  it('renders the component gallery with its sections and charts', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('link', { name: 'Component gallery' }));
    for (const section of ['Forms', 'Choices', 'Charts', 'Feedback', 'Overlays', 'Typography and content']) {
      expect(screen.getByRole('heading', { level: 2, name: section })).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: 'Create account' })).toBeInTheDocument();
    expect(screen.getAllByText('Show data table').length).toBeGreaterThanOrEqual(3);
  });
});
