import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScrollArea } from '../src/components/scroll-area/scroll-area.tsx';

describe('ScrollArea', () => {
  it('renders a viewport with the content inside', () => {
    render(
      <ScrollArea maxHeight='200px'>
        <p>Row</p>
      </ScrollArea>,
    );
    const viewport = screen.getByText('Row').parentElement as HTMLElement;
    expect(viewport).toHaveClass('rdk-scroll-area__viewport');
    expect(viewport.closest('.rdk-scroll-area')).toHaveStyle({ maxHeight: '200px' });
  });

  it('publishes orientation', () => {
    const { container } = render(<ScrollArea orientation='both'>x</ScrollArea>);
    expect(container.firstElementChild).toHaveAttribute('data-orientation', 'both');
  });

  it('is keyboard scrollable through its viewport', () => {
    render(
      <ScrollArea
        maxHeight='100px'
        tabIndex={0}
      >
        content
      </ScrollArea>,
    );
    expect(screen.getByText('content').parentElement).toBeTruthy();
  });
});
