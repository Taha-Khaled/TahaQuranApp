import { act, fireEvent, screen } from '@testing-library/react-native';
import { toGlobal } from '../../src/mushaf/meta';
import {
  firePageChange,
  mushafView,
  quranRef,
  renderQuran,
} from './mushafHarness';

// T024 (FR-010, contracts/navigation.md): the surah name pushes the index over the reader; back
// shows the same reader instance on the same page.
describe('Quran stack navigation', () => {
  it('index row → reader; name → index; back → the same reader and page', async () => {
    await renderQuran();
    await fireEvent.press(
      await screen.findByLabelText('سورة البقرة، مدنية، ٢٨٦ آية'),
    );

    const baqarah = toGlobal({ surah: 2, ayah: 1 });
    expect(mushafView().props.target).toEqual({ ayah: baqarah, request: 1 });
    await firePageChange({
      page: 5,
      pageCount: 840,
      firstAyah: baqarah + 30,
      nextFirstAyah: baqarah + 36,
    });
    expect(screen.getByText(/صفحة ٥ من ٨٤٠/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByLabelText('سورة البقرة، افتح الفهرس'));
    expect(quranRef.getCurrentRoute()?.name).toBe('QuranIndex');
    expect(quranRef.getRootState()!.routes.map(r => r.name)).toEqual([
      'QuranIndex',
      'Mushaf',
      'QuranIndex',
    ]);

    await act(async () => quranRef.goBack());
    expect(quranRef.getCurrentRoute()?.name).toBe('Mushaf');
    // Same instance: no new jump request, the header still on page 5.
    expect(mushafView().props.target).toEqual({ ayah: baqarah, request: 1 });
    expect(screen.getByText(/صفحة ٥ من ٨٤٠/)).toBeOnTheScreen();
  });

  it('a long press on the index title opens the hidden timing screen', async () => {
    await renderQuran();
    await fireEvent(
      await screen.findByTestId('screen-header-title'),
      'onLongPress',
    );
    expect(quranRef.getCurrentRoute()?.name).toBe('MushafTiming');
  });
});
