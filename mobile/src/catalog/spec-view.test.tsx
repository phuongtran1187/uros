import { fireEvent, render, screen } from '@testing-library/react-native';

import { CatalogProvider } from './catalog-context';
import examples from './generated/catalog-examples.json';
import type { Action, Node } from './generated/catalog-types';
import { SpecError, SpecView } from './spec-view';

const spec = (root: Node) => ({
  spec: 'uros.view/1',
  screen: 'test',
  generated_at: '2026-12-28T09:00:00Z',
  root,
});

async function show(value: unknown, { strict = true, dispatch = jest.fn() } = {}) {
  await render(
    <CatalogProvider dispatch={dispatch}>
      <SpecView spec={value} strict={strict} />
    </CatalogProvider>,
  );
  return dispatch;
}

describe('SpecView', () => {
  it('renders the atoms gallery', async () => {
    await show(examples.valid['atoms-gallery']);
    expect(screen.getByText('Tháng 12')).toBeTruthy();
    expect(screen.getByText('Thêm giao dịch')).toBeTruthy();
  });

  it('shows fallback text for unknown types and versions', async () => {
    await show(examples.valid.fallback);
    expect(screen.getByText('Biểu đồ thói quen cần bản app mới hơn.')).toBeTruthy();
    expect(screen.getByText('Nhãn mới')).toBeTruthy();
    expect(screen.getByText('StockTicker@1: update the app to see this.')).toBeTruthy();
  });

  it('hides unknown nodes without fallback outside strict mode', async () => {
    await show(examples.valid.fallback, { strict: false });
    expect(screen.queryByText(/update the app to see this/)).toBeNull();
  });

  it('throws with the node path for bad props in strict mode', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const bad = spec({
      id: 'r',
      type: 'Stack',
      children: [{ id: 'x', type: 'Text', props: { tone: 'red' } }],
    });
    await expect(show(bad)).rejects.toThrow(SpecError);
    await expect(show(bad)).rejects.toThrow(/root\.children\[0\]\.props/);
  });

  it('replaces a bad node with its fallback outside strict mode and logs it', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    await show(
      spec({
        id: 'r',
        type: 'Stack',
        children: [
          { id: 'ok', type: 'Text', props: { text: 'vẫn hiện' } },
          { id: 'x', type: 'Text', props: {}, fallback: 'thay thế' },
        ],
      }),
      { strict: false },
    );
    expect(screen.getByText('vẫn hiện')).toBeTruthy();
    expect(screen.getByText('thay thế')).toBeTruthy();
    expect(log).toHaveBeenCalled();
  });

  it('dispatches a button action and disables a button without one', async () => {
    const action: Action = { type: 'open_form', form: 'transaction.new' };
    const dispatch = await show(
      spec({
        id: 'r',
        type: 'Stack',
        children: [
          { id: 'go', type: 'Button', props: { label: 'Thêm' }, action },
          { id: 'idle', type: 'Button', props: { label: 'Không có hành động' } },
        ],
      }),
    );
    await fireEvent.press(screen.getByText('Thêm'));
    expect(dispatch).toHaveBeenCalledWith(action);
    await fireEvent.press(screen.getByText('Không có hành động'));
    expect(dispatch).toHaveBeenCalledTimes(1);
  });

  it('shows the description for an image the app may not load', async () => {
    await show(
      spec({
        id: 'img',
        type: 'Image',
        props: { uri: 'https://evil.example/x.png', alt: 'Hoá đơn' },
      }),
    );
    expect(screen.getByText('Hoá đơn')).toBeTruthy();
  });

  it.each(Object.keys(examples.valid))('renders the %s example in strict mode', async (name) => {
    await show(examples.valid[name as keyof typeof examples.valid]);
  });

  it('renders the finance overview with typed values in the locale', async () => {
    const dispatch = await show(examples.valid['finance-overview']);
    expect(screen.getByText('Ròng tháng 12')).toBeTruthy();
    expect(screen.getByText(/−1\.250\.000/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Thêm giao dịch'));
    expect(dispatch).toHaveBeenLastCalledWith({ type: 'open_form', form: 'transaction.new' });
    await fireEvent.press(screen.getByText('Xem tất cả'));
    expect(dispatch).toHaveBeenLastCalledWith({ type: 'navigate', to: '/finance/transactions' });
  });

  it('runs the empty state action and shows a section link only with an action', async () => {
    const dispatch = await show(examples.valid['planner-today']);
    await fireEvent.press(screen.getByText('Ghi việc mới'));
    expect(dispatch).toHaveBeenLastCalledWith({ type: 'open_form', form: 'task.new' });
    expect(screen.getByText('Tất cả')).toBeTruthy();
    expect(screen.getByText('5 ngày liên tiếp')).toBeTruthy();
  });

  it('hides a section link and an empty-state button that have no action', async () => {
    await show(
      spec({
        id: 'r',
        type: 'Section',
        props: { title: 'Gần đây', trailingLabel: 'Xem tất cả' },
        children: [
          { id: 'e', type: 'EmptyState', props: { title: 'Chưa có gì', actionLabel: 'Thêm' } },
        ],
      }),
    );
    expect(screen.queryByText('Xem tất cả')).toBeNull();
    expect(screen.queryByText('Thêm')).toBeNull();
  });
});
