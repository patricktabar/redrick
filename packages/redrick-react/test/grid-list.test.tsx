import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { GridList } from '../src/components/grid-list/grid-list.tsx';

describe('GridList', () => {
  it('renders a labelled grid of items', () => {
    render(
      <GridList.Root aria-label='Projects'>
        <GridList.Item id='1'>Apollo</GridList.Item>
        <GridList.Item id='2'>Borealis</GridList.Item>
      </GridList.Root>,
    );
    expect(screen.getByRole('grid', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(2);
  });

  it('selects an item on click', async () => {
    render(
      <GridList.Root
        aria-label='Projects'
        selectionMode='single'
      >
        <GridList.Item id='1'>Apollo</GridList.Item>
      </GridList.Root>,
    );
    const item = screen.getByRole('row');
    await userEvent.click(item);
    expect(item).toHaveAttribute('aria-selected', 'true');
  });
});
