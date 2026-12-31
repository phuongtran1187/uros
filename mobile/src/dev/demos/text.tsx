import { Text, type TextTone } from '@/components/ui/text';

import { Demo } from '../preview-screen';

const VARIANTS = [
  'display-l',
  'display',
  'title',
  'body-l',
  'body',
  'label',
  'caption',
  'overline',
] as const;
const TONES: TextTone[] = [
  'default',
  'secondary',
  'tertiary',
  'disabled',
  'brand',
  'gain',
  'loss',
  'warning',
  'info',
];

export function TextDemo() {
  return (
    <>
      <Demo label="Variants" className="flex-col items-start gap-1">
        {VARIANTS.map((v) => (
          <Text key={v} variant={v}>
            {v} · Số dư tháng này
          </Text>
        ))}
      </Demo>
      <Demo label="Tones" className="flex-col items-start gap-1">
        {TONES.map((t) => (
          <Text key={t} tone={t}>
            {t} · Tiền ăn trưa
          </Text>
        ))}
      </Demo>
      <Demo label="Tabular digits" className="flex-col items-start gap-0">
        <Text tabular>1.111.111 ₫</Text>
        <Text tabular>8.888.888 ₫</Text>
      </Demo>
      <Demo label="Long text wraps">
        <Text>
          Đăng ký Claude đến hạn vào ngày mai và thẻ VIB đã gần chạm hạn mức, hãy kiểm tra trước khi
          thanh toán.
        </Text>
      </Demo>
    </>
  );
}
