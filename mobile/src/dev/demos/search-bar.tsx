import { useState } from 'react';

import { SearchBar } from '@/components/patterns/search-bar';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function SearchBarDemo() {
  const [q, setQ] = useState('');
  const [submitted, setSubmitted] = useState('');
  return (
    <Demo label="Type, clear (× or Escape on web), submit" className="flex-col">
      <SearchBar
        value={q}
        onChangeText={setQ}
        onSubmit={setSubmitted}
        placeholder="Tìm giao dịch, ghi chú…"
        clearLabel="Xoá tìm kiếm"
      />
      <Text variant="caption" tone="tertiary">
        submitted: {submitted || '—'}
      </Text>
    </Demo>
  );
}
