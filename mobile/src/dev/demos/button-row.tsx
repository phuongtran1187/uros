import { ButtonRow } from '@/components/patterns/button-row';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

// An array, not a component: ButtonRow sizes each child it is given.
function two() {
  return [
    <Button key="a" variant="secondary">
      <Text>Xuất CSV</Text>
    </Button>,
    <Button key="b">
      <Text>Hỏi trợ lý</Text>
    </Button>,
  ];
}

export function ButtonRowDemo() {
  return (
    <>
      {(['start', 'end', 'between', 'stretch'] as const).map((align) => (
        <Demo key={align} label={align} className="flex-col">
          <ButtonRow align={align}>{two()}</ButtonRow>
        </Demo>
      ))}
      <Demo label="Wraps when labels are long" className="flex-col">
        <ButtonRow align="stretch">
          <Button variant="outline">
            <Text>Ghi nhận thanh toán tháng này</Text>
          </Button>
          <Button variant="secondary">
            <Text>Bỏ qua kỳ này</Text>
          </Button>
          <Button variant="destructive">
            <Text>Huỷ đăng ký</Text>
          </Button>
        </ButtonRow>
      </Demo>
    </>
  );
}
