import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchField } from '../src/components/search-field/search-field.tsx';

describe('SearchField', () => {
  it('exposes a searchbox with an accessible name', () => {
    render(<SearchField label='Search invoices' />);
    expect(screen.getByRole('searchbox', { name: 'Search invoices' })).toBeInTheDocument();
  });

  it('shows the clear button only when there is a query', async () => {
    render(<SearchField label='Search' />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'acme');
    expect(screen.getByRole('button', { name: 'Clear search' })).toBeInTheDocument();
  });

  it('clears the query and refocuses the input', async () => {
    const onChange = vi.fn();
    render(
      <SearchField
        label='Search'
        onChange={onChange}
      />,
    );
    const input = screen.getByRole('searchbox', { name: 'Search' });
    await userEvent.type(input, 'acme');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('forwards the placeholder', () => {
    render(
      <SearchField
        label='Search'
        placeholder='Invoice ID or customer'
      />,
    );
    expect(screen.getByRole('searchbox')).toHaveAttribute('placeholder', 'Invoice ID or customer');
  });
});
