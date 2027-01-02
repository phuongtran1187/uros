import { useState } from 'react';

import { TabbedScreen } from '@/components/layout/tabbed-screen';
import { EmptyState } from '@/components/patterns/empty-state';
import { ListRow } from '@/components/patterns/list-row';
import { Stat } from '@/components/patterns/stat';

import { Demo } from '../preview-screen';
import { ScreenFrame } from './frame';

export function TabbedScreenDemo() {
  const [tab, setTab] = useState('overview');
  return (
    <Demo label="Finance tabs" className="flex-col">
      <ScreenFrame>
        <TabbedScreen
          safeArea={false}
          title="Tài chính"
          tabs={[
            { value: 'overview', label: 'Tổng quan' },
            { value: 'transactions', label: 'Giao dịch' },
            { value: 'budgets', label: 'Ngân sách' },
          ]}
          value={tab}
          onValueChange={setTab}
          renderTab={(value) =>
            value === 'overview' ? (
              <Stat
                label="Ròng tháng 12"
                value={{ kind: 'money', amount_minor: -1250000, currency: 'VND' }}
                size="lg"
              />
            ) : value === 'transactions' ? (
              <ListRow
                title="Netflix"
                leading={{ icon: 'repeat' }}
                trailing={{ kind: 'money', amount_minor: -260000, currency: 'VND' }}
              />
            ) : (
              <EmptyState
                icon="target"
                title="Chưa có ngân sách"
                body="Đặt hạn mức cho từng danh mục."
              />
            )
          }
        />
      </ScreenFrame>
    </Demo>
  );
}
