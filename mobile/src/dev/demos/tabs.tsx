import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Text } from '@/components/ui/text';
import { useState } from 'react';

import { Demo } from '../preview-screen';

export function TabsDemo() {
  const [value, setValue] = useState('expense');
  const [range, setRange] = useState('a');
  return (
    <>
      <Demo label="Controlled" className="block">
        <Tabs value={value} onValueChange={setValue}>
          <TabsList>
            <TabsTrigger value="expense">
              <Text>Chi tiêu</Text>
            </TabsTrigger>
            <TabsTrigger value="income">
              <Text>Thu nhập</Text>
            </TabsTrigger>
            <TabsTrigger value="transfer">
              <Text>Chuyển tiền</Text>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="expense">
            <Text tone="secondary">Tổng chi tháng này: 12.480.000 ₫ trên 9 danh mục.</Text>
          </TabsContent>
          <TabsContent value="income">
            <Text tone="secondary">Lương và thưởng dự án: 32.000.000 ₫.</Text>
          </TabsContent>
          <TabsContent value="transfer">
            <Text tone="secondary">
              4 khoản chuyển giữa các tài khoản, không tính vào chi tiêu.
            </Text>
          </TabsContent>
        </Tabs>
      </Demo>
      <Demo label="With disabled trigger" className="block">
        <Tabs value={range} onValueChange={setRange}>
          <TabsList>
            <TabsTrigger value="a">
              <Text>Tuần</Text>
            </TabsTrigger>
            <TabsTrigger value="b" disabled>
              <Text>Quý</Text>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="a">
            <Text tone="secondary">Xem theo tuần.</Text>
          </TabsContent>
        </Tabs>
      </Demo>
    </>
  );
}
