import { Calendar } from 'lucide-react-native';
import * as React from 'react';

import { Chip } from '@/components/ui/chip';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

const OPTIONS = ['Tất cả', 'Ăn uống', 'Đi lại', 'Giáo dục'];

export function ChipDemo() {
  const [selected, setSelected] = React.useState('Tất cả');
  return (
    <>
      <Demo label="Single select (style and density apply)">
        {OPTIONS.map((o) => (
          <Chip key={o} selected={o === selected} onPress={() => setSelected(o)}>
            <Text>{o}</Text>
          </Chip>
        ))}
      </Demo>
      <Demo label="Leading icon">
        <Chip icon={Calendar}>
          <Text>Tháng này</Text>
        </Chip>
        <Chip icon={Calendar} selected>
          <Text>Tháng này</Text>
        </Chip>
      </Demo>
      <Demo label="Disabled">
        <Chip disabled>
          <Text>Disabled</Text>
        </Chip>
        <Chip disabled selected>
          <Text>Selected</Text>
        </Chip>
      </Demo>
      <Demo label="Long label">
        <Chip>
          <Text numberOfLines={1}>Chi phí sinh hoạt hàng tháng của gia đình</Text>
        </Chip>
      </Demo>
    </>
  );
}
