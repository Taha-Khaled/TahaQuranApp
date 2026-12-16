import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PlacePickerList, type PickerRow } from '../../src/firstRun/PlacePickerList';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

const rows: PickerRow[] = [
  { key: 'C', name: 'القاهرة', searchNames: ['Cairo'] },
  { key: 'S', name: 'الشرقية', searchNames: ['Sharqia', 'الزقازيق'] },
  { key: 'A', name: 'الإسكندرية', searchNames: ['Alexandria'] },
];

function Harness({ onContinue = jest.fn() }: { onContinue?: (key: string) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <ThemeProvider appearance="light">
      <PlacePickerList
        title="اختار محافظتك"
        filterPlaceholder="ابحث عن محافظة"
        heading="المحافظات"
        emptyText="مفيش محافظة بالاسم ده"
        rows={rows}
        selectedKey={selected}
        onSelect={setSelected}
        onBack={jest.fn()}
        onContinue={onContinue}
      />
    </ThemeProvider>
  );
}

const filter = () => screen.getByLabelText('ابحث عن محافظة');

describe('PlacePickerList', () => {
  test('shows title, filter placeholder, heading and all rows', async () => {
    await render(<Harness />);
    expect(screen.getByText('اختار محافظتك')).toBeOnTheScreen();
    expect(filter().props.placeholder).toBe('ابحث عن محافظة');
    expect(screen.getByText('المحافظات')).toBeOnTheScreen();
    expect(screen.getAllByRole('button', { name: /^ال/ })).toHaveLength(3);
  });

  test('typing filters; leading «ال» optional; alt names match', async () => {
    await render(<Harness />);
    await fireEvent.changeText(filter(), 'شرق');
    expect(screen.getByText('الشرقية')).toBeOnTheScreen();
    expect(screen.queryByText('القاهرة')).toBeNull();

    await fireEvent.changeText(filter(), 'الزقازيق');
    expect(screen.getByText('الشرقية')).toBeOnTheScreen();

    await fireEvent.changeText(filter(), 'alex');
    expect(screen.getByText('الإسكندرية')).toBeOnTheScreen();
  });

  test('no matches shows the empty line', async () => {
    await render(<Harness />);
    await fireEvent.changeText(filter(), 'لندن');
    expect(screen.getByText('مفيش محافظة بالاسم ده')).toBeOnTheScreen();
  });

  test('button disabled until a row is picked, then reads «كمّل ب…» and calls once', async () => {
    const onContinue = jest.fn();
    await render(<Harness onContinue={onContinue} />);
    expect(screen.getByRole('button', { name: 'كمّل' })).toBeDisabled();

    await fireEvent.press(screen.getByRole('button', { name: 'الشرقية' }));
    expect(screen.getByRole('button', { name: 'الشرقية' })).toBeSelected();
    expect(screen.getByRole('button', { name: 'القاهرة' })).not.toBeSelected();

    const go = screen.getByRole('button', { name: 'كمّل بالشرقية' });
    expect(go).toBeEnabled();
    await fireEvent.press(go);
    await fireEvent.press(go);
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(onContinue).toHaveBeenCalledWith('S');
  });
});
