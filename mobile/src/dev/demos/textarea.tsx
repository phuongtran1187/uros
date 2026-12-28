import { useState } from 'react';

import { Textarea } from '@/components/ui/textarea';

import { Demo } from '../preview-screen';

export function TextareaDemo() {
  const [note, setNote] = useState('');
  return (
    <>
      <Demo label="States" className="flex-col items-stretch">
        <Textarea placeholder="Default" />
        <Textarea placeholder="Disabled" editable={false} />
        <Textarea defaultValue="Ghi chú bắt buộc phải có" invalid />
      </Demo>
      <Demo label="Controlled, long text" className="flex-col items-stretch">
        <Textarea placeholder="Ghi chú cho giao dịch này" value={note} onChangeText={setNote} />
      </Demo>
    </>
  );
}
