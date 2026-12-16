import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { createMMKV } from 'react-native-mmkv';
import { toGlobal } from '../../src/mushaf/meta';
import {
  getMushaf,
  reloadForTests,
  toggleBookmarkOnPage,
} from '../../src/mushaf/store';
import { quranRef, renderQuran } from './mushafHarness';

const storage = createMMKV();
const DAY = 24 * 60 * 60 * 1000;
const HINT =
  'ضيف علامة من زرار العلامة فوق صفحة المصحف. العلامات بتتحفظ على موبايلك.';

beforeEach(() => {
  storage.remove('mushaf');
  reloadForTests();
});

function bookmark(surah: number, ayah: number, addedAt: number) {
  const g = toGlobal({ surah, ayah });
  toggleBookmarkOnPage(g, g + 1, addedAt);
}

async function openBookmarksTab() {
  await renderQuran();
  await fireEvent.press(await screen.findByRole('tab', { name: 'العلامات' }));
}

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

  describe('«العلامات» (S40, US5)', () => {
    it('empty: «لسه مفيش علامات» and the hint', async () => {
      await openBookmarksTab();
      expect(screen.getByText('لسه مفيش علامات')).toBeOnTheScreen();
      expect(screen.getByText(HINT)).toBeOnTheScreen();
    });

    it('lists bookmarks newest first with ayah, juz and age; the hint stays', async () => {
      const now = Date.now();
      bookmark(2, 255, now - 14 * DAY);
      bookmark(18, 75, now);
      bookmark(36, 1, now - 3 * DAY);
      await openBookmarksTab();
      const list = within(screen.getByTestId('bookmark-list'));
      const names = list
        .getAllByText(/^سورة /)
        .map(el => el.props.children as string);
      expect(names).toEqual(['سورة الكهف', 'سورة يس', 'سورة البقرة']);
      expect(list.getByText('آية ٧٥ · الجزء ١٦ · النهارده')).toBeOnTheScreen();
      expect(list.getByText('آية ١ · الجزء ٢٢ · من ٣ أيام')).toBeOnTheScreen();
      expect(
        list.getByText('آية ٢٥٥ · الجزء ٣ · من أسبوعين'),
      ).toBeOnTheScreen();
      expect(screen.queryByText('لسه مفيش علامات')).toBeNull();
      expect(screen.getByText(HINT)).toBeOnTheScreen();
    });

    it('«×» removes at once; a row opens the reader at its ayah', async () => {
      const now = Date.now();
      bookmark(18, 75, now);
      bookmark(36, 1, now - DAY);
      await openBookmarksTab();
      await fireEvent.press(screen.getByLabelText('امسح علامة سورة يس'));
      expect(getMushaf().bookmarks).toHaveLength(1);
      expect(screen.queryByText('سورة يس')).toBeNull();

      await fireEvent.press(
        screen.getByLabelText('سورة الكهف، آية ٧٥ · الجزء ١٦ · النهارده'),
      );
      expect(quranRef.getCurrentRoute()?.params).toEqual({
        ayah: { surah: 18, ayah: 75 },
      });
    });
  });
});
