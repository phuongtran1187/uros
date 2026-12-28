import { Plus } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { ICON_NAMES } from '@/components/ui/icon-names';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function IconDemo() {
  return (
    <>
      <Demo label="By component (as)">
        <Icon as={Plus} />
        <Icon as={Plus} className="size-8 text-brand-fg" />
        <Icon as={Plus} className="size-4 text-fg-tertiary" />
      </Demo>
      <Demo label="Tones">
        <Icon name="trending-up" className="text-gain-fg" />
        <Icon name="trending-down" className="text-loss-fg" />
        <Icon name="alert-triangle" className="text-warning" />
        <Icon name="info" className="text-info" />
      </Demo>
      <Demo label="Unknown name (renders nothing)">
        <Text tone="secondary">[</Text>
        <Icon name="does-not-exist" />
        <Text tone="secondary">]</Text>
      </Demo>
      <Demo label={`Allow-list (${ICON_NAMES.length})`}>
        {ICON_NAMES.map((n) => (
          <View key={n} className="w-20 items-center gap-1">
            <Icon name={n} />
            <Text variant="overline" tone="tertiary" numberOfLines={1} className="normal-case">
              {n}
            </Text>
          </View>
        ))}
      </Demo>
    </>
  );
}
