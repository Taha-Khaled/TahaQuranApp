import { fireEvent, screen, within } from '@testing-library/react-native';
import { quranRef, renderQuran } from './mushafHarness';

// T029 (FR-018, FR-020): the «السور» list.
describe('QuranIndexScreen (S02)', () => {
  it('lists the 114 surahs with type and ayah count, no page column', async () => {
    await renderQuran();
    const list = await screen.findByTestId('surah-list');
    expect(list.props.data).toHaveLength(114);
    expect(within(list).getByText('سورة الفاتحة')).toBeOnTheScreen();
    expect(within(list).getByText('مكية · ٧ آية')).toBeOnTheScreen();
    expect(within(list).getByText('مدنية · ٢٨٦ آية')).toBeOnTheScreen();
    expect(screen.queryByText(/^ص /)).toBeNull();
  });

  it('the last row is An-Nas', async () => {
    await renderQuran();
    const list = await screen.findByTestId('surah-list');
    const last = list.props.data[113];
    expect(last).toMatchObject({ n: 114, name: 'الناس', ayahs: 6 });
  });

  it('a row opens the reader at ayah 1', async () => {
    await renderQuran();
    await fireEvent.press(
      await screen.findByLabelText('سورة البقرة، مدنية، ٢٨٦ آية'),
    );
    const route = quranRef.getCurrentRoute();
    expect(route?.name).toBe('Mushaf');
    expect(route?.params).toEqual({ ayah: { surah: 2, ayah: 1 } });
  });
});
