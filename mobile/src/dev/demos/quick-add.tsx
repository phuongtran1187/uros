import { useState } from 'react';

import { QuickAdd } from '@/components/patterns/quick-add';

import { Demo } from '../preview-screen';

export function QuickAddDemo() {
  const [n, setN] = useState(0);
  return (
    <Demo label={`States (pressed ${n})`} className="flex-col">
      <QuickAdd
        label="Thêm giao dịch"
        hint="Ghi một khoản thu hoặc chi"
        onPress={() => setN((c) => c + 1)}
      />
      <QuickAdd label="Thêm việc" icon="list-checks" onPress={() => setN((c) => c + 1)} />
      <QuickAdd label="Disabled (no action in a spec)" disabled />
    </Demo>
  );
}
