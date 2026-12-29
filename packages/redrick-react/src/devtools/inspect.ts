/**
 * Reading a Redrick element for the DevTools inspector.
 *
 * Everything here is a pure function over a DOM element and a computed style: the component reads tokens from the
 * CSS custom properties the element resolves to, compares each inspected property with the token it maps to, and
 * counts what was set from outside (inline style or a non-`rdk-` class). No React, no state, so the score and the
 * component name are testable in jsdom.
 */

/** The properties the Tokens tab inspects, in the order it shows them. */
export const INSPECTED_PROPERTIES = [
  'height',
  'padding-inline',
  'background-color',
  'border-radius',
  'border-color',
  'color',
  'font-size',
  'font-weight',
  'letter-spacing',
] as const;

export type InspectedProperty = (typeof INSPECTED_PROPERTIES)[number];

export type OverrideSource = 'default' | 'STYLE' | 'CLASS';

export interface TokenRow {
  property: string;
  token: string;
  value: string;
  source: OverrideSource;
  ok: boolean;
}

export interface StateRow {
  attribute: string;
  value: string;
  on: string;
  ok: boolean;
}

export interface BoxRow {
  measure: string;
  value: string;
  token: string;
}

export interface A11yRow {
  check: string;
  value: string;
  result: string;
  tone: 'success' | 'warning' | 'danger' | 'neutral';
}

export interface AlignmentScore {
  total: number;
  ok: number;
  overridden: number;
  /** 0–100, rounded. 100 only when nothing is overridden. */
  percent: number;
  tone: 'success' | 'warning' | 'danger';
}

export interface ContrastResult {
  ratio: number | null;
  level: 'AAA' | 'AA' | 'AA Large' | 'Fail' | 'N/A';
  tone: 'success' | 'warning' | 'danger' | 'neutral';
  fontSize: number;
}

/**
 * The alignment percentage: `100 × OK / total` (equivalently `100 − overridden%`). A row is OK when its value comes
 * from the component's own token/default rule; it is overridden when an inline style or a non-`rdk-` class sets it.
 * Tones: 100 success, 50–99 warning, below 50 danger.
 */
export function alignmentScore(rows: readonly { ok: boolean }[]): AlignmentScore {
  const total = rows.length;
  const ok = rows.filter((row) => row.ok).length;
  const percent = total === 0 ? 100 : Math.round((100 * ok) / total);
  const tone: AlignmentScore['tone'] = percent === 100 ? 'success' : percent < 50 ? 'danger' : 'warning';
  return { total, ok, overridden: total - ok, percent, tone };
}

/** The component name from a root part: `rdk-date-range-picker` → `DateRangePicker`. */
export function componentName(part: string): string {
  const name = part.replace(/^rdk-/, '');
  if (!name) return '';
  return name
    .split('-')
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join('');
}

/** The closest marked part, then the topmost ancestor whose part value has no `__` — the component root. */
export function componentRoot(element: Element): Element | null {
  const part = element.closest('[data-rdk-part]');
  if (!part) return null;
  let root: Element = part;
  for (let current: Element | null = part; current; current = current.parentElement) {
    const marked = current.closest('[data-rdk-part]');
    if (!marked) break;
    const value = marked.getAttribute('data-rdk-part') ?? '';
    if (value && !value.includes('__')) root = marked;
  }
  return root;
}

/** The `<Select>`-style name for an element, or an empty string when it is not inside a Redrick component. */
export function componentLabel(element: Element): string {
  const root = componentRoot(element);
  return root ? componentName(root.getAttribute('data-rdk-part') ?? '') : '';
}

const TEXT_HOLDERS = new Set(['SPAN', 'LABEL', 'STRONG', 'EM', 'B', 'I', 'SMALL', 'CODE', 'SVG']);

/**
 * The part the inspector should read for an element under the pointer. A marked text-holder (the label span inside
 * a button, the value span inside a select trigger) climbs to its nearest marked ancestor, so the ring lands on the
 * control and an inline style on the control is seen; a marked interactive element or a root part stays put.
 */
