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
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  ChevronsUpDown,
  CircleAlert,
  CircleCheck,
  Clock,
  Download,
  Filter,
  Folder,
  LayoutGrid,
  Link,
  List,
  LoaderCircle,
  Menu,
  Minus,
  PanelLeft,
  Paperclip,
  RefreshCw,
  SquarePen,
  Trash2,
  Upload,
  User,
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

/* Navigation and chrome — chevrons belong to a row, arrows belong to a page. */
export const IconChevronsUpDown = makeIcon(ChevronsUpDown, 'sm');
export const IconArrowLeft = makeIcon(ArrowLeft);
export const IconArrowRight = makeIcon(ArrowRight);
export const IconExternal = makeIcon(ArrowUpRight, 'sm');
export const IconMenu = makeIcon(Menu);
export const IconSidebar = makeIcon(PanelLeft);

/* Actions */
export const IconMinus = makeIcon(Minus, 'sm');
export const IconEdit = makeIcon(SquarePen);
export const IconTrash = makeIcon(Trash2);
export const IconDownload = makeIcon(Download);
/** Retry and refresh — the action a chat asks for first, and the one the base set was missing. */
export const IconRefresh = makeIcon(RefreshCw);
export const IconUpload = makeIcon(Upload);
export const IconFilter = makeIcon(Filter);

/* Status — a tick that answers, a circle that judges. */
export const IconSuccess = makeIcon(CircleCheck);
export const IconError = makeIcon(CircleAlert);
export const IconLoading = makeIcon(LoaderCircle);
export const IconClock = makeIcon(Clock);

/* Objects */
export const IconFolder = makeIcon(Folder);
export const IconAttachment = makeIcon(Paperclip, 'sm');
export const IconLink = makeIcon(Link);
export const IconUser = makeIcon(User);

/* Data and layout */
export const IconList = makeIcon(List);
export const IconGrid = makeIcon(LayoutGrid);
export const IconSort = makeIcon(ArrowUpDown, 'sm');

/**
 * The forty of decision 0012, in one object: the Storybook gallery and the test that every glyph still renders
 * both read this, so a name cannot be added to the set and forgotten in one of them.
 */
export const ICON_SET = {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsUpDown,
  IconArrowLeft,
  IconArrowRight,
  IconExternal,
  IconMenu,
  IconSidebar,
  IconX,
  IconMore,
  IconPlus,
  IconMinus,
  IconEdit,
  IconTrash,
  IconCopy,
  IconDownload,
  IconRefresh,
  IconUpload,
  IconFilter,
  IconSearch,
  IconCheck,
  IconSuccess,
  IconAlert,
  IconError,
  IconInfo,
  IconLoading,
  IconClock,
  IconEye,
  IconEyeOff,
  IconFile,
  IconFolder,
  IconAttachment,
  IconLink,
  IconCalendar,
  IconUser,
  IconImage,
  IconList,
  IconGrid,
  IconSort,
  IconStar,
} as const;

export type IconName = keyof typeof ICON_SET;
export const ICON_NAMES = Object.keys(ICON_SET) as IconName[];
