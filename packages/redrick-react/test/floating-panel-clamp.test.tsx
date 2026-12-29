import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FloatingPanel } from '../src/components/floating-panel/floating-panel.tsx';

const originalWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth');
const originalHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight');

afterEach(() => {
  vi.restoreAllMocks();
  if (originalWidth) Object.defineProperty(window, 'innerWidth', originalWidth);
  if (originalHeight) Object.defineProperty(window, 'innerHeight', originalHeight);
});

const box = (width: number, height: number): DOMRect =>
  ({
    width,
    height,
    top: 0,
    left: 0,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  }) as DOMRect;

function mockLayout(width = 300, height = 200, header = 44, viewport = { width: 1000, height: 600 }) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: viewport.width });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: viewport.height });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (this.classList.contains('rdk-floating-panel__header')) return box(width, header);
    if (this.classList.contains('rdk-floating-panel')) return box(width, height);
    return box(0, 0);
  });
}

describe('FloatingPanel keeps its header reachable', () => {
  it('lets the panel hang past left/right by 100px but keeps the header inside top/bottom', () => {
    mockLayout();
    render(
      <FloatingPanel
        title='Panel'
        defaultPosition={{ x: 100, y: 100 }}
      >
        body
      </FloatingPanel>,
    );
    const header = screen.getByRole('group', { name: 'Move panel' });
    const panel = screen.getByRole('dialog', { name: 'Panel' });

    // Right: x = inset from the right edge, so ArrowRight decreases it; the panel stops 100px past the edge.
    for (let index = 0; index < 40; index += 1) fireEvent.keyDown(header, { key: 'ArrowRight' });
    expect(panel.style.insetInlineEnd).toBe('-100px');

    // Left: maxX = viewportWidth - width + threshold = 1000 - 300 + 100.
    for (let index = 0; index < 120; index += 1) fireEvent.keyDown(header, { key: 'ArrowLeft' });
    expect(panel.style.insetInlineEnd).toBe('800px');

    // Up: maxY = viewportHeight - height = 400, so the header sits at the top of the window.
    for (let index = 0; index < 120; index += 1) fireEvent.keyDown(header, { key: 'ArrowUp' });
    expect(panel.style.insetBlockEnd).toBe('400px');

    // Down: minY = headerHeight - height = -156 — the body hangs below, the header stays on screen.
    for (let index = 0; index < 120; index += 1) fireEvent.keyDown(header, { key: 'ArrowDown' });
    expect(panel.style.insetBlockEnd).toBe('-156px');
  });

  it('honours a custom edgeThreshold', () => {
    mockLayout();
    render(
      <FloatingPanel
        title='Panel'
        defaultPosition={{ x: 100, y: 100 }}
        edgeThreshold={40}
      >
        body
      </FloatingPanel>,
    );
    const header = screen.getByRole('group', { name: 'Move panel' });
    const panel = screen.getByRole('dialog', { name: 'Panel' });
    for (let index = 0; index < 40; index += 1) fireEvent.keyDown(header, { key: 'ArrowRight' });
    expect(panel.style.insetInlineEnd).toBe('-40px');
  });
});
