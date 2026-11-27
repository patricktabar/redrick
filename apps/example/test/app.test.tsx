import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App.tsx';
import { deployments } from '../src/data.ts';

describe('example console', () => {
  it('renders the project page with its deployments', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Apollo' })).toBeInTheDocument();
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

  it('switches between the deployments and settings panels', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('tab', { name: 'Settings' }));
    expect(screen.getByRole('textbox', { name: 'Project name' })).toHaveValue('Apollo');
    expect(screen.getByRole('button', { name: 'Delete project' })).toBeInTheDocument();
  });

  it('renders the component gallery with its sections and charts', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('radio', { name: 'Gallery' }));
    for (const section of ['Forms', 'Choices', 'Charts', 'Feedback', 'Overlays', 'Typography and content']) {
      expect(screen.getByRole('heading', { level: 2, name: section })).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: 'Create account' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Full name' })).toBeInTheDocument();
    expect(screen.getAllByText('Show data table').length).toBeGreaterThanOrEqual(3);
  });
});
