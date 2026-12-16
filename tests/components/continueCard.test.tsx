import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createMMKV } from 'react-native-mmkv';
import { App } from '../../src/App';
import { saveLocation } from '../../src/location/store';
import { ContinueCard } from '../../src/mushaf/ContinueCard';
import { toGlobal } from '../../src/mushaf/meta';
import {
  flushPosition,
  getMushaf,
  reloadForTests,
  savePosition,
} from '../../src/mushaf/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import {
  firePageChange,
  mushafView,
  quranRef,
  renderQuran,
} from './mushafHarness';

// T033 (FR-015, FR-016): «كمّل القراءة» on S02 and Home.
const storage = createMMKV();

beforeEach(() => {
  storage.remove('mushaf');
  reloadForTests();
});

function savedAt(surah: number, ayah: number) {
  savePosition({ surah, ayah });
  flushPosition();
}

async function renderCard(variant: 'index' | 'home') {
  const onOpen = jest.fn();
  await render(
    <ThemeProvider appearance="light">
      <ContinueCard variant={variant} onOpen={onOpen} />
    </ThemeProvider>,
  );
  return onOpen;
}

describe('ContinueCard', () => {
  it('is hidden until a page has been opened', async () => {
    await renderCard('index');
    expect(screen.queryByText('كمّل القراءة')).toBeNull();
  });

  it('index variant: surah, ayah and juz; tap opens the position', async () => {
    savedAt(18, 75);
    const onOpen = await renderCard('index');
    expect(
      screen.getByText('سورة الكهف · آية ٧٥ · الجزء ١٦'),
    ).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByLabelText('كمّل القراءة، سورة الكهف · آية ٧٥ · الجزء ١٦'),
    );
    expect(onOpen).toHaveBeenCalledWith({ surah: 18, ayah: 75 });
  });

  it('home variant: surah and ayah', async () => {
    savedAt(18, 75);
    const onOpen = await renderCard('home');
    expect(screen.getByText('سورة الكهف · آية ٧٥')).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('كمّل القراءة'));
    expect(onOpen).toHaveBeenCalledWith({ surah: 18, ayah: 75 });
  });
});

describe('reading position (US3)', () => {
  it('a page change saves its first ayah; the index then shows the card', async () => {
    await renderQuran();
    await screen.findByTestId('surah-list');
    expect(screen.queryByText('كمّل القراءة')).toBeNull();

    await act(async () =>
      quranRef.navigate('Mushaf', { ayah: { surah: 18, ayah: 1 } }),
    );
    const shown = toGlobal({ surah: 18, ayah: 75 });
    await firePageChange({
      page: 300,
      pageCount: 840,
      firstAyah: shown,
      nextFirstAyah: shown + 4,
    });
    await act(async () => flushPosition());
    expect(getMushaf().position).toEqual({ surah: 18, ayah: 75 });

    await act(async () => quranRef.goBack());
    expect(
      screen.getByText('سورة الكهف · آية ٧٥ · الجزء ١٦'),
    ).toBeOnTheScreen();
  });

  it('Home «كمّل القراءة» opens the reader at the saved ayah; back shows the index', async () => {
    saveLocation({
      latitude: 30.0626,
      longitude: 31.2497,
      placeName: 'القاهرة',
      countryCode: 'EG',
      countryName: 'مصر',
      source: 'picker',
    });
    savedAt(18, 75);
    await render(<App />);
    await fireEvent.press(await screen.findByText('سورة الكهف · آية ٧٥'));
    expect(mushafView().props.target.ayah).toBe(
      toGlobal({ surah: 18, ayah: 75 }),
    );
    expect(screen.getByRole('tab', { name: 'القرآن' })).toBeSelected();

    await fireEvent.press(screen.getByLabelText('رجوع'));
    expect(await screen.findByTestId('surah-list')).toBeOnTheScreen();
  });
});
