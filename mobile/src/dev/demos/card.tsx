import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function CardDemo() {
  const [n, setN] = React.useState(0);
  return (
    <>
      <Demo label="Static (style and density apply)" className="flex-col items-stretch">
        <Card>
          <CardHeader>
            <CardTitle>Số dư tháng này</CardTitle>
            <Text variant="caption" tone="secondary">
              Cập nhật lúc 09:30
            </Text>
          </CardHeader>
          <CardContent>
            <Text variant="display">12.450.000 ₫</Text>
          </CardContent>
          <CardFooter>
            <Button size="sm" variant="secondary">
              <Text>Chi tiết</Text>
            </Button>
          </CardFooter>
        </Card>
      </Demo>
      <Demo label="Pressable" className="flex-col items-stretch">
        <Card onPress={() => setN((c) => c + 1)} accessibilityLabel="Mục tiêu tiết kiệm">
          <CardTitle>Mục tiêu tiết kiệm (pressed {n})</CardTitle>
          <Text tone="secondary">Chạm để mở</Text>
        </Card>
        <Card onPress={() => {}} disabled>
          <CardTitle>Disabled</CardTitle>
        </Card>
      </Demo>
      <Demo label="Long text" className="flex-col items-stretch">
        <Card>
          <CardTitle>
            Khoản chi định kỳ hàng tháng cho tiền điện, nước, internet và truyền hình cáp
          </CardTitle>
        </Card>
      </Demo>
    </>
  );
}
