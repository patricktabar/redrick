import { afterEach, describe, expect, it } from 'vitest';
import {
  alignmentScore,
  componentLabel,
  componentName,
  componentRoot,
  contrastLevel,
  devToolsParamOn,
  inspectTarget,
  matchesShortcut,
  parseShortcut,
  resetInspectProbe,
  setDevToolsParam,
  shortcutKeys,
  tagLabel,
  tokenForValue,
} from '../src/devtools/inspect.ts';

afterEach(() => {
  document.body.innerHTML = '';
  resetInspectProbe();
});

describe('alignment score', () => {
  it('is 100 and success only when nothing is overridden', () => {
    const score = alignmentScore([{ ok: true }, { ok: true }, { ok: true }]);
    expect(score).toEqual({ total: 3, ok: 3, overridden: 0, percent: 100, tone: 'success' });
  });

  it('drops to warning at the first override and danger below half', () => {
    // 9 of 12 → 75%, warning.
    const nine = alignmentScore(Array.from({ length: 12 }, (_, index) => ({ ok: index < 9 })));
    expect(nine.percent).toBe(75);
    expect(nine.overridden).toBe(3);
    expect(nine.tone).toBe('warning');

    // 5 of 12 → 42%, danger.
    const five = alignmentScore(Array.from({ length: 12 }, (_, index) => ({ ok: index < 5 })));
    expect(five.percent).toBe(42);
    expect(five.tone).toBe('danger');

    // 6 of 12 → exactly half stays warning: danger is strictly below 50.
    const half = alignmentScore(Array.from({ length: 12 }, (_, index) => ({ ok: index < 6 })));
    expect(half.percent).toBe(50);
    expect(half.tone).toBe('warning');
  });
});

describe('the component name and tag', () => {
  it('reads a root part into a component name', () => {
    expect(componentName('rdk-select')).toBe('Select');
    expect(componentName('rdk-date-range-picker')).toBe('DateRangePicker');
    expect(componentName('')).toBe('');
  });

  it('finds the component root above a part', () => {
    document.body.innerHTML = `
      <div data-rdk-part="rdk-select" id="root">
        <label data-rdk-part="rdk-select__label" id="label">Region</label>
        <button data-rdk-part="rdk-select__trigger" class="rdk-select__trigger" id="trigger">Lombardia</button>
      </div>
    `;
    const trigger = document.getElementById('trigger')!;
    const root = componentRoot(trigger);
    expect(root?.id).toBe('root');
    expect(componentLabel(trigger)).toBe('Select');
    expect(tagLabel(trigger)).toBe('button.rdk-select__trigger');
  });
});

describe('the inspected part under the pointer', () => {
  it('climbs from a marked text-holder to the control, and leaves a control or root alone', () => {
    document.body.innerHTML = `
      <div data-rdk-part="rdk-select" id="root">
        <button data-rdk-part="rdk-select__trigger" id="trigger">
          <span data-rdk-part="rdk-select__value" id="value">Lombardia</span>
        </button>
      </div>
      <button data-rdk-part="rdk-button" id="button">
        <span data-rdk-part="rdk-button__content"><span data-rdk-part="rdk-button__label" id="label">Save</span></span>
      </button>
    `;
    expect(inspectTarget(document.getElementById('value')!)?.id).toBe('trigger');
    expect(inspectTarget(document.getElementById('trigger')!)?.id).toBe('trigger');
    expect(inspectTarget(document.getElementById('label')!)?.id).toBe('button');
    expect(inspectTarget(document.getElementById('root')!)?.id).toBe('root');
    expect(inspectTarget(document.body)).toBeNull();
  });
});

describe('token lookup', () => {
  const tokens = new Map<string, string>([
    ['--rdk-color-bg-field', 'rgb(241, 238, 237)'],
    ['--rdk-color-fg-default', 'rgb(31, 30, 30)'],
    ['--rdk-space-150', '12px'],
    ['--rdk-space-control-height', '40px'],
  ]);

  it('matches a value and prefers the token whose name fits the property', () => {
    expect(tokenForValue('rgb(241, 238, 237)', 'background-color', tokens)).toBe('--rdk-color-bg-field');
    expect(tokenForValue('12px', 'padding-inline', tokens)).toBe('--rdk-space-150');
    expect(tokenForValue('40px', 'height', tokens)).toBe('--rdk-space-control-height');
    expect(tokenForValue('99px', 'height', tokens)).toBeNull();
  });
});

describe('contrast levels', () => {
  it('follows the WCAG thresholds for normal and large text', () => {
    expect(contrastLevel(7.1, 14, false)).toEqual({ level: 'AAA', tone: 'success' });
    expect(contrastLevel(4.6, 14, false)).toEqual({ level: 'AA', tone: 'success' });
    expect(contrastLevel(3.2, 14, false)).toEqual({ level: 'Fail', tone: 'danger' });
    expect(contrastLevel(3.2, 24, false)).toEqual({ level: 'AA Large', tone: 'warning' });
    expect(contrastLevel(3.2, 19, true)).toEqual({ level: 'AA Large', tone: 'warning' });
    expect(contrastLevel(2.5, 24, false)).toEqual({ level: 'Fail', tone: 'danger' });
  });
});

describe('shortcut and platform', () => {
  it('defaults to Ctrl+Alt+Shift+D and renders the platform keys', () => {
    expect(parseShortcut('Ctrl+Alt+Shift+D')).toEqual({ ctrl: true, shift: true, alt: true, meta: false, key: 'd' });
    expect(shortcutKeys('Ctrl+Alt+Shift+D', false)).toEqual(['Ctrl', 'Alt', 'Shift', 'D']);
    expect(shortcutKeys('Ctrl+Alt+Shift+D', true)).toEqual(['⌘', '⌥', '⇧', 'D']);
  });

  it('matches the chord on Windows/Linux, and accepts Cmd in place of Ctrl on macOS', () => {
    const chord = parseShortcut('Ctrl+Alt+Shift+D');
    const pc = new KeyboardEvent('keydown', { key: 'd', ctrlKey: true, altKey: true, shiftKey: true });
    const pcMissingAlt = new KeyboardEvent('keydown', { key: 'd', ctrlKey: true, shiftKey: true });
    expect(matchesShortcut(pc, chord, false)).toBe(true);
    expect(matchesShortcut(pcMissingAlt, chord, false)).toBe(false);
    const mac = new KeyboardEvent('keydown', { key: 'd', metaKey: true, altKey: true, shiftKey: true });
    expect(matchesShortcut(mac, chord, true)).toBe(true);
    expect(matchesShortcut(pc, chord, true)).toBe(false);
  });
});

describe('the production address parameter', () => {
  it('adds and removes rdkDevTools keeping path, hash and the other parameters', () => {
    expect(setDevToolsParam(true, 'https://app.example/business?tab=details#vat')).toBe(
      'https://app.example/business?tab=details&rdkDevTools=1#vat',
    );
    expect(setDevToolsParam(false, 'https://app.example/business?tab=details&rdkDevTools=1#vat')).toBe(
      'https://app.example/business?tab=details#vat',
    );
    expect(devToolsParamOn('?rdkDevTools=1')).toBe(true);
    expect(devToolsParamOn('?rdkDevTools=true')).toBe(true);
    expect(devToolsParamOn('?rdkDevTools=0')).toBe(false);
    expect(devToolsParamOn('')).toBe(false);
  });
});
