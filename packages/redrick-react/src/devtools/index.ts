/**
 * `@patricktabar/redrick-react/devtools` — the opt-in things an app imports on purpose. Not in the barrel: an
 * app that never asks for the console watermark does not download it.
 */
export { printBanner, emojiSupported, ART, RAMP, ART_TINTS, toneIndex, type BannerOptions, type Scheme } from './banner.ts';
export { RedrickProvider, type RedrickProviderProps } from './provider.tsx';
export { highlightParts, outlineCustom } from './parts.ts';
export {
  RedrickDevTools,
  parseShortcut,
  DEVTOOLS_ROOT_ATTR,
  type RedrickDevToolsProps,
  type ShortcutChord,
} from './devtools.tsx';
export { DEFAULT_SHORTCUT } from './inspect.ts';
