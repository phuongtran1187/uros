import { ProgressRing } from '@/components/ui/progress-ring';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

const TONES = ['brand', 'neutral', 'gain', 'loss', 'warning', 'info'] as const;

export function ProgressRingDemo() {
  return (
    <>
      <Demo label="Tones (65%)">
        {TONES.map((t) => (
          <ProgressRing key={t} value={65} tone={t} label={t} />
        ))}
      </Demo>
      <Demo label="Sizes and stroke, centre label">
        <ProgressRing value={3} max={5} size={40} stroke={4} label="3 of 5" />
        <ProgressRing value={72} size={72} stroke={8} label="72 percent">
          <Text variant="label" tabular>
            72%
          </Text>
        </ProgressRing>
        <ProgressRing value={100} size={96} stroke={10} tone="gain" label="Done">
          <Text variant="label">Xong</Text>
        </ProgressRing>
      </Demo>
      <Demo label="Empty and over max">
        <ProgressRing value={0} label="Empty" />
        <ProgressRing value={140} max={100} tone="loss" label="Over" />
      </Demo>
    </>
  );
}
