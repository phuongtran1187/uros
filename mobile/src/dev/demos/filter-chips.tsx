import { useState } from 'react';

import { FilterChips } from '@/components/patterns/filter-chips';

import { Demo } from '../preview-screen';

const CATEGORIES = [
  { value: 'food', label: 'Ăn uống' },
  { value: 'transport', label: 'Đi lại' },
  { value: 'bills', label: 'Hoá đơn' },
  { value: 'subs', label: 'Đăng ký' },
  { value: 'shopping', label: 'Mua sắm' },
  { value: 'health', label: 'Sức khoẻ và thể thao' },
  { value: 'other', label: 'Khác' },
];

export function FilterChipsDemo() {
  const [single, setSingle] = useState<string[]>(['food']);
  const [multi, setMulti] = useState<string[]>([]);
  return (
    <>
      <Demo label={`Single (${single.join(', ') || 'none'})`} className="flex-col">
        <FilterChips
          items={CATEGORIES}
          selected={single}
          onChange={setSingle}
          accessibilityLabel="Lọc theo danh mục"
        />
      </Demo>
      <Demo label={`Multiple (${multi.join(', ') || 'none'})`} className="flex-col">
        <FilterChips
          items={CATEGORIES}
          selected={multi}
          onChange={setMulti}
          multiple
          accessibilityLabel="Lọc theo danh mục"
        />
      </Demo>
    </>
  );
}
