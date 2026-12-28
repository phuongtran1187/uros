import { Copy, Pencil, Trash2 } from 'lucide-react-native';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function DropdownMenuDemo() {
  const [sort, setSort] = useState('newest');
  const [showTransfers, setShowTransfers] = useState(true);
  return (
    <>
      <Demo label="Transaction actions">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Text>Tác vụ giao dịch</Text>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuLabel>Ăn trưa cùng đội thiết kế</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <Icon as={Pencil} className="size-4 text-fg-secondary" />
                <Text>Sửa</Text>
                <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Icon as={Copy} className="size-4 text-fg-secondary" />
                <Text>Nhân bản</Text>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Icon as={Trash2} className="size-4 text-loss-fg" />
              <Text>Xoá giao dịch</Text>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Demo>
      <Demo label="Radio and checkbox">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">
              <Text>Sắp xếp và lọc</Text>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuLabel>Sắp xếp theo</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              <DropdownMenuRadioItem value="newest">
                <Text>Mới nhất</Text>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="amount">
                <Text>Số tiền lớn nhất</Text>
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={showTransfers} onCheckedChange={setShowTransfers}>
              <Text>Hiện khoản chuyển tiền</Text>
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Demo>
    </>
  );
}
