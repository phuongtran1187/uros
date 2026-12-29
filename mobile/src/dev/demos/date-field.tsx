import { useState } from 'react';

import { DateField } from '@/components/patterns/date-field';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function DateFieldDemo() {
  const [day, setDay] = useState<string | null>(null);
  const [due, setDue] = useState<string | null>('2026-12-31');
  return (
    <>
      <Demo label={`Empty → pick (value: ${day ?? 'null'})`} className="flex-col">
        <DateField
          value={day}
          onChange={setDay}
          placeholder="Chọn ngày"
          accessibilityLabel="Ngày giao dịch"
          doneLabel="Xong"
        />
      </Demo>
      <Demo label="Limited to this month" className="flex-col">
        <DateField
          value={due}
          onChange={setDue}
          placeholder="Chọn ngày"
          accessibilityLabel="Hạn chót"
          minimumDate="2026-12-01"
          maximumDate="2026-12-31"
          doneLabel="Xong"
        />
        <Text variant="caption" tone="tertiary">
          value: {due}
        </Text>
      </Demo>
      <Demo label="Invalid · disabled" className="flex-col">
        <DateField
          value={null}
          onChange={() => {}}
          placeholder="Bắt buộc"
          accessibilityLabel="Ngày"
          invalid
        />
        <DateField
          value="2026-12-12"
          onChange={() => {}}
          placeholder="Chọn ngày"
          accessibilityLabel="Ngày"
          disabled
        />
      </Demo>
    </>
  );
}
