import { Download, Settings } from 'lucide-react-native';

import { Tooltip } from '@/components/patterns/tooltip';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function TooltipDemo() {
  return (
    <>
      <Demo label="Hover or Tab to an icon (web only; native shows the button alone)">
        <Tooltip content="Xuất CSV">
          <IconButton icon={Download} accessibilityLabel="Xuất CSV" variant="outline" />
        </Tooltip>
        <Tooltip content="Cài đặt giao diện, ngôn ngữ và bảo mật" side="bottom">
          <IconButton icon={Settings} accessibilityLabel="Cài đặt" variant="outline" />
        </Tooltip>
      </Demo>
      <Text variant="caption" tone="tertiary">
        Tooltips never carry the only copy of a label: each button also has its accessibility label.
      </Text>
    </>
  );
}
