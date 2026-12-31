import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function AlertDialogDemo() {
  return (
    <>
      <Demo label="Destructive confirm">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">
              <Text>Xoá giao dịch</Text>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xoá giao dịch này?</AlertDialogTitle>
              <AlertDialogDescription>
                Giao dịch &ldquo;Ăn trưa cùng đội thiết kế, 185.000 ₫&rdquo; sẽ bị xoá và số dư tài
                khoản Techcombank được tính lại. Bạn không thể hoàn tác.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                <Text>Huỷ</Text>
              </AlertDialogCancel>
              <AlertDialogAction variant="destructive">
                <Text>Xoá</Text>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Demo>
      <Demo label="Non-destructive confirm">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">
              <Text>Ghi nhận thanh toán</Text>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Ghi nhận thanh toán đăng ký?</AlertDialogTitle>
              <AlertDialogDescription>
                Netflix, 260.000 ₫ sẽ được ghi vào tài khoản Visa và kỳ thanh toán chuyển sang tháng
                sau.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                <Text>Để sau</Text>
              </AlertDialogCancel>
              <AlertDialogAction>
                <Text>Ghi nhận</Text>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Demo>
    </>
  );
}
