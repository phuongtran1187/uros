import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

const TONES = ['neutral', 'brand', 'gain', 'loss', 'warning', 'info'] as const;
const VARIANTS = ['solid', 'soft', 'outline'] as const;

export function BadgeDemo() {
  return (
    <>
      {VARIANTS.map((v) => (
        <Demo key={v} label={v}>
          {TONES.map((t) => (
            <Badge key={t} tone={t} variant={v}>
              <Text>{t}</Text>
            </Badge>
          ))}
        </Demo>
      ))}
      <Demo label="Long Vietnamese label">
        <Badge tone="warning">
          <Text>Sắp đến hạn thanh toán</Text>
        </Badge>
      </Demo>
    </>
  );
}
