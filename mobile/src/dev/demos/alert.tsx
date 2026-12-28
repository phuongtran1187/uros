import { AlertTriangle, Info } from 'lucide-react-native';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { Demo } from '../preview-screen';

export function AlertDemo() {
  return (
    <>
      <Demo label="Default" className="block">
        <Alert icon={Info}>
          <AlertTitle>Đã đồng bộ</AlertTitle>
          <AlertDescription>Dữ liệu được cập nhật lúc 08:42 từ máy chủ nhà.</AlertDescription>
        </Alert>
      </Demo>
      <Demo label="Destructive, long text" className="block">
        <Alert icon={AlertTriangle} variant="destructive">
          <AlertTitle>Không thể ghi nhận khoản thanh toán đăng ký</AlertTitle>
          <AlertDescription>
            Tài khoản Visa không đủ số dư để ghi 2.490.000 ₫ cho gói lưu trữ hằng năm. Hãy chọn tài
            khoản khác hoặc nạp thêm tiền rồi thử lại.
          </AlertDescription>
        </Alert>
      </Demo>
    </>
  );
}
