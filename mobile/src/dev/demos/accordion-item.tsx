import { AccordionItem } from '@/components/patterns/accordion-item';
import { ListRow } from '@/components/patterns/list-row';
import { Accordion } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { ValueText } from '@/components/ui/value-text';

import { Demo } from '../preview-screen';

const vnd = (amount_minor: number) => ({ kind: 'money', amount_minor, currency: 'VND' }) as const;

export function AccordionItemDemo() {
  return (
    <Demo label="Spending by category" className="block">
      <Accordion type="multiple" defaultValue={['food']} className="w-full">
        <AccordionItem
          value="food"
          title="Ăn uống"
          subtitle="18 giao dịch"
          trailing={<ValueText value={vnd(-6200000)} variant="label" />}
        >
          <ListRow title="Ăn trưa cùng đội thiết kế" trailing={vnd(-185000)} />
          <ListRow title="Cà phê" trailing={vnd(-45000)} />
        </AccordionItem>
        <AccordionItem
          value="bills"
          title="Hoá đơn điện, nước, internet và truyền hình cáp tháng 12"
          trailing={
            <Badge tone="warning">
              <Text>Vượt</Text>
            </Badge>
          }
        >
          <Text>Tiền điện tăng 24% so với tháng trước.</Text>
        </AccordionItem>
        <AccordionItem value="other" title="Khác" disabled>
          <Text>—</Text>
        </AccordionItem>
      </Accordion>
    </Demo>
  );
}
