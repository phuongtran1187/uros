import { useState } from 'react';

import { DateField } from '@/components/patterns/date-field';
import { FormField } from '@/components/patterns/form-field';
import { MoneyInput } from '@/components/patterns/money-input';
import { Input } from '@/components/ui/input';

import { Demo } from '../preview-screen';

export function FormFieldDemo() {
  const [note, setNote] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [day, setDay] = useState<string | null>('2026-12-29');
  return (
    <>
      <Demo label="A small transaction form" className="flex-col">
        <FormField
          label="Số tiền"
          required
          error={amount === 0 ? 'Số tiền phải lớn hơn 0' : undefined}
          hint="Nhập 0 để xem lỗi"
        >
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
        <FormField label="Ghi chú" hint="Không bắt buộc">
          {(field) => (
            <Input
              {...field}
              value={note}
              onChangeText={setNote}
              placeholder="Ví dụ: ăn trưa cùng đội"
            />
          )}
        </FormField>
      </Demo>
      <Demo label="Error; long label" className="flex-col">
        <FormField
          label="Tên tài khoản hiển thị trong danh sách và trên các báo cáo hàng tháng"
          error="Tên này đã được dùng cho một tài khoản khác"
        >
          {(field) => <Input {...field} defaultValue="Techcombank" />}
        </FormField>
      </Demo>
    </>
  );
}
