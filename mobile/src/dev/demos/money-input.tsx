import { useState } from 'react';
import { View } from 'react-native';

import { MoneyInput } from '@/components/patterns/money-input';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

function Field({ currency, initial = null }: { currency: string; initial?: number | null }) {
  const [value, setValue] = useState<number | null>(initial);
  return (
    <View className="gap-1.5">
      <MoneyInput
        value={value}
        currency={currency}
        onChange={setValue}
        placeholder="0"
        accessibilityLabel={`Số tiền ${currency}`}
      />
      <Text variant="caption" tone="tertiary">
        amount_minor: {value === null ? 'null' : value}
      </Text>
    </View>
  );
}

export function MoneyInputDemo() {
  const [reset, setReset] = useState<number | null>(85000);
  return (
    <>
      <Demo
        label="VND (no decimals) · USD · EUR — switch language to see the marks change"
        className="flex-col"
      >
        <Field currency="VND" />
        <Field currency="USD" initial={1250} />
        <Field currency="EUR" />
      </Demo>
      <Demo label="Value set from outside" className="flex-col">
        <MoneyInput value={reset} currency="VND" onChange={setReset} accessibilityLabel="Số tiền" />
        <Button variant="secondary" size="sm" onPress={() => setReset(1250000)}>
          <Text>Đặt 1.250.000</Text>
        </Button>
      </Demo>
      <Demo label="Invalid · disabled" className="flex-col">
        <MoneyInput
          value={0}
          currency="VND"
          onChange={() => {}}
          invalid
          accessibilityLabel="Số tiền"
        />
        <MoneyInput
          value={500000}
          currency="VND"
          onChange={() => {}}
          editable={false}
          accessibilityLabel="Số tiền"
        />
      </Demo>
    </>
  );
}
