import type { ComponentType } from 'react';

import { ButtonDemo } from './demos/button';
import { StackDemo } from './demos/stack';
import { GridDemo } from './demos/grid';
import { SeparatorDemo } from './demos/separator';
import { AspectRatioDemo } from './demos/aspect-ratio';
import { IconDemo } from './demos/icon';
import { BadgeDemo } from './demos/badge';
import { ChipDemo } from './demos/chip';
import { AvatarDemo } from './demos/avatar';
import { ImageDemo } from './demos/image';
import { SkeletonDemo } from './demos/skeleton';
import { SpinnerDemo } from './demos/spinner';
import { ProgressBarDemo } from './demos/progress';
import { ProgressRingDemo } from './demos/progress-ring';
import { KbdDemo } from './demos/kbd';
import { LinkDemo } from './demos/link';
import { CardDemo } from './demos/card';
import { ValueTextDemo } from './demos/value-text';
import { InputDemo } from './demos/input';
import { TextareaDemo } from './demos/textarea';
import { CheckboxDemo } from './demos/checkbox';
import { SwitchDemo } from './demos/switch';
import { RadioGroupDemo } from './demos/radio-group';
import { SelectDemo } from './demos/select';
import { ToggleGroupDemo } from './demos/toggle-group';
import { SliderDemo } from './demos/slider';
import { IconButtonDemo } from './demos/icon-button';
import { DialogDemo } from './demos/dialog';
import { AlertDialogDemo } from './demos/alert-dialog';
import { PopoverDemo } from './demos/popover';
import { DropdownMenuDemo } from './demos/dropdown-menu';
import { AccordionDemo } from './demos/accordion';
import { CollapsibleDemo } from './demos/collapsible';
import { TabsDemo } from './demos/tabs';
import { AlertDemo } from './demos/alert';
import { TextDemo } from './demos/text';
import { ListRowDemo } from './demos/list-row';
import { SectionDemo } from './demos/section';
import { StatDemo } from './demos/stat';
import { CalloutDemo } from './demos/callout';
import { EmptyStateDemo } from './demos/empty-state';
import { StreakDotsDemo } from './demos/streak-dots';
import { ChartLegendDemo } from './demos/chart-legend';
import { ButtonRowDemo } from './demos/button-row';
import { QuickAddDemo } from './demos/quick-add';
import { LoadMoreDemo } from './demos/load-more';
import { FormFieldDemo } from './demos/form-field';
import { MoneyInputDemo } from './demos/money-input';
import { DateFieldDemo } from './demos/date-field';
import { SearchBarDemo } from './demos/search-bar';
import { FilterChipsDemo } from './demos/filter-chips';
import { ToastDemo } from './demos/toast';
import { ConfirmDialogDemo } from './demos/confirm-dialog';
import { ActionMenuDemo } from './demos/action-menu';
import { TooltipDemo } from './demos/tooltip';
import { AccordionItemDemo } from './demos/accordion-item';
import { ScreenShellDemo } from './demos/screen-shell';
import { TabbedScreenDemo } from './demos/tabbed-screen';
import { SheetScreenDemo } from './demos/sheet-screen';
import { SplitViewDemo } from './demos/split-view';
import { SpecScreenDemo } from './demos/spec-screen';
import { SPEC_DEMOS } from './demos/specs';
import { TokensDemo } from './demos/tokens';

export type DemoLevel = 'tokens' | 'atom' | 'pattern' | 'block' | 'layout' | 'spec';
export type DemoEntry = { name: string; title: string; level: DemoLevel; Demo: ComponentType };

