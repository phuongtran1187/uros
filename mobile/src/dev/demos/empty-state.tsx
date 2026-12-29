import { useState } from 'react';

import { EmptyState } from '@/components/patterns/empty-state';
import { Card } from '@/components/ui/card';

import { Demo } from '../preview-screen';

export function EmptyStateDemo() {
  const [n, setN] = useState(0);
  return (
    <>
      <Demo label={`With action (pressed ${n})`} className="flex-col">
        <Card>
          <EmptyState
            icon="receipt"
            title="Chưa có giao dịch"
            body="Giao dịch bạn ghi sẽ hiện ở đây."
            actionLabel="Thêm giao dịch"
            onAction={() => setN((c) => c + 1)}
          />
        </Card>
      </Demo>
      <Demo label="Title only; long text" className="flex-col">
        <EmptyState title="Không có kết quả" />
        <EmptyState
          icon="search"
          title="Không tìm thấy giao dịch nào khớp với từ khoá và bộ lọc bạn đã chọn"
          body="Thử bỏ bớt bộ lọc danh mục hoặc chọn khoảng thời gian dài hơn, ví dụ ba tháng gần nhất."
        />
      </Demo>
    </>
  );
}
