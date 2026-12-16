import { act, fireEvent, screen } from '@testing-library/react-native';
import { toGlobal } from '../../src/mushaf/meta';
import {
  fireReady,
  firePageChange,
  mushafView,
  quranRef,
  renderQuran,
} from './mushafHarness';

// T024 (FR-007–FR-011, FR-026, FR-027): S03 with the native pager mocked.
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
});
