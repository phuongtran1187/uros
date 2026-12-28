import { ProgressBar } from '@/components/ui/progress';

import { Demo } from '../preview-screen';

const TONES = ['brand', 'neutral', 'gain', 'loss', 'warning', 'info'] as const;

export function ProgressBarDemo() {
  return (
    <>
      <Demo label="Tones (60%)" className="flex-col items-stretch">
        {TONES.map((t) => (
          <ProgressBar key={t} value={60} tone={t} label={t} />
        ))}
      </Demo>
      <Demo label="Empty, full, over max, value / max" className="flex-col items-stretch">
        <ProgressBar value={0} label="Empty" />
        <ProgressBar value={100} label="Full" />
        <ProgressBar value={150} max={100} tone="loss" label="Over budget" />
        <ProgressBar value={3} max={7} label="Streak" />
      </Demo>
      <Demo label="Thicker" className="flex-col items-stretch">
        <ProgressBar value={40} className="h-3" label="Thicker" />
      </Demo>
    </>
  );
}
