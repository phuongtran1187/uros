import { Stack } from '@/components/ui/stack';
import { Text } from '@/components/ui/text';
import { ValueText, type TypedValue } from '@/components/ui/value-text';

import { Demo } from '../preview-screen';

const KINDS: [string, TypedValue][] = [
  ['money VND', { kind: 'money', amount_minor: 12450000, currency: 'VND' }],
  ['money USD', { kind: 'money', amount_minor: 123456, currency: 'USD' }],
  ['money negative', { kind: 'money', amount_minor: -8900, currency: 'USD' }],
  ['number + unit', { kind: 'number', value: 1234.5, unit: 'km' }],
  ['percent', { kind: 'percent', value: 12.5 }],
  ['date', { kind: 'date', iso: '2026-12-12' }],
  ['duration', { kind: 'duration', seconds: 3900 }],
];

export function ValueTextDemo() {
  return (
    <>
      <Demo label="Kinds (switch locale in the toolbar)" className="flex-col items-stretch">
        {KINDS.map(([label, value]) => (
          <Stack key={label} direction="row" justify="between" align="baseline">
            <Text tone="secondary">{label}</Text>
            <ValueText value={value} />
          </Stack>
        ))}
      </Demo>
      <Demo label="sign always + toneBySign" className="flex-col items-stretch">
        {[1050, -1050, 0].map((n) => (
          <Stack key={n} direction="row" justify="between">
            <ValueText
              value={{ kind: 'money', amount_minor: n, currency: 'USD' }}
              sign="always"
              toneBySign
            />
            <ValueText value={{ kind: 'percent', value: n / 100 }} sign="always" toneBySign />
          </Stack>
        ))}
      </Demo>
      <Demo label="Date styles" className="flex-col items-stretch">
        {(['short', 'long', 'time', 'datetime', 'weekday'] as const).map((s) => (
          <ValueText key={s} value={{ kind: 'date', iso: '2026-12-12T14:30:00' }} dateStyle={s} />
        ))}
      </Demo>
      <Demo label="Variants (tabular digits)" className="flex-col items-stretch">
        <ValueText
          value={{ kind: 'money', amount_minor: 1234500, currency: 'VND' }}
          variant="display"
        />
        <ValueText
          value={{ kind: 'money', amount_minor: 1111111, currency: 'VND' }}
          variant="body-l"
          tone="secondary"
        />
        <ValueText value={{ kind: 'duration', seconds: 45 }} variant="caption" tone="tertiary" />
      </Demo>
    </>
  );
}
