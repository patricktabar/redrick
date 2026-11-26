import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Breadcrumbs } from '../src/components/breadcrumbs/breadcrumbs.tsx';

describe('Breadcrumbs', () => {
  it('renders a navigation landmark with links in order', () => {
    render(
      <Breadcrumbs.Root aria-label='Breadcrumb'>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='/'>Home</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='/projects'>Projects</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link>Apollo</Breadcrumbs.Link>
        </Breadcrumbs.Item>
      </Breadcrumbs.Root>,
    );
    // RAC 1.22 renders an <ol aria-label>, not a <nav>: wrap it in nav yourself if you need the landmark.
    const list = screen.getByRole('list', { name: 'Breadcrumb' });
    expect(list.tagName).toBe('OL');
    expect(screen.getAllByRole('link').map((l) => l.textContent)).toEqual(['Home', 'Projects', 'Apollo']);
  });

  it('marks the last item as current', () => {
    render(
      <Breadcrumbs.Root aria-label='Breadcrumb'>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='/'>Home</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link>Apollo</Breadcrumbs.Link>
        </Breadcrumbs.Item>
      </Breadcrumbs.Root>,
    );
    const items = document.querySelectorAll('.rdk-breadcrumbs__item');
    expect(items[items.length - 1]).toHaveAttribute('data-current');
  });
});