export function inspectTarget(element: Element): Element | null {
  const first = element.closest('[data-rdk-part]');
  if (!first) return null;
  let part: Element = first;
  for (;;) {
    const value = part.getAttribute('data-rdk-part') ?? '';
    if (!value.includes('__')) return part; // the component root
    const parentPart = part.parentElement?.closest('[data-rdk-part]') ?? null;
    if (!parentPart) return part;
    if (!TEXT_HOLDERS.has(part.tagName)) return part;
    part = parentPart;
  }
}

/** `button.rdk-select__trigger` — the tag and its first Redrick class, for the identity tile. */
export function tagLabel(element: Element): string {
  const tag = element.tagName.toLowerCase();
  const rdkClass = [...element.classList].find((name) => name.startsWith('rdk-'));
  return rdkClass ? `${tag}.${rdkClass}` : tag;
}

const normalizeValue = (value: string): string => value.replace(/\s+/g, ' ').trim().toLowerCase();

let probe: HTMLElement | null = null;

/**
 * A comparable form of a CSS value: colours resolve to the computed colour string (so `#f1eeed` and
 * `rgb(241, 238, 237)` match), lengths resolve to pixels (`0.75rem` and `12px` match), the rest is normalised text.
 */
export function canonicalValue(value: string): string {
  const raw = value.trim();
  if (!raw) return '';
  if (typeof document !== 'undefined') {
    if (!probe) {
      probe = document.createElement('div');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
      document.body.append(probe);
    }
    probe.style.color = '';
    probe.style.color = raw;
    if (probe.style.color) {
      const color = getComputedStyle(probe).color;
      if (color) return normalizeValue(color);
    }
    if (/^-?[\d.]+(px|rem|em)$/.test(raw)) {
      probe.style.width = '';
      probe.style.width = raw;
      const width = getComputedStyle(probe).width;
      if (width && width !== 'auto') return normalizeValue(width);
    }
  }
  return normalizeValue(raw);
}

