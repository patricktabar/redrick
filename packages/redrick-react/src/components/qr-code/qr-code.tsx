import { forwardRef, useMemo, type HTMLAttributes } from 'react';
import qrcode from 'qrcode-generator';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './qr-code.css';

export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export interface QRCodeProps extends HTMLAttributes<HTMLDivElement> {
  /** The payload. A URL, a vCard, an otpauth URI — the component does not parse it. */
  value: string;
  /** Rendered size in CSS pixels. The SVG scales; 128 is the smallest size that scans from a screen. */
  size?: number;
  /** `M` recovers about 15% of a damaged code; raise it for print, lower it for density. */
  level?: QrErrorCorrection;
  /** Quiet zone in modules. Four is the specification, and a code without it does not scan. */
  margin?: number;
  /** A caption under the code. */
  caption?: string;
}

/**
 * A QR code as SVG. Vector, so it stays sharp at any size and prints; the generator is `qrcode-generator`,
 * a single dependency with no runtime of its own.
 *
 * The code is `role="img"` with a label that says what it is *for*, not "QR code": a screen reader user needs
 * to know whether this is a payment, a link or a pairing token.
 */
const QRCode = forwardRef<HTMLDivElement, QRCodeProps>(function QRCode(
  { className, value, size = 128, level = 'M', margin = 4, caption, ...props },
  ref,
) {
  const { path, modules } = useMemo(() => {
    const qr = qrcode(0, level);
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    const total = count + margin * 2;
    let d = '';
    for (let row = 0; row < count; row += 1) {
      for (let column = 0; column < count; column += 1) {
        if (!qr.isDark(row, column)) continue;
        d += `M${column + margin} ${row + margin}h1v1h-1z`;
      }
    }
    return { path: d, modules: total };
  }, [value, level, margin]);

  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-qr-code')}
      className={cx('rdk-qr-code', className)}
      {...props}
    >
      <svg
        {...part('rdk-qr-code__canvas')}
        viewBox={`0 0 ${modules} ${modules}`}
        width={size}
        height={size}
        role='img'
        aria-label={caption ? `QR code: ${caption}` : 'QR code'}
        shapeRendering='crispEdges'
      >
        <rect
          width={modules}
          height={modules}
          fill='var(--rdk-color-absolute-white)'
        />
        <path
          d={path}
          fill='var(--rdk-color-neutral-12)'
        />
      </svg>
      {caption ? <span {...part('rdk-qr-code__caption')}>{caption}</span> : null}
    </div>
  );
});

export { QRCode };
