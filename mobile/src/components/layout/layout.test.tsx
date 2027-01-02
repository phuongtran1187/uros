import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { BreakpointProvider, breakpointFor, type Breakpoint } from '@/hooks/use-breakpoint';

import { SplitView } from './split-view';

describe('breakpointFor', () => {
  it('splits phone < 768 ≤ tablet < 1200 ≤ desktop', () => {
    expect(breakpointFor(390)).toBe('phone');
    expect(breakpointFor(767)).toBe('phone');
    expect(breakpointFor(768)).toBe('tablet');
    expect(breakpointFor(1199)).toBe('tablet');
    expect(breakpointFor(1200)).toBe('desktop');
  });
});

describe('SplitView', () => {
  const view = (bp: Breakpoint, detail: string | null) => (
    <BreakpointProvider value={bp}>
      <SplitView
        list={<Text>list</Text>}
        detail={detail ? <Text>{detail}</Text> : null}
        emptyDetail={<Text>pick one</Text>}
      />
    </BreakpointProvider>
  );

  it('shows list and detail side by side on desktop', async () => {
    await render(view('desktop', 'detail'));
    expect(screen.getByText('list')).toBeTruthy();
    expect(screen.getByText('detail')).toBeTruthy();
  });

  it('fills an empty detail pane on wide screens', async () => {
    await render(view('tablet', null));
    expect(screen.getByText('pick one')).toBeTruthy();
  });

  it('shows one pane on phones: the detail when given, else the list', async () => {
    await render(view('phone', 'detail'));
    expect(screen.queryByText('list')).toBeNull();
    expect(screen.getByText('detail')).toBeTruthy();
    await render(view('phone', null));
    expect(screen.getByText('list')).toBeTruthy();
    expect(screen.queryByText('pick one')).toBeNull();
  });
});
