import { Kbd } from '@/components/ui/kbd';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function KbdDemo() {
  return (
    <>
      <Demo label="Keys">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
        <Kbd>Esc</Kbd>
        <Kbd>Shift</Kbd>
      </Demo>
      <Demo label="In a sentence">
        <Text>Nhấn</Text>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
        <Text>để tìm kiếm</Text>
      </Demo>
    </>
  );
}
