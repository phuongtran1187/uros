import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function CollapsibleDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Demo label="Controlled" className="block">
      <Collapsible open={open} onOpenChange={setOpen} className="gap-2">
        <View className="flex-row items-center justify-between gap-3">
          <Text variant="label" className="flex-1">
            Chi tiết 3 giao dịch gần nhất
          </Text>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" accessibilityLabel="Bật tắt chi tiết">
              <Icon as={ChevronDown} className="size-4 text-fg" />
            </Button>
          </CollapsibleTrigger>
        </View>
        <Text tone="secondary">Cà phê Highlands, 59.000 ₫</Text>
        <CollapsibleContent className="gap-2">
          <Text tone="secondary">Siêu thị WinMart, 412.000 ₫</Text>
          <Text tone="secondary">Chuyển khoản tiền nhà tháng mười hai, 6.500.000 ₫</Text>
        </CollapsibleContent>
      </Collapsible>
    </Demo>
  );
}
