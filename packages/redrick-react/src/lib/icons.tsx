import { forwardRef } from 'react';
import {
  CalendarDays,
  EllipsisVertical,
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
  GripVertical,
  LayoutGrid,
  Link,
  List,
  LoaderCircle,
  Lock,
  LogOut,
  Menu,
  Mic,
  Minus,
  OctagonAlert,
  Package,
  PanelLeft,
  Paperclip,
  RefreshCw,
  SquarePen,
  Trash2,
  Upload,
  User,
  type LucideProps,
} from 'lucide-react';
import { part } from './part.ts';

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
        {...part('rdk-icon', className)}
        data-size={size}
        aria-hidden='true'
        focusable='false'
        {...props}
      />
    );
  });

export const IconCalendar = makeIcon(CalendarDays);
export const IconChevronDown = makeIcon(ChevronDown, 'sm');
export const IconChevronLeft = makeIcon(ChevronLeft, 'sm');
export const IconChevronRight = makeIcon(ChevronRight, 'sm');
export const IconMore = makeIcon(MoreHorizontal);
/**
 * The row kebab. `IconMore` is horizontal because a breadcrumb trail overflows sideways; a table row overflows
 * downwards, and the glyphs are what tell a user which one they are looking at.
 */
export const IconMoreVertical = makeIcon(EllipsisVertical);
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
/** The microphone: a capsule in a cradle, Lucide's mark — the speech button used to draw its own in CSS. */
export const IconMic = makeIcon(Mic);
export const IconEdit = makeIcon(SquarePen);
export const IconTrash = makeIcon(Trash2);
export const IconDownload = makeIcon(Download);
/** Retry and refresh — the action a chat asks for first, and the one the base set was missing. */
export const IconRefresh = makeIcon(RefreshCw);
export const IconUpload = makeIcon(Upload);
export const IconFilter = makeIcon(Filter);

/* Status — a tick that answers, a circle that judges, an octagon that stops. */
export const IconSuccess = makeIcon(CircleCheck);
export const IconError = makeIcon(CircleAlert);
/**
 * The destructive mark. `IconError` is a circle because a form error is a thing to read; a toast that tells you
 * something was deleted is a thing that already happened, and an octagon is the shape that says stop.
 */
export const IconDanger = makeIcon(OctagonAlert);
export const IconLoading = makeIcon(LoaderCircle);
export const IconClock = makeIcon(Clock);

/* Objects */
export const IconFolder = makeIcon(Folder);
export const IconPackage = makeIcon(Package);
export const IconAttachment = makeIcon(Paperclip, 'sm');
export const IconLink = makeIcon(Link);
export const IconUser = makeIcon(User);
export const IconLock = makeIcon(Lock);
export const IconSignOut = makeIcon(LogOut);

/* Data and layout */
export const IconList = makeIcon(List);
export const IconGrid = makeIcon(LayoutGrid);
export const IconSort = makeIcon(ArrowUpDown, 'sm');
/** The grab handle. Reordering belongs to the app; the handle that affords it belongs to the set. */
export const IconDragHandle = makeIcon(GripVertical, 'sm');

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
  IconMoreVertical,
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
  IconPackage,
  IconAttachment,
  IconLink,
  IconCalendar,
  IconUser,
  IconLock,
  IconSignOut,
  IconImage,
  IconList,
  IconGrid,
  IconSort,
  IconDragHandle,
  IconStar,
  IconDanger,
} as const;

export type IconName = keyof typeof ICON_SET;
export const ICON_NAMES = Object.keys(ICON_SET) as IconName[];
