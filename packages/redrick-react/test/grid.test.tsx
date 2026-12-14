import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Grid } from '../src/components/grid/index.ts';

const style = (element: HTMLElement) => element.style.getPropertyValue('--rdk-grid-min');

describe('Grid', () => {
  it('fits columns by a minimum width', () => {
    render(<Grid minColumn='280px' data-testid='grid' />);
    const grid = screen.getByTestId('grid');
    expect(style(grid)).toBe('280px');
    expect(grid).toHaveAttribute('data-gap', 'md');
  });

  it('takes the gap from the scale', () => {
    render(<Grid gap='xl' data-testid='grid' />);
    expect(screen.getByTestId('grid')).toHaveAttribute('data-gap', 'xl');
  });

  it('an exact count wins over the minimum', () => {
    render(<Grid columns={4} data-testid='grid' />);
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveAttribute('data-fixed');
    expect(grid.style.getPropertyValue('--rdk-grid-columns')).toBe('4');
  });

  it('caps the count without fixing it', () => {
    render(<Grid maxColumns={3} data-testid='grid' />);
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveAttribute('data-capped');
    expect(grid).not.toHaveAttribute('data-fixed');
    expect(grid.style.getPropertyValue('--rdk-grid-max')).toBe('3');
  });

  it('keeps children in the order they were written', () => {
    render(
      <Grid data-testid='grid'>
        <span>one</span>
        <span>two</span>
        <span>three</span>
      </Grid>,
    );
    expect(screen.getByTestId('grid').textContent).toBe('onetwothree');
  });
});
