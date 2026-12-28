import { fireEvent, render, screen } from '@testing-library/react-native';
import * as React from 'react';
import { Text } from 'react-native';

import { ToggleGroup, ToggleGroupItem } from './toggle-group';

function Single({ onChange }: { onChange: (v: string | undefined) => void }) {
  const [value, setValue] = React.useState<string | undefined>('a');
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onChange(v);
      }}
    >
      <ToggleGroupItem value="a" aria-label="A">
        <Text>A</Text>
      </ToggleGroupItem>
      <ToggleGroupItem value="b" aria-label="B">
        <Text>B</Text>
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

function Multi({ onChange }: { onChange: (v: string[]) => void }) {
  const [value, setValue] = React.useState<string[]>([]);
  return (
    <ToggleGroup
      type="multiple"
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onChange(v);
      }}
    >
      <ToggleGroupItem value="a" aria-label="A">
        <Text>A</Text>
      </ToggleGroupItem>
      <ToggleGroupItem value="b" aria-label="B">
        <Text>B</Text>
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

describe('ToggleGroup', () => {
  it('single: selecting another item replaces the value', async () => {
    const onChange = jest.fn();
    await render(<Single onChange={onChange} />);
    await fireEvent.press(screen.getByText('B'));
    expect(onChange).toHaveBeenLastCalledWith('b');
  });

  it('single: pressing the selected item clears it', async () => {
    const onChange = jest.fn();
    await render(<Single onChange={onChange} />);
    await fireEvent.press(screen.getByText('A'));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it('multiple: items add and remove independently', async () => {
    const onChange = jest.fn();
    await render(<Multi onChange={onChange} />);
    await fireEvent.press(screen.getByText('A'));
    await fireEvent.press(screen.getByText('B'));
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
    await fireEvent.press(screen.getByText('A'));
    expect(onChange).toHaveBeenLastCalledWith(['b']);
  });
});
