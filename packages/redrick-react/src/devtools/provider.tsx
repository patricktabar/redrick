/**
 * The provider, and the watermark it prints.
 *
 * The banner prints by default: the version should be visible without asking for it. `hideBanner` is the
 * opt-out, written where an app decides it does not want the block — in a test runner, or in a product
 * that would rather not write to its users' consoles.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { printBanner } from './banner.ts';

export interface RedrickProviderProps {
  children?: ReactNode;
  /** Pass `true` to keep the console watermark out. Visible by default. */
  hideBanner?: boolean;
}

/**
 * Prints the watermark once per mount, unless `hideBanner` says otherwise.
 *
 * The ref, not an effect-local flag, is what makes that true: React runs an effect twice in StrictMode (mount,
 * cleanup, mount) and a flag in the closure would be re-created by the second run, printing the whole block
 * twice. A ref survives the simulated remount. Toggling `banner` off later unsubscribes the scheme listener;
 * turning it on again does not reprint — the watermark is an announcement, not a notification.
 */
export function RedrickProvider({ children, hideBanner = false }: RedrickProviderProps) {
  const printed = useRef(false);

  useEffect(() => {
    if (hideBanner || printed.current) return;
    printed.current = true;
    return printBanner();
  }, [hideBanner]);

  return <>{children}</>;
}