const escapeId = (id: string): string =>
  typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(id) : id.replace(/"/g, '\\"');

/** Preferred token name fragments per property, so a colour maps to the bg token rather than the first match. */
const TOKEN_HINTS: Record<string, string[]> = {
  'background-color': ['bg-', 'background'],
  'border-color': ['border-'],
  'border-radius': ['radius'],
  color: ['fg-'],
  'font-size': ['font-size'],
  'font-weight': ['font-weight'],
  'letter-spacing': ['letter-spacing'],
  height: ['control-height', 'space'],
  'padding-inline': ['space'],
};

/** The probe property each inspected property can be resolved through (var() + calc() evaluated by the engine). */
const PROBE_PROPERTIES: Record<string, keyof CSSStyleDeclaration> = {
  height: 'height',
  width: 'width',
  'padding-inline': 'paddingInline',
  'background-color': 'backgroundColor',
  'border-color': 'borderColor',
  'border-radius': 'borderRadius',
  color: 'color',
  'font-size': 'fontSize',
  'font-weight': 'fontWeight',
  'letter-spacing': 'letterSpacing',
  'line-height': 'lineHeight',
  gap: 'gap',
};

/** Test helper: remove the hidden probe element the resolvers use. */
export function resetInspectProbe(): void {
  probe?.remove();
  probe = null;
}

const ensureProbe = (): HTMLElement | null => {
  if (typeof document === 'undefined') return null;
  if (!probe) {
    probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
    document.body.append(probe);
  }
  return probe;
};

/** Resolve `var(--name)` on a property the way the element would compute it, with var() and calc() evaluated. */
function resolveToken(name: string, property: string): string | null {
  const node = ensureProbe();
  const key = PROBE_PROPERTIES[property];
  if (!node || !key) return null;
  const style = node.style as unknown as Record<string, string>;
  style[key as string] = '';
  const before = String(getComputedStyle(node)[key]);
  style[key as string] = `var(${name})`;
  const value = String(getComputedStyle(node)[key]);
  style[key as string] = '';
  // An engine that does not resolve var() on computed styles (jsdom) returns the initial value unchanged.
  if (!value || value === before) return null;
  return value;
}

/**
 * Every `--rdk-*` token whose value, used on this property, equals `value`; the property's hint wins, then the
 * shortest name (the base token rather than a derived one).
 */
export function tokenForValue(
  value: string,
  property: string,
  tokens: ReadonlyMap<string, string>,
): string | null {
  const wanted = canonicalValue(value);
  if (!wanted) return null;
  const names = [...tokens.keys()].sort((a, b) => a.length - b.length || a.localeCompare(b));
  const hints = TOKEN_HINTS[property] ?? [];
  const matches = (candidate: string) => {
    const resolved = resolveToken(candidate, property) ?? tokens.get(candidate) ?? null;
    return resolved != null && canonicalValue(resolved) === wanted;
  };
  for (const hint of hints) {
    const preferred = names.filter((name) => name.includes(hint)).find(matches);
    if (preferred) return preferred;
  }
  return names.find(matches) ?? null;
}

/**
 * Resolved `--rdk-*` values on an element. The names come from the stylesheets plus the element's own inline custom
 * properties; each value is read from the computed style, so `var()` chains and scheme overrides are already applied.
 */
export function readTokens(element: Element, prefix = '--rdk-'): Map<string, string> {
  const names = new Set<string>();
  const inline = (element as HTMLElement).style;
  const addStyle = (style: CSSStyleDeclaration | undefined) => {
    if (!style) return;
    for (let index = 0; index < style.length; index += 1) {
      const name = style.item(index);
      if (name.startsWith(prefix)) names.add(name);
    }
  };
  addStyle(inline);
  addStyle((element.parentElement as HTMLElement | null)?.style);
  const walk = (rules: CSSRuleList) => {
    for (const rule of rules) {
      const style = (rule as CSSStyleRule).style;
      if (style) addStyle(style);
      const nested = (rule as CSSGroupingRule).cssRules;
      if (nested) walk(nested);
    }
  };
  if (typeof document !== 'undefined') {
    for (const sheet of document.styleSheets) {
      try {
        walk(sheet.cssRules);
      } catch {
        // Cross-origin sheet: not ours to read.
      }
    }
  }
  const computed = typeof getComputedStyle === 'function' ? getComputedStyle(element) : null;
  const tokens = new Map<string, string>();
  for (const name of names) {
    const value = computed?.getPropertyValue(name)?.trim() || inline.getPropertyValue(name).trim();
    tokens.set(name, value);
  }
  return tokens;
}

/** The Tokens tab rows: property, mapped token, resolved value and where an override came from. */
export function readTokenRows(element: Element, prefix = '--rdk-'): TokenRow[] {
  const style = getComputedStyle(element);
  const tokens = readTokens(element, prefix);
  const externalClasses = [...element.classList].filter((name) => !name.startsWith('rdk-'));
  const inlineStyle = (element as HTMLElement).style;
  return INSPECTED_PROPERTIES.map((property) => {
    const value = style.getPropertyValue(property).trim();
    const inline = inlineStyle.getPropertyValue(property).trim() !== '';
    const token = tokenForValue(value, property, tokens);
    let source: OverrideSource = 'default';
    if (inline) source = 'STYLE';
    else if (!token && externalClasses.length > 0) source = 'CLASS';
    return {
      property,
      token: token ?? '—',
      value,
      source,
      ok: source === 'default',
    };
  });
}

/** States tab: the `data-*` and `aria-*` attributes on the part and on the component root. */
export function readStateRows(element: Element): StateRow[] {
  const root = componentRoot(element);
  const partSuffix = (element.getAttribute('data-rdk-part') ?? '').split('__')[1] ?? 'part';
  const holders: [Element, string][] = [[element, element === root ? 'root' : partSuffix]];
  if (root && root !== element) holders.push([root, 'root']);
  const rows: StateRow[] = [];
  for (const [holder, on] of holders) {
    for (const attribute of holder.attributes) {
      if (!attribute.name.startsWith('data-') && !attribute.name.startsWith('aria-')) continue;
      const value = attribute.value === '' ? 'true' : attribute.value;
      const ok = value !== 'false' && value !== '—';
      rows.push({ attribute: attribute.name, value, on, ok });
    }
  }
  return rows;
}

/** Box tab: width, height, margin, padding, border width and box-sizing, with a token when the value maps to one. */
export function readBoxRows(element: Element, prefix = '--rdk-'): BoxRow[] {
  const style = getComputedStyle(element);
  const tokens = readTokens(element, prefix);
  const rect = element.getBoundingClientRect();
  const rows: [string, string][] = [
    ['width', `${Math.round(rect.width)}px`],
    ['height', `${Math.round(rect.height)}px`],
    ['margin', style.margin],
    ['padding', style.padding],
    ['border-width', style.borderWidth],
    ['box-sizing', style.boxSizing],
  ];
  return rows.map(([measure, value]) => ({
    measure,
    value,
    token: tokenForValue(value, measure, tokens) ?? '—',
  }));
}

const IMPLICIT_ROLES: Record<string, string> = {
  BUTTON: 'button',
  A: 'link',
  INPUT: 'textbox',
  SELECT: 'combobox',
  TEXTAREA: 'textbox',
  IMG: 'img',
};

function accessibleName(element: Element): string {
  const label = element.getAttribute('aria-label');
  if (label) return label.trim();
  const labelledBy = element.getAttribute('aria-labelledby');
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => element.ownerDocument.getElementById(id)?.textContent ?? '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (text) return text;
  }
  const id = element.getAttribute('id');
  if (id) {
    const forLabel = element.ownerDocument.querySelector(`label[for="${escapeId(id)}"]`);
    if (forLabel?.textContent?.trim()) return forLabel.textContent.trim();
  }
  const wrapping = element.closest('label');
  if (wrapping?.textContent?.trim()) return wrapping.textContent.trim();
  const text = element.textContent?.replace(/\s+/g, ' ').trim();
  return text ?? '';
}

