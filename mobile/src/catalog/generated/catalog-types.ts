/* Generated from schema/ by mobile/scripts/gen-catalog.mjs. Do not edit. */

/**
 * @minItems 1
 * @maxItems 8
 */
export type QueryKey = string[];
export type Action =
  | NavigateAction
  | OpenViewAction
  | ApiAction
  | OpenFormAction
  | ChatAction
  | ReportResultAction
  | ShareAction
  | CopyAction;
export type ShortText = string;
export type TypedValue = Money | NumberValue | PercentValue | DateValue | DurationValue;
/**
 * Semantic colour. Never hex.
 */
export type Tone = 'neutral' | 'brand' | 'gain' | 'loss' | 'warning' | 'info';
/**
 * Lucide icon from the allow-list.
 */
export type IconName =
  | 'alert-triangle'
  | 'arrow-down-left'
  | 'arrow-up-right'
  | 'banknote'
  | 'bell'
  | 'book-open'
  | 'calendar'
  | 'chart-bar'
  | 'chart-pie'
  | 'check'
  | 'check-circle'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'clock'
  | 'code'
  | 'credit-card'
  | 'download'
  | 'dumbbell'
  | 'flame'
  | 'graduation-cap'
  | 'heart'
  | 'home'
  | 'info'
  | 'list-checks'
  | 'message-circle'
  | 'minus'
  | 'pencil'
  | 'piggy-bank'
  | 'plus'
  | 'receipt'
  | 'repeat'
  | 'search'
  | 'settings'
  | 'sparkles'
  | 'star'
  | 'tag'
  | 'target'
  | 'trash'
  | 'trending-down'
  | 'trending-up'
  | 'user'
  | 'wallet'
  | 'x';
export type PlainText = string;

/**
 * Generated from schema/ by mobile/scripts/gen-catalog.mjs. Do not edit.
 */
export interface UrosCatalog {
  /**
   * Envelope version. Changes only for breaking envelope changes; the backend picks it from the app's X-UROS-Catalog header.
   */
  spec: 'uros.view/1';
  screen: string;
  title?: string;
  /**
   * RFC 3339 time with a zone.
   */
  generated_at: string;
  refresh?: Refresh;
  root: Node;
}
export interface Refresh {
  stale_after_s?: number;
  /**
   * @maxItems 20
   */
  query_keys?: QueryKey[];
}
export interface Node {
  /**
   * Stable within the screen.
   */
  id: string;
  /**
   * Catalog component name.
   */
  type: string;
  /**
   * Component major version; 1 when missing.
   */
  v?: number;
  /**
   * Checked against the component's own schema.
   */
  props?: {
    [k: string]: unknown;
  };
  /**
   * @maxItems 300
   */
  children?: Node[];
  action?: Action;
  /**
   * Plain text shown when the app does not know type/v.
   */
  fallback?: string;
}
export interface NavigateAction {
  type: 'navigate';
  /**
   * An in-app route. Never a URL: no scheme, no '//' or '\\'.
   */
  to: string;
}
export interface OpenViewAction {
  type: 'open_view';
  screen: string;
  /**
   * String values only; stringify numbers.
   */
  params?: {
    [k: string]: string;
  };
  presentation?: 'push' | 'sheet';
}
export interface ApiAction {
  type: 'api';
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  body?: {
    [k: string]: unknown;
  };
  confirm?: Confirm;
  /**
   * @maxItems 20
   */
  invalidate?: QueryKey[];
}
export interface Confirm {
  title: ShortText;
  message?: string;
  destructive?: boolean;
}
export interface OpenFormAction {
  type: 'open_form';
  form: string;
  defaults?: {
    [k: string]: unknown;
  };
}
export interface ChatAction {
  type: 'chat';
  prompt: string;
  context?: {
    [k: string]: unknown;
  };
}
export interface ReportResultAction {
  type: 'report_result';
  lesson_id: string;
}
export interface ShareAction {
  type: 'share';
  text: string;
}
export interface CopyAction {
  type: 'copy';
  text: string;
}
export interface Money {
  kind: 'money';
  /**
   * Integer minor units (VND is zero-decimal).
   */
  amount_minor: number;
  currency: string;
}
export interface NumberValue {
  kind: 'number';
  value: number;
  unit?: string;
}
/**
 * Percentage points: 12.5 means 12.5 %.
 */
export interface PercentValue {
  kind: 'percent';
  value: number;
}
export interface DateValue {
  kind: 'date';
  iso: string;
}
export interface DurationValue {
  kind: 'duration';
  seconds: number;
}
/**
 * A screen body sent by the backend and rendered by the app's component catalog.
 */
export interface ViewSpec {
  /**
   * Envelope version. Changes only for breaking envelope changes; the backend picks it from the app's X-UROS-Catalog header.
   */
  spec: 'uros.view/1';
  screen: string;
  title?: string;
  /**
   * RFC 3339 time with a zone.
   */
  generated_at: string;
  refresh?: Refresh;
  root: Node;
}
/**
 * A short status label. Takes no children.
 */
