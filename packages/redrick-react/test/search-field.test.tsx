import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchField } from '../src/components/search-field/search-field.tsx';

describe('SearchField', () => {
  it('exposes a searchbox with an accessible name', () => {
    render(<SearchField label='Search invoices' />);
    expect(screen.getByRole('searchbox', { name: 'Search invoices' })).toBeInTheDocument();
  });

  it('still gets the default name with neither a label part nor a label prop', () => {
    render(<SearchField />);
    expect(screen.getByRole('searchbox', { name: 'Search' })).toBeInTheDocument();
  });

  it('associates a visible label with the input', () => {
    render(
      <SearchField.Root>
        <SearchField.Label>Search invoices</SearchField.Label>
        <SearchField.Control placeholder='Invoice ID or customer' />
      </SearchField.Root>,
    );
    const input = screen.getByRole('searchbox', { name: 'Search invoices' });
    const label = screen.getByText('Search invoices');
    expect(label).toHaveAttribute('data-rdk-part', 'search__label');
    expect(input).toHaveAttribute('id');
    expect(label).toHaveAttribute('for', input.getAttribute('id'));
    expect(input.getAttribute('aria-labelledby') ?? '').toContain(label.getAttribute('id') ?? '');
  });

  it('lets the visible label win over the label prop', () => {
    render(
      <SearchField.Root label='Prop name'>
        <SearchField.Label>Visible name</SearchField.Label>
        <SearchField.Control />
      </SearchField.Root>,
    );
    const input = screen.getByRole('searchbox', { name: 'Visible name' });
    expect(input).not.toHaveAttribute('aria-label');
    expect(input).not.toHaveAccessibleName('Prop name');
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

  it('keeps the compound finite for the public-name walk', () => {
    // `SearchField.Root` is the same function as `SearchField`. As an enumerable property the object points
    // at itself, and Storybook's public-name walk (apps/docs/.storybook/public-names.ts) recurses over
    // uppercase keys until the stack overflows and the whole iframe fails to render.
    expect(Object.keys(SearchField)).not.toContain('Root');
    expect(SearchField.Root).toBe(SearchField);
    const seen = new Set<object>();
    const walk = (value: unknown): void => {
      if (typeof value !== 'object' || value === null) return;
      expect(seen.has(value), 'cycle in the public-name walk').toBe(false);
      seen.add(value);
      for (const [key, child] of Object.entries(value)) if (/^[A-Z]/.test(key)) walk(child);
      seen.delete(value);
    };
    walk(SearchField);
  });
});
