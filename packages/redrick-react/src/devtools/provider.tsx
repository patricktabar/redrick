/**
 * The provider, and the watermark it prints.
 *
 * The banner is on by default in development and silent in a production build: a developer should see
 * which version they are against without asking for it, and a shipped app should not write to a user's
 * console on its own. `banner={false}` turns it off, `banner` turns it on in a build.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { printBanner } from './banner.ts';

export interface RedrickProviderProps {
  children?: ReactNode;
  /** Print the console watermark once, on mount. On in development, off in production. */
  banner?: boolean;
}

/**
 * Whether this bundle is a development build.
 *
 * `process.env.NODE_ENV` is written as a member expression on purpose: every bundler that matters folds
 * it at build time and drops the branch, which is what keeps the artwork out of a production bundle. The
 * `typeof` guard covers a runtime with no `process` at all — a raw `<script type=module>` from a CDN —
 * where the safe answer is "development": one line in a console beats a version nobody can see.
 */
declare const process: { env?: { NODE_ENV?: string } } | undefined;

function inDevelopment(): boolean {
  return typeof process === 'undefined' || process.env?.NODE_ENV !== 'production';
}

/**
 * Prints the watermark once per mount when `banner` allows it.
 *
 * The ref, not an effect-local flag, is what makes that true: React runs an effect twice in StrictMode (mount,
 * cleanup, mount) and a flag in the closure would be re-created by the second run, printing the whole block
 * twice. A ref survives the simulated remount. Toggling `banner` off later unsubscribes the scheme listener;
 * turning it on again does not reprint — the watermark is an announcement, not a notification.
 */
export function RedrickProvider({ children, banner = inDevelopment() }: RedrickProviderProps) {
  const printed = useRef(false);

  useEffect(() => {
    if (!banner || printed.current) return;
    printed.current = true;
    return printBanner();
  }, [banner]);

  return <>{children}</>;
}
