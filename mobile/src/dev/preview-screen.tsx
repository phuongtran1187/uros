import { useLocalSearchParams } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { LOCALES, type Locale } from '@/lib/format/locale';
import { LocaleProvider } from '@/lib/format/locale-context';
import { cn } from '@/lib/utils';
import { useSetAppearance } from '@/theme/appearance-settings';
import { DENSITIES } from '@/theme/density';
import { ACCENTS, MODES, NEUTRALS, RADII } from '@/theme/presets';
import { STYLES } from '@/theme/style';
import type { Appearance } from '@/theme/appearance';

import { usePreview, type PreviewWidth } from './preview-context';
import { PreviewToolbar } from './preview-toolbar';

type Params = Partial<Record<keyof Appearance | 'width' | 'locale', string>>;

const oneOf = <T extends string>(value: string | undefined, options: readonly T[]) =>
  options.includes(value as T) ? (value as T) : undefined;

/** Lets a URL set the look, so simulator screenshots need no taps. */
function useParamsAsSettings() {
  const params = useLocalSearchParams<Params>();
  const setAppearance = useSetAppearance();
  const preview = usePreview();
  const key = JSON.stringify(params);
  useEffect(() => {
    const patch: Partial<Appearance> = {};
    const mode = oneOf(params.mode, MODES);
    const accent = oneOf(params.accent, ACCENTS);
    const neutral = oneOf(params.neutral, NEUTRALS);
    const radius = oneOf(params.radius, Object.keys(RADII) as (keyof typeof RADII)[]);
    const style = oneOf(params.style, STYLES);
    const density = oneOf(params.density, DENSITIES);
    if (mode) patch.mode = mode;
    if (accent) patch.accent = accent;
    if (neutral) patch.neutral = neutral;
    if (radius) patch.radius = radius;
    if (style) patch.style = style;
    if (density) patch.density = density;
    if (Object.keys(patch).length) setAppearance(patch);
    const width = oneOf<PreviewWidth>(params.width, ['phone', 'full']);
    const locale = oneOf<Locale>(params.locale, LOCALES);
    if (width || locale) preview.set({ ...(width && { width }), ...(locale && { locale }) });
    // Apply once per distinct URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

export function PreviewScreen({ title, children }: { title: string; children: ReactNode }) {
  useParamsAsSettings();
  const { width, locale } = usePreview();
  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <PreviewToolbar />
      <LocaleProvider locale={locale}>
        <ScrollView contentContainerClassName="pb-16">
          <View
            className={cn('w-full gap-6 p-5', width === 'phone' && 'max-w-[430px] self-center')}
          >
            <Text variant="title">{title}</Text>
            {children}
          </View>
        </ScrollView>
      </LocaleProvider>
    </SafeAreaView>
  );
}

/** One labelled example on a preview page. Row-wrapping by default; pass `flex-col` for a stretched column. */
export function Demo({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  // On native, flex-wrap stops a column from stretching its children, so columns never wrap.
  const column = className?.split(' ').includes('flex-col');
  return (
    <View className="gap-2">
      <Text variant="overline" tone="tertiary">
        {label}
      </Text>
      <View className={cn(column ? 'gap-3' : 'flex-row flex-wrap items-center gap-3', className)}>
        {children}
      </View>
    </View>
  );
}
