import { StreakDots } from '@/components/patterns/streak-dots';

import { Demo } from '../preview-screen';

const days = (pattern: string) => [...pattern].map((c) => c === '1');

export function StreakDotsDemo() {
  return (
    <>
      <Demo label="Done today" className="flex-col">
        <StreakDots
          current={5}
          lastDays={days('11011111011111')}
          label="5 ngày liên tiếp"
          caption="Dài nhất: 21 ngày"
        />
      </Demo>
      <Demo label="Not yet today (outlined last dot)" className="flex-col">
        <StreakDots current={4} lastDays={days('11111011110')} label="4 ngày liên tiếp" />
      </Demo>
      <Demo label="No streak; 30 days" className="flex-col">
        <StreakDots
          current={0}
          lastDays={days('101001000110100010000110100100')}
          label="Chưa có chuỗi"
          caption="Dài nhất: 3 ngày"
        />
      </Demo>
      <Demo label="Empty history" className="flex-col">
        <StreakDots current={0} lastDays={[]} label="Thói quen mới" />
      </Demo>
    </>
  );
}