export const DEMOS: DemoEntry[] = [
  { name: 'tokens', title: 'Tokens', level: 'tokens', Demo: TokensDemo },
  { name: 'text', title: 'Text', level: 'atom', Demo: TextDemo },
  { name: 'button', title: 'Button', level: 'atom', Demo: ButtonDemo },
  { name: 'stack', title: 'Stack', level: 'atom', Demo: StackDemo },
  { name: 'grid', title: 'Grid', level: 'atom', Demo: GridDemo },
  { name: 'separator', title: 'Separator', level: 'atom', Demo: SeparatorDemo },
  { name: 'aspect-ratio', title: 'Aspect ratio', level: 'atom', Demo: AspectRatioDemo },
  { name: 'icon', title: 'Icon', level: 'atom', Demo: IconDemo },
  { name: 'badge', title: 'Badge', level: 'atom', Demo: BadgeDemo },
  { name: 'chip', title: 'Chip', level: 'atom', Demo: ChipDemo },
  { name: 'avatar', title: 'Avatar', level: 'atom', Demo: AvatarDemo },
  { name: 'image', title: 'Image', level: 'atom', Demo: ImageDemo },
  { name: 'skeleton', title: 'Skeleton', level: 'atom', Demo: SkeletonDemo },
  { name: 'spinner', title: 'Spinner', level: 'atom', Demo: SpinnerDemo },
  { name: 'progress', title: 'Progress bar', level: 'atom', Demo: ProgressBarDemo },
  { name: 'progress-ring', title: 'Progress ring', level: 'atom', Demo: ProgressRingDemo },
  { name: 'kbd', title: 'Kbd', level: 'atom', Demo: KbdDemo },
  { name: 'link', title: 'Link', level: 'atom', Demo: LinkDemo },
  { name: 'card', title: 'Card', level: 'atom', Demo: CardDemo },
  { name: 'value-text', title: 'ValueText', level: 'atom', Demo: ValueTextDemo },
  { name: 'input', title: 'Input + Label', level: 'atom', Demo: InputDemo },
  { name: 'textarea', title: 'Textarea', level: 'atom', Demo: TextareaDemo },
  { name: 'checkbox', title: 'Checkbox', level: 'atom', Demo: CheckboxDemo },
  { name: 'switch', title: 'Switch', level: 'atom', Demo: SwitchDemo },
  { name: 'radio-group', title: 'Radio group', level: 'atom', Demo: RadioGroupDemo },
  { name: 'select', title: 'Select', level: 'atom', Demo: SelectDemo },
  { name: 'toggle-group', title: 'Toggle group', level: 'atom', Demo: ToggleGroupDemo },
  { name: 'slider', title: 'Slider', level: 'atom', Demo: SliderDemo },
  { name: 'icon-button', title: 'Icon button', level: 'atom', Demo: IconButtonDemo },
  { name: 'dialog', title: 'Dialog', level: 'atom', Demo: DialogDemo },
  { name: 'alert-dialog', title: 'Alert dialog', level: 'atom', Demo: AlertDialogDemo },
  { name: 'popover', title: 'Popover', level: 'atom', Demo: PopoverDemo },
  { name: 'dropdown-menu', title: 'Dropdown menu', level: 'atom', Demo: DropdownMenuDemo },
  { name: 'accordion', title: 'Accordion', level: 'atom', Demo: AccordionDemo },
  { name: 'collapsible', title: 'Collapsible', level: 'atom', Demo: CollapsibleDemo },
  { name: 'tabs', title: 'Tabs', level: 'atom', Demo: TabsDemo },
  { name: 'alert', title: 'Alert', level: 'atom', Demo: AlertDemo },
  { name: 'list-row', title: 'List row', level: 'pattern', Demo: ListRowDemo },
  { name: 'section', title: 'Section', level: 'pattern', Demo: SectionDemo },
  { name: 'stat', title: 'Stat + Delta', level: 'pattern', Demo: StatDemo },
  { name: 'callout', title: 'Callout', level: 'pattern', Demo: CalloutDemo },
  { name: 'empty-state', title: 'Empty state', level: 'pattern', Demo: EmptyStateDemo },
  { name: 'streak-dots', title: 'Streak dots', level: 'pattern', Demo: StreakDotsDemo },
  { name: 'chart-legend', title: 'Chart legend', level: 'pattern', Demo: ChartLegendDemo },
  { name: 'button-row', title: 'Button row', level: 'pattern', Demo: ButtonRowDemo },
  { name: 'quick-add', title: 'Quick add', level: 'pattern', Demo: QuickAddDemo },
  { name: 'load-more', title: 'Load more', level: 'pattern', Demo: LoadMoreDemo },
  { name: 'form-field', title: 'Form field', level: 'pattern', Demo: FormFieldDemo },
  { name: 'money-input', title: 'Money input', level: 'pattern', Demo: MoneyInputDemo },
  { name: 'date-field', title: 'Date field', level: 'pattern', Demo: DateFieldDemo },
  { name: 'search-bar', title: 'Search bar', level: 'pattern', Demo: SearchBarDemo },
  { name: 'filter-chips', title: 'Filter chips', level: 'pattern', Demo: FilterChipsDemo },
  { name: 'toast', title: 'Toast', level: 'pattern', Demo: ToastDemo },
  { name: 'confirm-dialog', title: 'Confirm dialog', level: 'pattern', Demo: ConfirmDialogDemo },
  { name: 'action-menu', title: 'Action menu', level: 'pattern', Demo: ActionMenuDemo },
  { name: 'tooltip', title: 'Tooltip', level: 'pattern', Demo: TooltipDemo },
  { name: 'accordion-item', title: 'Accordion item', level: 'pattern', Demo: AccordionItemDemo },
  { name: 'screen-shell', title: 'Screen shell', level: 'layout', Demo: ScreenShellDemo },
  { name: 'tabbed-screen', title: 'Tabbed screen', level: 'layout', Demo: TabbedScreenDemo },
  { name: 'sheet-screen', title: 'Sheet screen', level: 'layout', Demo: SheetScreenDemo },
  { name: 'split-view', title: 'Split view', level: 'layout', Demo: SplitViewDemo },
  { name: 'spec-screen', title: 'Spec screen', level: 'layout', Demo: SpecScreenDemo },
  ...SPEC_DEMOS.map((d) => ({ ...d, level: 'spec' as const })),
];

export const LEVEL_TITLES: Record<DemoLevel, string> = {
  tokens: 'Tokens',
  atom: 'Atoms',
  pattern: 'Patterns',
  block: 'Blocks',
  layout: 'Layouts',
  spec: 'View specs',
};
