import { forwardRef } from 'react';
import {
  CalendarDays,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Search,
  Check,
  Info,
  TriangleAlert,
  Copy,
  Star,
  X,
  FileText,
  Image as ImageIcon,
  Plus,
  type LucideProps,
} from 'lucide-react';
import { cx } from './cx.ts';

export type IconSize = 'sm' | 'md' | 'lg' | 'xl';

export interface RdkIconProps extends Omit<LucideProps, 'size' | 'ref'> {
  /** Role token from `--rdk-icon-size-*`; md is the control default. */
  size?: IconSize;
}

/**
 * The icon set Redrick ships with: Lucide, wrapped so consumers get the same size roles and
 * `currentColor` behaviour as everything else. Apps can pass their own ReactNode to any `*Icon`
 * slot instead — this module is the internal default, not a public icon system.
 */
const makeIcon =
  (Component: typeof ChevronDown, defaultSize: IconSize = 'md') =>
  forwardRef<SVGSVGElement, RdkIconProps>(function RdkIcon({ size = defaultSize, className, ...props }, ref) {
    return (
      <Component
        ref={ref}
        data-size={size}
        aria-hidden='true'
        focusable='false'
        className={cx('rdk-icon', className)}
        {...props}
      />
    );
  });

export const IconCalendar = makeIcon(CalendarDays);
export const IconChevronDown = makeIcon(ChevronDown, 'sm');
export const IconChevronLeft = makeIcon(ChevronLeft);
export const IconChevronRight = makeIcon(ChevronRight, 'sm');
export const IconMore = makeIcon(MoreHorizontal);
export const IconSearch = makeIcon(Search);
export const IconX = makeIcon(X, 'sm');
export const IconCheck = makeIcon(Check, 'sm');
export const IconCopy = makeIcon(Copy, 'sm');
export const IconAlert = makeIcon(TriangleAlert);
export const IconInfo = makeIcon(Info);
export const IconStar = makeIcon(Star);
export const IconFile = makeIcon(FileText);
export const IconPlus = makeIcon(Plus, 'sm');
export const IconImage = makeIcon(ImageIcon);
export const IconEye = makeIcon(Eye, 'sm');
export const IconEyeOff = makeIcon(EyeOff, 'sm');
