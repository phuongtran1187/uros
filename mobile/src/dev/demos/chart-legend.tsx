import { ChartLegend } from '@/components/patterns/chart-legend';

import { Demo } from '../preview-screen';

const vnd = (amount_minor: number) => ({ kind: 'money', amount_minor, currency: 'VND' }) as const;

export function ChartLegendDemo() {
  return (
    <>
      <Demo label="Row" className="flex-col">
        <ChartLegend
          items={[
            { label: 'Thu', tone: 'gain' },
            { label: 'Chi', tone: 'loss' },
            { label: 'Ngân sách', tone: 'neutral' },
            { label: 'Mục tiêu', tone: 'brand' },
          ]}
        />
      </Demo>
      <Demo label="Column with values; long label" className="flex-col">
        <ChartLegend
          layout="column"
          items={[
            { label: 'Ăn uống', tone: 'warning', value: vnd(6200000) },
            { label: 'Đi lại', tone: 'info', value: vnd(1450000) },
            {
              label: 'Hoá đơn điện, nước, internet và truyền hình cáp',
              tone: 'brand',
              value: vnd(2310000),
            },
            { label: 'Khác', tone: 'neutral', value: vnd(890000) },
          ]}
        />
      </Demo>
    </>
  );
}
