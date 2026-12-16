import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { quranRef, renderQuran } from './mushafHarness';

// T029 (FR-018, FR-020): the «السور» list; T037 (FR-017, FR-019): header, tabs, «الأجزاء».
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

  it('header «القرآن الكريم», «١١٤ سورة · ٣٠ جزء», gear opens Settings, no «قراءة | استماع»', async () => {
    const onOpenSettings = jest.fn();
    await renderQuran(onOpenSettings);
    expect(await screen.findByText('القرآن الكريم')).toBeOnTheScreen();
    expect(screen.getByText('١١٤ سورة · ٣٠ جزء')).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText('الإعدادات'));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('قراءة')).toBeNull();
    expect(screen.queryByText('استماع')).toBeNull();
  });

  it('three tabs, «السور» selected by default', async () => {
    await renderQuran();
    await screen.findByTestId('surah-list');
    expect(screen.getByRole('tab', { name: 'السور' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'الأجزاء' })).not.toBeSelected();
    expect(screen.getByRole('tab', { name: 'العلامات' })).not.toBeSelected();
  });

  it('«الأجزاء»: 30 rows with where each juz starts and hizb ١ … ٦٠', async () => {
    await renderQuran();
    await fireEvent.press(await screen.findByRole('tab', { name: 'الأجزاء' }));
    const list = screen.getByTestId('juz-list');
    expect(list.props.data).toHaveLength(30);
    expect(list.props.data[15]).toMatchObject({
      n: 16,
      start: { surah: 18, ayah: 75 },
      hizbs: [31, 32],
    });
    expect(list.props.data[29].hizbs).toEqual([59, 60]);
    expect(within(list).getByText('الجزء ١')).toBeOnTheScreen();
    expect(within(list).getByText('الفاتحة · آية ١')).toBeOnTheScreen();
    expect(within(list).getByText('البقرة · آية ١٤٢')).toBeOnTheScreen();
    // Owner's T011 review: juz 4 starts at Al Imran 92.
    expect(within(list).getByText('آل عمران · آية ٩٢')).toBeOnTheScreen();
    expect(within(list).getByText('الحزب ١')).toBeOnTheScreen();
    expect(screen.queryByText(/صفحة/)).toBeNull();
  });

  it('a juz row and a hizb button open the reader where they start', async () => {
    await renderQuran();
    await fireEvent.press(await screen.findByRole('tab', { name: 'الأجزاء' }));
    await fireEvent.press(screen.getByLabelText('الحزب ٢، البقرة · آية ٧٥'));
    expect(quranRef.getCurrentRoute()?.params).toEqual({
      ayah: { surah: 2, ayah: 75 },
    });

    await act(async () => quranRef.goBack());
    await fireEvent.press(screen.getByLabelText('الجزء ٢، البقرة · آية ١٤٢'));
    expect(quranRef.getCurrentRoute()?.params).toEqual({
      ayah: { surah: 2, ayah: 142 },
    });
  });

  it('the `tab` param selects the tab', async () => {
    await renderQuran();
    await screen.findByTestId('surah-list');
    await act(async () => quranRef.navigate('QuranIndex', { tab: 'juz' }));
    expect(screen.getByRole('tab', { name: 'الأجزاء' })).toBeSelected();
    expect(screen.getByTestId('juz-list')).toBeOnTheScreen();
  });
});
