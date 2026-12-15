import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination, paginationRange } from '../src/components/pagination/pagination.tsx';
import { expectConformant } from './conformance.tsx';

const pageButtons = () =>
  screen
    .getAllByRole('button', { name: /^Page \d+$/ })
    .map((button) => button.getAttribute('aria-label')?.replace('Page ', ''));

describe('paginationRange', () => {
  it('draws a single page when there is one', () => {
    expect(paginationRange(1, 1)).toEqual([1]);
  });

  it('draws every page when the set fits', () => {
    expect(paginationRange(2, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginationRange(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('puts one gap on each side of the window', () => {
    expect(paginationRange(9, 20)).toEqual([1, 'gap-start', 8, 9, 10, 'gap-end', 20]);
  });

  it('keeps the window against the ends and never hides two neighbours', () => {
    expect(paginationRange(1, 20)).toEqual([1, 2, 3, 'gap-end', 20]);
    expect(paginationRange(2, 20)).toEqual([1, 2, 3, 'gap-end', 20]);
    expect(paginationRange(19, 20)).toEqual([1, 'gap-start', 18, 19, 20]);
    expect(paginationRange(20, 20)).toEqual([1, 'gap-start', 18, 19, 20]);
  });

  it('honours siblingCount', () => {
    expect(paginationRange(10, 30, 2)).toEqual([1, 'gap-start', 8, 9, 10, 11, 12, 'gap-end', 30]);
    expect(paginationRange(10, 30, 0)).toEqual([1, 'gap-start', 10, 'gap-end', 30]);
  });

  it('clamps a page outside the range instead of drawing nothing', () => {
    expect(paginationRange(0, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginationRange(99, 5)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('Pagination', () => {
  it('meets the shared contract: a labelled nav landmark', () => {
    expectConformant(<Pagination.Root pageCount={5} />, {
      role: 'navigation',
      name: 'Pagination',
      className: /rdk-pagination/,
    });
  });

  it('renders no arrows and no ellipsis when there is one page', () => {
    render(<Pagination.Root pageCount={1} />);
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(pageButtons()).toEqual(['1']);
    expect(screen.queryByRole('button', { name: /^Previous page/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Next page/ })).not.toBeInTheDocument();
    expect(screen.queryByText('…')).not.toBeInTheDocument();
  });

  it('renders every number when the set fits', () => {
    render(
      <Pagination.Root
        page={2}
        pageCount={5}
      />,
    );
    expect(pageButtons()).toEqual(['1', '2', '3', '4', '5']);
    expect(screen.queryByText('…')).not.toBeInTheDocument();
  });

  it('renders the ellipsis form and marks the current page', () => {
    render(
      <Pagination.Root
        page={9}
        pageCount={20}
      />,
    );
    expect(pageButtons()).toEqual(['1', '8', '9', '10', '20']);
    expect(screen.getAllByText('…')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Page 9' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Page 8' })).not.toHaveAttribute('aria-current');
  });

  it('hides the ellipsis from the accessibility tree and the tab order', () => {
    render(
      <Pagination.Root
        page={9}
        pageCount={20}
      />,
    );
    for (const ellipsis of screen.getAllByText('…')) {
      expect(ellipsis).toHaveAttribute('aria-hidden', 'true');
      expect(ellipsis).toHaveAttribute('tabindex', '-1');
    }
  });

  it('names the arrows after the page they lead to', () => {
    render(
      <Pagination.Root
        page={3}
        pageCount={20}
      />,
    );
    expect(screen.getByRole('button', { name: 'Previous page, 2' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next page, 4' })).toBeEnabled();
  });

  it('disables the arrow that has nowhere to go', () => {
    render(
      <Pagination.Root
        page={1}
        pageCount={20}
      />,
    );
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page, 2' })).toBeEnabled();
  });

  it('calls onPageChange with the number and the arrows', async () => {
    const onPageChange = vi.fn();
    render(
      <Pagination.Root
        page={3}
        pageCount={5}
        onPageChange={onPageChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Page 4' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next page, 4' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous page, 2' }));
    expect(onPageChange.mock.calls.map(([page]) => page)).toEqual([4, 4, 2]);
  });

  it('clamps the goto field to the first and last page', async () => {
    const onPageChange = vi.fn();
    render(
      <Pagination.Root
        page={5}
        pageCount={20}
        onPageChange={onPageChange}
      />,
    );
    await userEvent.clear(screen.getByLabelText('Go to page'));
    await userEvent.type(screen.getByLabelText('Go to page'), '999{Enter}');
    expect(onPageChange).toHaveBeenLastCalledWith(20);

    await userEvent.clear(screen.getByLabelText('Go to page'));
    await userEvent.type(screen.getByLabelText('Go to page'), '0{Enter}');
    expect(onPageChange).toHaveBeenLastCalledWith(1);
  });

  it('states the range once, from the page and the page size', () => {
    render(
      <Pagination.Root
        page={2}
        pageCount={16}
        pageSize={20}
        total={312}
      />,
    );
    expect(screen.getByText('Showing 21–40 of 312')).toBeInTheDocument();
  });

  it('offers the page-size selector only when the caller can act on it', () => {
    const { unmount } = render(
      <Pagination.Root
        pageCount={10}
        pageSize={20}
        onPageSizeChange={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: /Rows per page/i })).toBeInTheDocument();
    unmount();

    render(<Pagination.Root pageCount={10} />);
    expect(screen.queryByRole('button', { name: /Rows per page/i })).not.toBeInTheDocument();
  });

  it('renders anchors when the caller maps a page to a URL', () => {
    render(
      <Pagination.Root
        page={2}
        pageCount={3}
        hrefForPage={(page) => `/invoices?page=${page}`}
      />,
    );
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/invoices?page=1',
      '/invoices?page=1',
      '/invoices?page=2',
      '/invoices?page=3',
      '/invoices?page=3',
    ]);
    expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute('href', '/invoices?page=2');
    expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  });

  it('collapses to a summary in the compact form', () => {
    render(
      <Pagination.Root
        page={4}
        pageCount={16}
        compact
      />,
    );
    expect(screen.getByText('Page 4 of 16')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Page \d+$/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous page, 3' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page, 5' })).toBeInTheDocument();
  });

  it('moves on its own when uncontrolled, from defaultPage', async () => {
    render(
      <Pagination.Root
        defaultPage={2}
        pageCount={5}
      />,
    );
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(screen.getByRole('button', { name: 'Page 4' }));
    expect(screen.getByRole('button', { name: 'Page 4' })).toHaveAttribute('aria-current', 'page');
  });
});