function labelAssociation(element: Element): string {
  const labelledBy = element.getAttribute('aria-labelledby');
  if (labelledBy) return `aria-labelledby="${labelledBy}"`;
  const id = element.getAttribute('id');
  if (id && element.ownerDocument.querySelector(`label[for="${escapeId(id)}"]`)) return `for="${id}"`;
  if (element.closest('label')) return 'wrapped';
  return '—';
}

function isFocusable(element: Element): boolean {
  const tabIndex = (element as HTMLElement).tabIndex;
  if (typeof tabIndex === 'number' && tabIndex >= 0) return true;
  const tag = element.tagName;
  if (tag === 'A') return element.hasAttribute('href');
  return ['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(tag);
}

/** The WCAG level of a contrast ratio for a given text size. */
export function contrastLevel(
  ratio: number,
  fontSize: number,
  bold: boolean,
): { level: ContrastResult['level']; tone: ContrastResult['tone'] } {
  const large = fontSize >= 24 || (fontSize >= 18.66 && bold);
  if (ratio >= 7) return { level: 'AAA', tone: 'success' };
  if (ratio >= 4.5) return { level: 'AA', tone: 'success' };
  if (large && ratio >= 3) return { level: 'AA Large', tone: 'warning' };
  return { level: 'Fail', tone: 'danger' };
}

/** A11y tab: role, name, focusability, label association and the contrast result from axe-core. */
export function readA11yRows(element: Element, contrast: ContrastResult | null): A11yRow[] {
  const style = getComputedStyle(element);
  const fontSize = Math.round(parseFloat(style.fontSize || '0') * 10) / 10;
  const role = element.getAttribute('role') ?? IMPLICIT_ROLES[element.tagName] ?? element.tagName.toLowerCase();
  const name = accessibleName(element);
  const focusable = isFocusable(element);
  const rows: A11yRow[] = [
    { check: 'role', value: role, result: 'pass', tone: 'success' },
    { check: 'accessible name', value: name || '—', result: name ? 'pass' : 'fail', tone: name ? 'success' : 'danger' },
    {
      check: 'focusable',
      value: focusable ? 'yes' : 'no',
      result: focusable ? 'pass' : 'fail',
      tone: focusable ? 'success' : 'danger',
    },
    { check: 'label association', value: labelAssociation(element), result: '—', tone: 'neutral' },
    {
      check: `contrast · ${fontSize}px`,
      value: contrast?.ratio != null ? `${contrast.ratio.toFixed(2)} : 1` : 'N/A',
      result: contrast?.level ?? 'N/A',
      tone: contrast?.tone ?? 'neutral',
    },
  ];
  return rows;
}

/** The default chord and its macOS rendering. */
export const DEFAULT_SHORTCUT = 'Ctrl+Alt+Shift+D';

export interface ShortcutKeys {
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
  meta: boolean;
  key: string;
}

/** `Ctrl+Alt+Shift+D` → `{ ctrl: true, shift: true, alt: true, meta: false, key: 'd' }`. */
export function parseShortcut(shortcut: string): ShortcutKeys {
  const parts = shortcut
    .split('+')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  const key = parts.pop() ?? '';
  const chord: ShortcutKeys = { ctrl: false, shift: false, alt: false, meta: false, key };
  for (const part of parts) {
    if (part === 'ctrl' || part === 'control') chord.ctrl = true;
    else if (part === 'shift') chord.shift = true;
    else if (part === 'alt' || part === 'option') chord.alt = true;
    else if (part === 'meta' || part === 'cmd' || part === 'command') chord.meta = true;
  }
  return chord;
}

export const isMacPlatform = (): boolean =>
  typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent || '');

