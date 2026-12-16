import { act, fireEvent, screen } from '@testing-library/react-native';
import { createMMKV } from 'react-native-mmkv';
import { toGlobal } from '../../src/mushaf/meta';
import {
  getMushaf,
  reloadForTests,
  setSize,
  toggleBookmarkOnPage,
} from '../../src/mushaf/store';
import {
  fireReady,
  firePageChange,
  mushafView,
  quranRef,
  renderQuran,
} from './mushafHarness';

// T024 (FR-007–FR-011, FR-026, FR-027), T030 (FR-012), T042 (FR-021): S03 with the native pager mocked.
const storage = createMMKV();

beforeEach(() => {
  storage.remove('mushaf');
  reloadForTests();
});

async function openReader(surah: number, ayah: number) {
  await renderQuran();
  await screen.findByTestId('surah-list');
  await act(async () => quranRef.navigate('Mushaf', { ayah: { surah, ayah } }));
}

describe('MushafScreen (S03)', () => {
  it('opens at the route ayah with the saved size and the theme colors', async () => {
    await openReader(18, 1);
    const view = mushafView();
    expect(view.props.target).toEqual({
      ayah: toGlobal({ surah: 18, ayah: 1 }),
      request: 1,
    });
    expect(view.props.fontSize).toBe(26);
    expect(view.props.textColor).toBe('#241A0D');
    expect(view.props.titleBorder).toBe('#C9A04A');
    expect(screen.getByText('سورة الكهف')).toBeOnTheScreen();
    expect(
      screen.getByText('الجزء ١٥ · اضغط على الاسم للتنقل'),
    ).toBeOnTheScreen();
  });

  it('the header follows onPageChange', async () => {
    await openReader(18, 1);
    const yasin = toGlobal({ surah: 36, ayah: 28 });
    await firePageChange({
      page: 412,
      pageCount: 840,
      firstAyah: yasin,
      nextFirstAyah: yasin + 6,
    });
    expect(screen.getByText('سورة يس')).toBeOnTheScreen();
    expect(
      screen.getByText('الجزء ٢٣ · صفحة ٤١٢ من ٨٤٠ · اضغط على الاسم للتنقل'),
    ).toBeOnTheScreen();
  });

  it('shows a thin progress line while the pages are laid out', async () => {
    await openReader(1, 1);
    expect(screen.getByTestId('mushaf-laying-out')).toBeOnTheScreen();
    await fireReady(840);
    expect(screen.queryByTestId('mushaf-laying-out')).toBeNull();
  });

  it('a new route ayah on the same reader is a new jump request', async () => {
    await openReader(18, 1);
    await act(async () =>
      quranRef.navigate('Mushaf', { ayah: { surah: 2, ayah: 75 } }),
    );
    expect(mushafView().props.target).toEqual({
      ayah: toGlobal({ surah: 2, ayah: 75 }),
      request: 2,
    });
  });

  it('back returns to the index', async () => {
    await openReader(18, 1);
    await fireEvent.press(screen.getByLabelText('رجوع'));
    expect(quranRef.getCurrentRoute()?.name).toBe('QuranIndex');
  });

  it('has no Release 2 or out-of-scope controls (FR-011, FR-026, FR-027)', async () => {
    await openReader(18, 1);
    for (const label of [
      'استمع للسورة',
      'قراءة',
      'استماع',
      'اذهب إلى صفحة',
      'بحث',
      'مشاركة',
      'تفسير',
      'تلاوة',
    ]) {
      expect(screen.queryByLabelText(label)).toBeNull();
      expect(screen.queryByText(label)).toBeNull();
    }
  });

  describe('font size (US2)', () => {
    it('shows ٢٦ and «أ+» makes it ٢٨ and saves it', async () => {
      await openReader(18, 1);
      expect(screen.getByText('حجم الخط')).toBeOnTheScreen();
      expect(screen.getByText('٢٦')).toBeOnTheScreen();
      await fireEvent.press(screen.getByLabelText('كبّر الخط'));
      expect(screen.getByText('٢٨')).toBeOnTheScreen();
      expect(getMushaf().size).toBe(28);
      expect(mushafView().props.fontSize).toBe(28);
      await fireEvent.press(screen.getByLabelText('صغّر الخط'));
      expect(getMushaf().size).toBe(26);
    });

    it('keeps the ayah of the page shown: target = old firstAyah, new request', async () => {
      await openReader(18, 1);
      const shown = toGlobal({ surah: 18, ayah: 75 });
      await firePageChange({
        page: 300,
        pageCount: 840,
        firstAyah: shown,
        nextFirstAyah: shown + 4,
      });
      const before = mushafView().props.target.request;
      await fireEvent.press(screen.getByLabelText('كبّر الخط'));
      expect(mushafView().props.target).toEqual({
        ayah: shown,
        request: before + 1,
      });
    });

    it('«أ+» is disabled at 44 and «أ−» at 18', async () => {
      setSize(44);
      await openReader(1, 1);
      const bigger = screen.getByLabelText('كبّر الخط');
      expect(bigger).toBeDisabled();
      await fireEvent.press(bigger);
      expect(getMushaf().size).toBe(44);
      expect(screen.getByLabelText('صغّر الخط')).not.toBeDisabled();

      await act(async () => setSize(18));
      const smaller = screen.getByLabelText('صغّر الخط');
      expect(smaller).toBeDisabled();
      await fireEvent.press(smaller);
      expect(getMushaf().size).toBe(18);
      expect(screen.getByText('١٨')).toBeOnTheScreen();
    });
  });

  describe('bookmark button (US5)', () => {
    const ADDED = 'علامة على الصفحة، مضافة';
    const NOT_ADDED = 'علامة على الصفحة، مش مضافة';
    const kahf75 = toGlobal({ surah: 18, ayah: 75 });
    const onKahfPage = () =>
      firePageChange({
        page: 300,
        pageCount: 840,
        firstAyah: kahf75,
        nextFirstAyah: kahf75 + 4,
      });

    it("adds a bookmark at the page's first ayah, then removes it", async () => {
      await openReader(18, 1);
      await onKahfPage();
      await fireEvent.press(screen.getByLabelText(NOT_ADDED));
      expect(getMushaf().bookmarks).toEqual([
        expect.objectContaining({ surah: 18, ayah: 75 }),
      ]);
      expect(screen.getByLabelText(ADDED)).toBeOnTheScreen();

      await fireEvent.press(screen.getByLabelText(ADDED));
      expect(getMushaf().bookmarks).toEqual([]);
      expect(screen.getByLabelText(NOT_ADDED)).toBeOnTheScreen();
    });

    it('is filled for a bookmark anywhere on the page and removes all of them', async () => {
      toggleBookmarkOnPage(kahf75 + 2, kahf75 + 3, 1);
      toggleBookmarkOnPage(kahf75 + 3, kahf75 + 4, 2);
      await openReader(18, 1);
      await onKahfPage();
      await fireEvent.press(screen.getByLabelText(ADDED));
      expect(getMushaf().bookmarks).toEqual([]);
    });

    it('a bookmark on the next page does not fill it', async () => {
      toggleBookmarkOnPage(kahf75 + 4, kahf75 + 5, 1);
      await openReader(18, 1);
      await onKahfPage();
      expect(screen.getByLabelText(NOT_ADDED)).toBeOnTheScreen();
    });
  });
});
