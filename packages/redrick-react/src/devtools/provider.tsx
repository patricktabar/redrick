/**
 * The opt-in wrapper. `banner` is off by default: importing this module, or rendering the provider without the
 * prop, writes nothing to the console.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { printBanner } from './banner.ts';

export interface RedrickProviderProps {
  children?: ReactNode;
  /** Print the console watermark once, on mount. Off by default. */
  banner?: boolean;
}

/**
 * Prints the watermark once per mount when `banner` is set.
 *
 * The ref, not an effect-local flag, is what makes that true: React runs an effect twice in StrictMode (mount,
 * cleanup, mount) and a flag in the closure would be re-created by the second run, printing the whole block
 * twice. A ref survives the simulated remount. Toggling `banner` off later unsubscribes the scheme listener;
 * turning it on again does not reprint — the watermark is an announcement, not a notification.
 */
export function RedrickProvider({ children, banner = false }: RedrickProviderProps) {
  const printed = useRef(false);

  useEffect(() => {
    if (!banner || printed.current) return;
    printed.current = true;
    return printBanner();
  }, [banner]);

  return <>{children}</>;
}
