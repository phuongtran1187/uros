import { Plus } from 'lucide-react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

const VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const;

export function ButtonDemo() {
  return (
    <>
      <Demo label="Variants">
        {VARIANTS.map((v) => (
          <Button key={v} variant={v}>
            <Text>{v}</Text>
          </Button>
        ))}
      </Demo>
      <Demo label="Sizes (heights follow density)">
        <Button size="sm">
          <Text>Small</Text>
        </Button>
        <Button size="md">
          <Text>Medium</Text>
        </Button>
        <Button size="lg">
          <Text>Large</Text>
        </Button>
        <Button size="icon" variant="secondary" accessibilityLabel="Add transaction">
          <Plus size={18} className="text-fg" />
        </Button>
      </Demo>
      <Demo label="Disabled">
        <Button disabled>
          <Text>Primary</Text>
        </Button>
        <Button disabled variant="secondary">
          <Text>Secondary</Text>
        </Button>
      </Demo>
      <Demo label="Long label">
        <Button>
          <Text>Ghi nhận thanh toán đăng ký</Text>
        </Button>
      </Demo>
    </>
  );
}
