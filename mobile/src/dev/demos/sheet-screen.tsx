import { useState } from 'react';

import { SheetScreen } from '@/components/layout/sheet-screen';
import { ButtonRow } from '@/components/patterns/button-row';
import { DateField } from '@/components/patterns/date-field';
import { FilterChips } from '@/components/patterns/filter-chips';
import { FormField } from '@/components/patterns/form-field';
import { MoneyInput } from '@/components/patterns/money-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';
import { ScreenFrame } from './frame';

export function SheetScreenDemo() {
  const [amount, setAmount] = useState<number | null>(null);
  const [day, setDay] = useState<string | null>('2026-12-29');
  const [kind, setKind] = useState(['expense']);
  const [closed, setClosed] = useState(0);
  return (
    <Demo label={`New transaction form (closed ${closed}×)`} className="flex-col">
      <ScreenFrame tall>
        <SheetScreen
          safeArea={false}
          title="Giao dịch mới"
          closeLabel="Đóng"
          onClose={() => setClosed((n) => n + 1)}
          footer={
            <ButtonRow align="stretch">
              <Button variant="outline" onPress={() => setClosed((n) => n + 1)}>
                <Text>Huỷ</Text>
              </Button>
              <Button disabled={!amount}>
                <Text>Lưu</Text>
              </Button>
            </ButtonRow>
          }
        >
          <FilterChips
            items={[
              { value: 'expense', label: 'Chi' },
              { value: 'income', label: 'Thu' },
              { value: 'transfer', label: 'Chuyển khoản' },
            ]}
            selected={kind}
            onChange={(next) => next.length && setKind(next)}
            accessibilityLabel="Loại giao dịch"
          />
          <FormField label="Số tiền" required>
            {(field) => (
              <MoneyInput
                {...field}
                value={amount}
                currency="VND"
                onChange={setAmount}
                placeholder="0"
              />
            )}
          </FormField>
          <FormField label="Ngày">
            {(field) => (
              <DateField
                {...field}
                value={day}
                onChange={setDay}
                placeholder="Chọn ngày"
                doneLabel="Xong"
              />
            )}
          </FormField>
          <FormField label="Ghi chú">
            {(field) => <Input {...field} placeholder="Ví dụ: ăn trưa" />}
          </FormField>
        </SheetScreen>
      </ScreenFrame>
    </Demo>
  );
}
