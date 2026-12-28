import * as React from 'react';

import { Link } from '@/components/ui/link';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function LinkDemo() {
  const [count, setCount] = React.useState(0);
  return (
    <>
      <Demo label="Standalone">
        <Link onPress={() => setCount((c) => c + 1)}>Xem tất cả giao dịch</Link>
        <Text tone="secondary">pressed {count}</Text>
      </Demo>
      <Demo label="Inline in a sentence" className="flex-col items-stretch">
        <Text>
          Bằng việc tiếp tục, bạn đồng ý với <Link onPress={() => {}}>điều khoản sử dụng</Link> và{' '}
          <Link onPress={() => {}}>chính sách bảo mật</Link> của chúng tôi.
        </Text>
      </Demo>
    </>
  );
}
