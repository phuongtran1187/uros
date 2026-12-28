import { useState } from 'react';

import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

import { Demo } from '../preview-screen';

const RANGES = ['Ngày', 'Tuần', 'Tháng', 'Năm'];

export function ToggleGroupDemo() {
  const [range, setRange] = useState<string | undefined>('Tháng');
  const [days, setDays] = useState<string[]>(['T2', 'T4']);
  const [size, setSize] = useState<string | undefined>('sm');
  return (
    <>
      <Demo label="Single (segmented), sizes follow density" className="flex-col items-start">
        {(['sm', 'md', 'lg'] as const).map((s) => (
          <ToggleGroup key={s} type="single" size={s} value={range} onValueChange={setRange}>
            {RANGES.map((r) => (
              <ToggleGroupItem key={r} value={r} aria-label={r}>
                <Text>{r}</Text>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ))}
      </Demo>
      <Demo label="Multiple" className="flex-col items-start">
        <ToggleGroup type="multiple" value={days} onValueChange={setDays}>
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
            <ToggleGroupItem key={d} value={d} aria-label={d}>
              <Text>{d}</Text>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Demo>
      <Demo label="Long labels, disabled item" className="flex-col items-stretch">
        <ToggleGroup type="single" value={size} onValueChange={setSize}>
          <ToggleGroupItem value="sm" aria-label="Chi tiêu">
            <Text numberOfLines={2}>Chi tiêu hằng ngày</Text>
          </ToggleGroupItem>
          <ToggleGroupItem value="md" aria-label="Thu nhập">
            <Text numberOfLines={2}>Thu nhập và khoản nhận được</Text>
          </ToggleGroupItem>
          <ToggleGroupItem value="lg" disabled aria-label="Tiết kiệm">
            <Text>Tiết kiệm</Text>
          </ToggleGroupItem>
        </ToggleGroup>
      </Demo>
    </>
  );
}
