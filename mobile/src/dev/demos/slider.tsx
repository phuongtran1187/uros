import { useState } from 'react';
import { View } from 'react-native';

import { Slider } from '@/components/ui/slider';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function SliderDemo() {
  const [value, setValue] = useState(40);
  const [ends, setEnds] = useState(0);
  const [price, setPrice] = useState(2.5);
  return (
    <>
      <Demo label="Controlled (commits on release)" className="flex-col items-stretch">
        <View className="gap-1">
          <Text variant="label">Mục tiêu tiết kiệm hằng tháng: {value}%</Text>
          <Slider
            accessibilityLabel="Mục tiêu tiết kiệm hằng tháng"
            value={value}
            step={5}
            onValueChange={setValue}
            onValueChangeEnd={() => setEnds((n) => n + 1)}
          />
          <Text variant="caption" tone="tertiary">
            Released {ends} times. Arrow keys, Home and End work on web.
          </Text>
        </View>
      </Demo>
      <Demo label="Decimals, custom range" className="flex-col items-stretch">
        <Text variant="label">{price.toFixed(1)}</Text>
        <Slider
          accessibilityLabel="Price"
          value={price}
          min={1}
          max={5}
          step={0.5}
          onValueChange={setPrice}
        />
      </Demo>
      <Demo label="Disabled" className="flex-col items-stretch">
        <Slider accessibilityLabel="Disabled" value={60} disabled />
      </Demo>
    </>
  );
}
