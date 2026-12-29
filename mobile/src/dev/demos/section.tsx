import { Section } from '@/components/patterns/section';
import { ListRow } from '@/components/patterns/list-row';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function SectionDemo() {
  return (
    <>
      <Demo label="With link" className="flex-col">
        <Section
          title="Gần đây"
          subtitle="7 ngày qua"
          trailingLabel="Xem tất cả"
          onTrailingPress={() => {}}
        >
          <ListRow
            title="Netflix"
            leading={{ icon: 'repeat' }}
            trailing={{ kind: 'money', amount_minor: -260000, currency: 'VND' }}
          />
          <ListRow
            title="Lương tháng 12"
            leading={{ icon: 'piggy-bank' }}
            tone="gain"
            trailing={{ kind: 'money', amount_minor: 32500000, currency: 'VND' }}
            toneBySign
          />
        </Section>
      </Demo>
      <Demo label="Without link; long title" className="flex-col">
        <Section
          title="Các khoản chi định kỳ hàng tháng cần xem lại trước khi gia hạn"
          trailingLabel="Ẩn vì không có onTrailingPress"
        >
          <Text tone="secondary">Nội dung</Text>
        </Section>
      </Demo>
    </>
  );
}
