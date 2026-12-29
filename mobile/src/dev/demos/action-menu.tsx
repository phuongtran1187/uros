import { Copy, MoreHorizontal, Pencil, Share2, Trash2 } from 'lucide-react-native';
import { useState } from 'react';

import { ActionMenu } from '@/components/patterns/action-menu';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

const ITEMS = [
  { id: 'edit', label: 'Sửa', icon: Pencil },
  { id: 'duplicate', label: 'Nhân bản', icon: Copy },
  { id: 'share', label: 'Chia sẻ', icon: Share2, disabled: true },
  { id: 'delete', label: 'Xoá giao dịch', icon: Trash2, destructive: true },
];

export function ActionMenuDemo() {
  const [picked, setPicked] = useState('—');
  return (
    <Demo label={`Dropdown on web/Android, action sheet on iOS (picked: ${picked})`}>
      <ActionMenu
        items={ITEMS}
        onSelect={setPicked}
        title="Ăn trưa cùng đội thiết kế"
        cancelLabel="Huỷ"
      >
        <IconButton icon={MoreHorizontal} accessibilityLabel="Tác vụ" variant="outline" />
      </ActionMenu>
      <ActionMenu items={ITEMS} onSelect={setPicked} cancelLabel="Huỷ">
        <Button variant="secondary">
          <Text>Tác vụ</Text>
        </Button>
      </ActionMenu>
    </Demo>
  );
}
