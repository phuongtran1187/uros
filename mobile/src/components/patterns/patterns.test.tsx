import { fireEvent, render, screen } from '@testing-library/react-native';
import * as React from 'react';

import { LocaleProvider } from '@/lib/format/locale-context';
import type { Locale } from '@/lib/format/locale';

import { deltaTone } from './delta';
import { nextSelection } from './filter-chips';
import { ListRow } from './list-row';
import { MoneyInput } from './money-input';
import { StreakDots } from './streak-dots';

const inLocale = (locale: Locale, ui: React.ReactElement) => (
  <LocaleProvider locale={locale}>{ui}</LocaleProvider>
);

describe('ListRow', () => {
  it('renders a long Vietnamese title, subtitle and a typed trailing amount', async () => {
    const title = 'Đổ xăng và gửi xe tháng cho xe máy ở chung cư Sunrise City, quận 7';
    await render(
      inLocale(
        'vi',
        <ListRow
          title={title}
          subtitle="Đi lại · Tiền mặt"
          leading={{ icon: 'receipt' }}
          trailing={{ kind: 'money', amount_minor: -450000, currency: 'VND' }}
        />,
      ),
    );
    expect(screen.getByText(title)).toBeTruthy();
    expect(screen.getByText('Đi lại · Tiền mặt')).toBeTruthy();
    expect(screen.getByText(/−450\.000/)).toBeTruthy();
  });

  it('shows emoji and initials as the leading visual', async () => {
    await render(
      <>
        <ListRow title="Spotify" leading={{ emoji: '🎧' }} />
        <ListRow title="Chuyển khoản" leading={{ avatarText: 'Nguyễn Văn An' }} />
      </>,
    );
    // The leading visual is decorative, so it is hidden from screen readers.
    expect(screen.getByText('🎧', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText('NA')).toBeTruthy();
  });

  it('shows badge and text trailing values', async () => {
    await render(
      <>
        <ListRow title="A" trailing={{ kind: 'badge', text: '2 ngày', tone: 'warning' }} />
        <ListRow title="B" trailing={{ kind: 'text', text: 'Xong' }} />
      </>,
    );
    expect(screen.getByText('2 ngày')).toBeTruthy();
    expect(screen.getByText('Xong')).toBeTruthy();
  });

  it('is a button only when it has onPress', async () => {
    const onPress = jest.fn();
    await render(<ListRow title="Lương" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('MoneyInput', () => {
  function Controlled({
    currency,
    initial = null,
    onChange,
  }: {
    currency: string;
    initial?: number | null;
    onChange: (v: number | null) => void;
  }) {
    const [value, setValue] = React.useState<number | null>(initial);
    return (
      <>
        <MoneyInput
          testID="money"
          value={value}
          currency={currency}
          onChange={(v) => {
            setValue(v);
            onChange(v);
          }}
        />
        <MoneyInput testID="mirror" value={value} currency={currency} onChange={() => {}} />
      </>
    );
  }

  it('turns typed VND into whole đồng and groups the text', async () => {
    const onChange = jest.fn();
    await render(inLocale('vi', <Controlled currency="VND" onChange={onChange} />));
    await fireEvent.changeText(screen.getByTestId('money'), '1250000');
    expect(onChange).toHaveBeenLastCalledWith(1250000);
    expect(screen.getByTestId('money').props.value).toBe('1.250.000');
  });

  it('turns typed USD into cents', async () => {
    const onChange = jest.fn();
    await render(inLocale('en', <Controlled currency="USD" onChange={onChange} />));
    await fireEvent.changeText(screen.getByTestId('money'), '12.5');
    expect(onChange).toHaveBeenLastCalledWith(1250);
    expect(screen.getByTestId('money').props.value).toBe('12.5');
  });

  it('rewrites the text in resting form on blur', async () => {
    await render(inLocale('vi', <Controlled currency="USD" onChange={() => {}} />));
    const field = screen.getByTestId('money');
    await fireEvent.changeText(field, '12,5');
    await fireEvent(field, 'blur');
    expect(screen.getByTestId('money').props.value).toBe('12,50');
  });

  it('follows a value set from outside', async () => {
    await render(inLocale('vi', <Controlled currency="VND" onChange={() => {}} />));
    await fireEvent.changeText(screen.getByTestId('money'), '85000');
    expect(screen.getByTestId('mirror').props.value).toBe('85.000');
  });

  it('reports null when cleared', async () => {
    const onChange = jest.fn();
    await render(inLocale('vi', <Controlled currency="VND" initial={5000} onChange={onChange} />));
    await fireEvent.changeText(screen.getByTestId('money'), '');
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});

describe('deltaTone', () => {
  const pct = (value: number) => ({ kind: 'percent', value }) as const;

  it('reads a rise as good news unless the polarity says otherwise', () => {
    expect(deltaTone(pct(5))).toBe('gain');
    expect(deltaTone(pct(-5))).toBe('loss');
    expect(deltaTone(pct(5), 'up-is-bad')).toBe('loss');
    expect(deltaTone(pct(-5), 'up-is-bad')).toBe('gain');
    expect(deltaTone(pct(0))).toBe('secondary');
  });
});

describe('FilterChips selection', () => {
  it('replaces or clears in single mode', () => {
    expect(nextSelection([], 'a', false)).toEqual(['a']);
    expect(nextSelection(['a'], 'b', false)).toEqual(['b']);
    expect(nextSelection(['a'], 'a', false)).toEqual([]);
  });

  it('toggles in multiple mode', () => {
    expect(nextSelection(['a'], 'b', true)).toEqual(['a', 'b']);
    expect(nextSelection(['a', 'b'], 'a', true)).toEqual(['b']);
  });
});

describe('StreakDots', () => {
  it('labels the streak and caps the dots at 30', async () => {
    await render(
      <StreakDots
        testID="streak"
        current={5}
        lastDays={Array.from({ length: 40 }, () => true)}
        label="5 ngày liên tiếp"
        caption="Dài nhất: 21 ngày"
      />,
    );
    const streak = screen.getByTestId('streak');
    expect(streak.props.accessibilityLabel).toBe('5 ngày liên tiếp. Dài nhất: 21 ngày');
    const dots = streak.children[1] as unknown as { props: { children: unknown[] } };
    expect(dots.props.children).toHaveLength(30);
  });
});
