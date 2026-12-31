import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Demo label="Uncontrolled">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">
              <Text>Sửa giao dịch</Text>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Sửa giao dịch</DialogTitle>
              <DialogDescription>
                Thay đổi ghi chú hoặc danh mục. Số dư tài khoản được tính lại sau khi lưu.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">
                  <Text>Huỷ</Text>
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>
                  <Text>Lưu</Text>
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Demo>
      <Demo label="Controlled, long text, destructive">
        <Button variant="outline" onPress={() => setOpen(true)}>
          <Text>Mở điều khoản đồng bộ</Text>
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Xoá toàn bộ dữ liệu giao dịch trong tháng mười hai</DialogTitle>
              <DialogDescription>
                Hành động này xoá 128 giao dịch, 4 khoản chuyển tiền và các ghi chú đính kèm khỏi
                kho dữ liệu của bạn. Các thiết bị khác sẽ nhận thay đổi ở lần đồng bộ kế tiếp và bạn
                không thể hoàn tác.
              </DialogDescription>
            </DialogHeader>
            <View className="gap-2">
              <Text tone="secondary">
                Hãy xuất bản sao lưu trước nếu bạn muốn giữ lại số liệu để đối chiếu sau này.
              </Text>
            </View>
            <DialogFooter>
              <Button variant="outline" onPress={() => setOpen(false)}>
                <Text>Giữ lại</Text>
              </Button>
              <Button variant="destructive" onPress={() => setOpen(false)}>
                <Text>Xoá dữ liệu</Text>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Demo>
    </>
  );
}
