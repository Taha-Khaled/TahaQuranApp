import { FlatList, StyleSheet, Vibration } from 'react-native';
import { fireEvent, screen } from '@testing-library/react-native';
import { HIGHLIGHT_MS } from '../../src/adhkar/HisnChapterScreen';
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

// Feature 7, T012 (FR-008): a short reminder opens «عامة» at its dhikr.
const tab = (label: string) => screen.getByRole('tab', { name: label });
const border = (n: number) =>
  StyleSheet.flatten(screen.getByTestId(`dhikr-${n}`).props.style)
    .borderColor as string;

describe('«عامة» opened at a dhikr (S38, FR-008)', () => {
  let scrollToIndex: jest.SpyInstance;
  beforeEach(() => {
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
    scrollToIndex = jest
      .spyOn(FlatList.prototype, 'scrollToIndex')
      .mockImplementation(() => {});
  });
  afterEach(async () => {
    await tearDown();
    jest.restoreAllMocks();
  });

  it('scrolls to a far dhikr and takes the focus only once', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar({
      name: 'Adhkar',
      params: { tab: 'general', focus: 30 },
    });
    expect(tab('عامة').props.accessibilityState).toMatchObject({
      selected: true,
    });
    await tick(0);
    expect(scrollToIndex).toHaveBeenCalledWith({ index: 29, animated: true });
    const params = adhkarRef.getCurrentRoute()?.params as
      | { focus?: number }
      | undefined;
    expect(params?.focus).toBeUndefined();
  });

  it('highlights the dhikr for a moment, and counting still works', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar({
      name: 'Adhkar',
      params: { tab: 'general', focus: 3 },
    });
    // Item 3 is «حصن المسلم · ٢٥٧»; item 2 (٢٥٦) is not highlighted.
    const plain = border(256);
    expect(border(257)).not.toBe(plain);
    await tick(HIGHLIGHT_MS);
    expect(border(257)).toBe(plain);
    await change(() =>
      fireEvent.press(card(257).getByRole('button', { name: /، عدّ:/ })),
    );
    expect(
      card(257).getByRole('button', { name: /، عدّ: تم$/ }),
    ).toBeOnTheScreen();
  });

  it('ignores an unknown dhikr', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar({
      name: 'Adhkar',
      params: { tab: 'general', focus: 99 },
    });
    await tick(0);
    expect(scrollToIndex).not.toHaveBeenCalled();
    expect(border(257)).toBe(border(256));
    expect(tab('عامة').props.accessibilityState).toMatchObject({
      selected: true,
    });
  });
});
