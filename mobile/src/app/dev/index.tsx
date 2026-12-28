import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Uniwind, useCSSVariable, useUniwind } from 'uniwind';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

const ACCENTS = { pink: '#ff2d87', blue: '#3b82f6', teal: '#14b8a6' } as const;
const RADII = { none: 0, md: 12, full: 28 } as const;
type Accent = keyof typeof ACCENTS;
type Radius = keyof typeof RADII;

function pick<T extends object>(value: string | undefined, options: T, fallback: keyof T): keyof T {
  return value !== undefined && value in options ? (value as keyof T) : fallback;
}

// Runtime variables are kept per theme, so every change goes to both.
function setVariables(vars: Record<string, string | number>) {
  for (const theme of ['light', 'dark'] as const) Uniwind.updateCSSVariables(theme, vars);
}

/** Proves the stack before any real component exists: fonts, tokens,
 *  runtime theme changes, RNR, SVG and Reanimated, on iOS and web. */
export default function StackSmokeTest() {
  const params = useLocalSearchParams<{ mode?: string; accent?: string; radius?: string }>();
  const { theme } = useUniwind();
  const [accent, setAccent] = useState<Accent>(pick(params.accent, ACCENTS, 'pink'));
  const [radius, setRadius] = useState<Radius>(pick(params.radius, RADII, 'md'));

  useEffect(() => {
    if (params.mode === 'light' || params.mode === 'dark') Uniwind.setTheme(params.mode);
  }, [params.mode]);
  const brand = useCSSVariable('--color-brand');

  useEffect(() => setVariables({ '--color-brand': ACCENTS[accent] }), [accent]);
  useEffect(() => setVariables({ '--radius': RADII[radius] }), [radius]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView contentContainerClassName="gap-6 p-6">
        <Text className="font-sans-medium text-3xl">Stack smoke test</Text>

        <Section title="SVG (fill from a CSS variable)">
          <Svg width={64} height={64} viewBox="0 0 64 64">
            <Circle cx={32} cy={32} r={28} fill={typeof brand === 'string' ? brand : '#ff2d87'} />
          </Svg>
        </Section>

        <Section title="Reanimated">
          <Pulse />
        </Section>
        <Section title="Mode">
          {(['dark', 'light'] as const).map((t) => (
            <Choice key={t} label={t} active={theme === t} onPress={() => Uniwind.setTheme(t)} />
          ))}
        </Section>

        <Section title="Accent">
          {(Object.keys(ACCENTS) as Accent[]).map((a) => (
            <Choice key={a} label={a} active={accent === a} onPress={() => setAccent(a)} />
          ))}
        </Section>

        <Section title="Radius">
          {(Object.keys(RADII) as Radius[]).map((r) => (
            <Choice key={r} label={r} active={radius === r} onPress={() => setRadius(r)} />
          ))}
        </Section>

        <Section title="Fonts">
          <View className="gap-1">
            <Text className="font-sans text-base">
              HarmonyOS Sans Regular · Tiền ăn trưa 85.000 ₫
            </Text>
            <Text className="font-sans-medium text-base">HarmonyOS Sans Medium · −1.250.000 ₫</Text>
          </View>
        </Section>

        <Section title="Surfaces and opacity">
          <View className="rounded-lg border border-border bg-card p-4">
            <Text className="text-foreground">Card with rounded-lg (follows --radius)</Text>
          </View>
          <View className="rounded-sm bg-brand/20 p-4">
            <Text className="text-brand">bg-brand/20 · text-brand</Text>
          </View>
        </Section>

        <Section title="RNR Button">
          <Button>
            <Text>Primary</Text>
          </Button>
          <Button variant="secondary">
            <Text>Secondary</Text>
          </Button>
          <Button variant="outline">
            <Text>Outline</Text>
          </Button>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <Text className="font-sans-medium text-xs text-fg-secondary uppercase">{title}</Text>
      <View className="flex-row flex-wrap gap-3">{children}</View>
    </View>
  );
}

function Choice({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Button size="sm" variant={active ? 'default' : 'outline'} onPress={onPress}>
      <Text>{label}</Text>
    </Button>
  );
}

function Pulse() {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (!reduceMotion) opacity.value = withRepeat(withTiming(0.3, { duration: 800 }), -1, true);
  }, [opacity, reduceMotion]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View entering={FadeIn.duration(400)}>
      <Animated.View style={style} className="h-12 w-24 rounded-md bg-primary" />
    </Animated.View>
  );
}
