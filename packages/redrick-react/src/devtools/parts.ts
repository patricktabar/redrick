/**
 * The debugging half of `data-rdk-part`.
 *
 * The attribute alone marks the DOM and highlights nothing: a designer asking "which part is this?" still has to
 * read class lists, and a QA pass asking "what did we build ourselves?" still has to know every family's anatomy
 * by heart. These two functions answer both, and neither ships anything on import.
 *
 *   highlightParts()    every marked element gets a box and a badge with its value
 *   outlineCustom()     inside a marked region, everything that is neither marked nor `rdk-`-classed is drawn
 *
 * Both return a cleanup function and are safe to call twice — the second call replaces the first. Nothing is
 * added to the page except one overlay element, removed on cleanup.
 */

const OVERLAY = 'data-rdk-devtools';
const CUSTOM = 'data-rdk-custom';
/** The `<RedrickDevTools/>` root. Its own parts are not what the inspector is looking for. */
const ROOT = 'data-rdk-devtools-root';

/** An element inside the devtools window or the overlay itself is the tool, not the page. */
const own = (element: Element): boolean => element.closest(`[${ROOT}], [${OVERLAY}]`) !== null;

const ensureOverlay = (): HTMLDivElement => {
  const existing = document.querySelector<HTMLDivElement>(`[${OVERLAY}]`);
  if (existing) return existing;
  const overlay = document.createElement('div');
  overlay.setAttribute(OVERLAY, '');
  // The overlay is a coordinate space, not a surface: it must never take a click, a focus or a scroll.
  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    pointerEvents: 'none',
    zIndex: '2147483647',
  });
  document.body.append(overlay);
  return overlay;
};

const isToken = (name: string): boolean => /^rdk-[a-z0-9-]+$/.test(name) && !name.includes('--');

/**
 * Every element carrying `data-rdk-part`, boxed and labelled with its value.
 *
 * The badge is positioned from the live rect at call time and re-positioned on scroll and resize, because a
 * marker that is right until the page moves is a marker that lies half the time.
 */
export function highlightParts(container: ParentNode = document): () => void {
  const overlay = ensureOverlay();
  overlay.replaceChildren();

  const paint = () => {
    overlay.replaceChildren();
    const marks = [...container.querySelectorAll<HTMLElement>('[data-rdk-part]')].filter((element) => !own(element));
    for (const element of marks) {
      const box = element.getBoundingClientRect();
      if (!box.width && !box.height) continue;
      const frame = document.createElement('div');
      Object.assign(frame.style, {
        position: 'absolute',
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        border: '1px solid rgb(179 35 45)',
        borderRadius: '2px',
      });
      const badge = document.createElement('span');
      badge.textContent = element.dataset.rdkPart ?? '';
      Object.assign(badge.style, {
        position: 'absolute',
        left: `${box.left}px`,
        top: `${Math.max(box.top - 16, 0)}px`,
        padding: '0 4px',
        font: '10px/16px ui-monospace, SFMono-Regular, Menlo, monospace',
        color: '#fff',
        background: 'rgb(179 35 45)',
        borderRadius: '2px',
        whiteSpace: 'nowrap',
      });
      overlay.append(frame, badge);
    }
  };

  paint();
  const schedule = () => requestAnimationFrame(paint);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);

  return () => {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    overlay.remove();
  };
}

/**
 * Everything inside a marked region that is neither a marked part nor an `rdk-`-classed element.
 *
 * That is the question a design review actually asks: a `<div>` with a gap on it, a hand-rolled separator, an
 * icon wrapper nobody named — the pieces a product added inside our tree. They are outlined in the custom
 * colour, and the tag, the classes and the text are listed in the console so they can be counted and fixed.
 */
export function outlineCustom(container: ParentNode = document): () => void {
  const found: string[] = [];

  // One pass over the tree: iterating each marked region would visit the same element once per region above it,
  // and the count would be a lie.
  for (const element of container.querySelectorAll<HTMLElement>('*')) {
    if (own(element)) continue;
    if (!element.closest('[data-rdk-part]')) continue;
    if (element.hasAttribute('data-rdk-part')) continue;
    if ([...element.classList].some(isToken)) continue;
    element.setAttribute(CUSTOM, '');
    element.style.outline = '1px dashed rgb(216 160 90)';
    found.push(
      `<${element.tagName.toLowerCase()}${element.className ? `.${String(element.className).split(' ').join('.')}` : ''}> ${element.textContent?.trim().slice(0, 40) ?? ''}`,
    );
  }

  if (found.length) {
    // eslint-disable-next-line no-console
    console.info(`[redrick] ${found.length} element(s) inside a marked region are not Redrick parts:`, found);
  }

  return () => {
    for (const element of container.querySelectorAll<HTMLElement>(`[${CUSTOM}]`)) {
      element.removeAttribute(CUSTOM);
      element.style.outline = '';
    }
  };
}