export interface BadgeProps {
  text: ShortText;
  tone?: Tone;
  variant?: 'solid' | 'soft' | 'outline';
}
/**
 * A labelled button. Its node action runs on press; without one it is disabled. Takes no children.
 */
export interface ButtonProps {
  label: ShortText;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  icon?: IconName;
}
/**
 * Lays Button children side by side, wrapping when they don't fit. Takes child nodes (Buttons).
 */
export interface ButtonRowProps {
  align?: 'start' | 'end' | 'between' | 'stretch';
}
/**
 * A highlighted message inside content; the tone carries the meaning. Takes no children.
 */
export interface CalloutProps {
  tone?: Tone;
  title?: ShortText;
  body: string;
  icon?: IconName;
}
/**
 * A surface for related content. With a node action it becomes pressable. Takes child nodes.
 */
export interface CardProps {
  [k: string]: never;
}
/**
 * What a region shows when it has nothing yet. With a node action and actionLabel it shows a button. Takes no children.
 */
export interface EmptyStateProps {
  title: ShortText;
  body?: string;
  icon?: IconName;
  actionLabel?: ShortText;
}
/**
 * Equal-width columns that wrap. Takes child nodes.
 */
export interface GridProps {
  columns?: 2 | 3 | 4;
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}
/**
 * An image from the backend's file store or an allowed host. Takes no children.
 */
export interface ImageProps {
  /**
   * A file from the backend (/v1/files/…, no '..') or an https URL; the app loads https only from allowed hosts.
   */
  uri: string;
  alt: string;
  aspect?: number;
}
/**
 * A row with a title, optional subtitle, leading visual and trailing value. With a node action it is pressable and shows a chevron. Takes no children.
 */
export interface ListRowProps {
  title: ShortText;
  subtitle?: ShortText;
  /**
   * An icon on a tinted square, an emoji, or initials in a circle.
   */
  leading?:
    | {
        icon: IconName;
      }
    | {
        emoji: string;
      }
    | {
        avatarText: ShortText;
      };
  /**
   * A typed value, a badge or plain text.
   */
  trailing?:
    | TypedValue
    | {
        kind: 'badge';
        text: ShortText;
        tone?: Tone;
      }
    | {
        kind: 'text';
        text: ShortText;
      };
  tone?: Tone;
  /**
   * Colour a numeric trailing value by its sign.
   */
  toneBySign?: boolean;
}
/**
 * Progress toward a maximum. Takes no children.
 */
export interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: Tone;
  label?: string;
}
/**
 * Circular progress toward a maximum, with an optional centre label. Takes no children.
 */
export interface ProgressRingProps {
  value: number;
  max?: number;
  tone?: Tone;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}
/**
 * A wide add target; its node action (usually open_form) runs on press. Takes no children.
 */
export interface QuickAddProps {
  label: ShortText;
  hint?: ShortText;
  icon?: IconName;
}
/**
 * A titled group. With a node action and trailingLabel the title row gets a link ("See all"). Takes child nodes.
 */
export interface SectionProps {
  title: ShortText;
  subtitle?: ShortText;
  trailingLabel?: ShortText;
}
/**
 * A thin divider line. Takes no children.
 */
export interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
}
/**
 * Lays children out in a row or column. Takes child nodes.
 */
export interface StackProps {
  direction?: 'row' | 'column';
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  wrap?: boolean;
}
/**
 * A labelled headline value with an optional change and caption. Takes no children.
 */
export interface StatProps {
  label: ShortText;
  value: TypedValue;
  delta?: TypedValue;
  /**
   * Whether a rise is good news (income) or bad news (spending).
   */
  deltaPolarity?: 'up-is-good' | 'up-is-bad';
  tone?: Tone;
  caption?: ShortText;
  size?: 'md' | 'lg';
}
/**
 * A habit streak: flame, the streak in words, one dot per recent day. Takes no children.
 */
export interface StreakDotsProps {
  current: number;
  /**
   * Oldest first; the last entry is today.
   *
   * @maxItems 30
   */
  lastDays: boolean[];
  label: ShortText;
  caption?: ShortText;
}
/**
 * Plain text in one of the type styles. Takes no children.
 */
export interface TextProps {
  text: PlainText;
  variant?:
    'display-l' | 'display' | 'title' | 'body-l' | 'body' | 'label' | 'caption' | 'overline';
  tone?: 'default' | 'secondary' | 'tertiary' | 'brand' | 'gain' | 'loss' | 'warning' | 'info';
  lines?: number;
}
/**
 * A typed value (money, number, percent, date, duration) formatted by the app. Takes no children.
 */
export interface ValueTextProps {
  value: TypedValue;
  variant?: 'display-l' | 'display' | 'title' | 'body-l' | 'body' | 'label' | 'caption';
  tone?: 'default' | 'secondary' | 'tertiary' | 'brand' | 'gain' | 'loss' | 'warning' | 'info';
  sign?: 'auto' | 'always';
  /**
   * Colour gains and losses by sign.
   */
  toneBySign?: boolean;
  dateStyle?: 'short' | 'long' | 'time' | 'datetime' | 'weekday';
}
