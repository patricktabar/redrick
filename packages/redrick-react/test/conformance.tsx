import { render, screen } from '@testing-library/react';
import { expect } from 'vitest';
import type { ReactElement } from 'react';

export interface ConformanceOptions {
  role: string;
  name: string;
  className?: RegExp;
  extra?: (element: HTMLElement) => void;
}

/** Every family test starts here so the shared contract cannot silently rot. */
export function expectConformant(element: ReactElement, options: ConformanceOptions) {
  const { unmount } = render(element);
  const node = screen.getByRole(options.role, { name: options.name });
  expect(node.className).toMatch(options.className ?? /rdk-/);
  options.extra?.(node);
  unmount();
}
