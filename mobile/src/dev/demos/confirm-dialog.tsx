import { useState } from 'react';

import { ConfirmDialog } from '@/components/patterns/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function ConfirmDialogDemo() {
  const [open, setOpen] = useState<'delete' | 'pay' | null>(null);
  const [log, setLog] = useState('—');
  return (
    <>
      <Demo label={`Last confirmed: ${log}`}>
        <Button variant="destructive" onPress={() => setOpen('delete')}>
          <Text>Xoá giao dịch</Text>
        </Button>
        <Button variant="outline" onPress={() => setOpen('pay')}>
          <Text>Ghi nhận thanh toán</Text>
        </Button>
      </Demo>
      <ConfirmDialog
        open={open === 'delete'}
        onOpenChange={(o) => setOpen(o ? 'delete' : null)}
        title="Xoá giao dịch này?"
        message="Giao dịch sẽ bị xoá và số dư tài khoản được tính lại. Bạn không thể hoàn tác."
        confirmLabel="Xoá"
        cancelLabel="Huỷ"
        destructive
        onConfirm={() => setLog('delete')}
      />
      <ConfirmDialog
        open={open === 'pay'}
        onOpenChange={(o) => setOpen(o ? 'pay' : null)}
        title="Ghi nhận thanh toán đăng ký?"
        message="Kỳ thanh toán chuyển sang tháng sau."
        confirmLabel="Ghi nhận"
        cancelLabel="Để sau"
        onConfirm={() => setLog('pay')}
      />
    </>
  );
}
