import { act, fireEvent, screen } from '@testing-library/react-native';
import { Platform, StyleSheet, ToastAndroid, Vibration } from 'react-native';
import TahaClipboard from '../../src/adhkar/NativeTahaClipboard';
import { chapter, dhikr } from '../../src/adhkar/data';
import { HIGHLIGHT_MS } from '../../src/adhkar/HisnChapterScreen';
import { getAdhkar, toggleFavorite } from '../../src/adhkar/store';
import { colors } from '../../src/theme/colors';
import {
  adhkarRef,
  at,
  card,
  change,
  DAY,
  renderAdhkar,
  setUp,
  tearDown,
  tick,
} from './adhkarHarness';

// T033 (US5, FR-019–FR-021).
const heart = (n: number) => card(n).getByRole('button', { name: 'المفضلة' });
const borderOf = (n: number) =>
  StyleSheet.flatten(screen.getByTestId(`dhikr-${n}`).props.style).borderColor;

describe('Favorites and copy', () => {
  beforeEach(() => {
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
    jest.spyOn(ToastAndroid, 'show').mockImplementation(() => {});
    setUp(at(DAY, 10));
  });
  afterEach(tearDown);

  it('the heart adds and removes, the same dhikr in every place', async () => {
    await renderAdhkar({ name: 'HisnChapter', params: { chapter: 27 } });
    await fireEvent.press(heart(76));
    expect(heart(76).props.accessibilityState).toMatchObject({
      selected: true,
    });
    await act(async () => adhkarRef.navigate('Adhkar'));
    expect(heart(76).props.accessibilityState).toMatchObject({
      selected: true,
    });
    await fireEvent.press(heart(76));
    expect(getAdhkar().favorites).toEqual([]);
  });

  it('S34 «المفضلة»: hidden when empty, newest first, the first 3, then «كل المفضلة»', async () => {
    await renderAdhkar({ name: 'Hisn' });
    expect(screen.queryByText('المفضلة')).toBeNull();
    await change(() => {
      [88, 121, 148, 75, 91].forEach((n, i) =>
        toggleFavorite(n, new Date(1000 + i)),
      );
    });
    expect(screen.getByText('المفضلة')).toBeOnTheScreen();
    const rows = () =>
      screen
        .getAllByRole('button')
        .filter(b => /، .* · [٠-٩]+$/.test(b.props.accessibilityLabel ?? ''));
    const labelOf = (n: number) =>
      `${dhikr(n).text}، ${chapter(dhikr(n).chapter).name} · ${n
        .toString()
        .replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]!)}`;
    expect(rows().map(r => r.props.accessibilityLabel)).toEqual(
      [91, 75, 148].map(labelOf),
    );
    await fireEvent.press(screen.getByText('كل المفضلة · ٥ أذكار'));
    expect(rows()).toHaveLength(5);
    expect(screen.queryByText('كل المفضلة · ٥ أذكار')).toBeNull();

    await change(() => {
      for (const n of [88, 121, 148, 75, 91]) toggleFavorite(n);
    });
    expect(screen.queryByText('المفضلة')).toBeNull();
  });

  it('a favorite opens its chapter at the dhikr, highlighted for a moment', async () => {
    await change(() => toggleFavorite(148));
    await renderAdhkar({ name: 'Hisn' });
    await fireEvent.press(screen.getByLabelText(new RegExp(`· ١٤٨$`)));
    expect(adhkarRef.getCurrentRoute()?.params).toEqual({
      chapter: 49,
      dhikr: 148,
    });
    expect(borderOf(148)).toBe(colors.light.gold);
    expect(borderOf(147)).toBe(colors.light.border);
    await tick(HIGHLIGHT_MS + 10);
    expect(borderOf(148)).toBe(colors.light.border);
  });

  it('«نسخ» copies the text and «حصن المسلم · N»; «اتنسخ» only below Android 13', async () => {
    Object.defineProperty(Platform, 'Version', {
      value: 30,
      configurable: true,
    });
    await renderAdhkar({ name: 'HisnChapter', params: { chapter: 49 } });
    await fireEvent.press(card(148).getByRole('button', { name: 'نسخ' }));
    expect(TahaClipboard.copy).toHaveBeenLastCalledWith(
      `${dhikr(148).text}\nحصن المسلم · ١٤٨`,
    );
    expect(ToastAndroid.show).toHaveBeenCalledWith('اتنسخ', ToastAndroid.SHORT);

    Object.defineProperty(Platform, 'Version', {
      value: 34,
      configurable: true,
    });
    (ToastAndroid.show as jest.Mock).mockClear();
    await fireEvent.press(card(147).getByRole('button', { name: 'نسخ' }));
    expect(TahaClipboard.copy).toHaveBeenLastCalledWith(
      `${dhikr(147).text}\nحصن المسلم · ١٤٧`,
    );
    expect(ToastAndroid.show).not.toHaveBeenCalled();
  });
});