/**
 * The keys to show for a chord on a platform. On macOS `Ctrl` is rendered as `⌘` (the chord accepts both), and the
 * modifier order follows the keyboard: ⌃ ⌥ ⇧ ⌘.
 */
export function shortcutKeys(shortcut: string, mac: boolean): string[] {
  const chord = parseShortcut(shortcut);
  const keys: string[] = [];
  if (mac) {
    if (chord.ctrl || chord.meta) keys.push('⌘');
    if (chord.alt) keys.push('⌥');
    if (chord.shift) keys.push('⇧');
  } else {
    if (chord.ctrl || chord.meta) keys.push('Ctrl');
    if (chord.alt) keys.push('Alt');
    if (chord.shift) keys.push('Shift');
  }
  keys.push(chord.key.toUpperCase());
  return keys;
}

/** Whether a keyboard event satisfies the chord on this platform (macOS: ⌘ replaces Ctrl, both work). */
export function matchesShortcut(event: KeyboardEvent, chord: ShortcutKeys, mac: boolean): boolean {
  if (event.key.toLowerCase() !== chord.key) return false;
  if (event.altKey !== chord.alt || event.shiftKey !== chord.shift) return false;
  if (mac) {
    const wantsMeta = chord.ctrl || chord.meta;
    return event.metaKey === wantsMeta && event.ctrlKey === false;
  }
  return event.ctrlKey === chord.ctrl && event.metaKey === chord.meta;
}

/** Add or remove the `rdkDevTools` parameter, keeping path, hash and the other parameters. */
export function setDevToolsParam(on: boolean, href: string, param = 'rdkDevTools'): string {
  const url = new URL(href);
  if (on) url.searchParams.set(param, '1');
  else url.searchParams.delete(param);
  return url.toString();
}

/** Whether the address asks for the tool in production. */
export function devToolsParamOn(search: string, param = 'rdkDevTools'): boolean {
  const value = new URLSearchParams(search).get(param);
  return value === '1' || value === 'true';
}
