import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Bell,
  BookOpen,
  Calendar,
  ChartBar,
  ChartPie,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Code,
  CreditCard,
  Download,
  Dumbbell,
  Flame,
  GraduationCap,
  Heart,
  Home,
  Info,
  ListChecks,
  MessageCircle,
  Minus,
  Pencil,
  PiggyBank,
  Plus,
  Receipt,
  Repeat,
  Search,
  Settings,
  Sparkles,
  Star,
  Tag,
  Target,
  Trash,
  TrendingDown,
  TrendingUp,
  User,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react-native';

/**
 * Icons the catalog may name. A server-driven screen sends a string, so an
 * unknown name must not be able to break a screen: add icons here on purpose.
 */
export const ICONS = {
  'alert-triangle': AlertTriangle,
  'arrow-down-left': ArrowDownLeft,
  'arrow-up-right': ArrowUpRight,
  banknote: Banknote,
  bell: Bell,
  'book-open': BookOpen,
  calendar: Calendar,
  'chart-bar': ChartBar,
  'chart-pie': ChartPie,
  check: Check,
  'check-circle': CircleCheck,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  clock: Clock,
  code: Code,
  'credit-card': CreditCard,
  download: Download,
  dumbbell: Dumbbell,
  flame: Flame,
  'graduation-cap': GraduationCap,
  heart: Heart,
  home: Home,
  info: Info,
  'list-checks': ListChecks,
  'message-circle': MessageCircle,
  minus: Minus,
  pencil: Pencil,
  'piggy-bank': PiggyBank,
  plus: Plus,
  receipt: Receipt,
  repeat: Repeat,
  search: Search,
  settings: Settings,
  sparkles: Sparkles,
  star: Star,
  tag: Tag,
  target: Target,
  trash: Trash,
  'trending-down': TrendingDown,
  'trending-up': TrendingUp,
  user: User,
  wallet: Wallet,
  x: X,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export function isIconName(name: string): name is IconName {
  return Object.prototype.hasOwnProperty.call(ICONS, name);
}

/** The component for an allow-listed name, or undefined for anything else. */
export function iconFor(name: string): LucideIcon | undefined {
  return isIconName(name) ? ICONS[name] : undefined;
}
