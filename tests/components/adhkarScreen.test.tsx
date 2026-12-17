import { act, cleanup, fireEvent, screen } from '@testing-library/react-native';
import { Vibration } from 'react-native';
import { listAdhkar } from '../../src/adhkar/data';
import { countDhikr, reloadForTests, resetDhikr } from '../../src/adhkar/store';
import {
  adhkarRef,
  at,
  card,
  change,
  DAY,
  listData,
  NEXT_DAY,
  plus,
  renderAdhkar,
  setUp,
  tearDown,
  tick,
  times,
} from './adhkarHarness';

// T021 (US1, FR-004–FR-007, FR-010, FR-011, FR-025).
const tab = (label: string) => screen.getByRole('tab', { name: label });
const progressText = (done: string, total: string) =>
  screen.getByText(`${done} من ${total}`);

/** Every dhikr of a list at its count, through the store. */
function completeAll(key: 'morning' | 'evening') {
  for (const n of listAdhkar(key)) {
    for (let i = 0; i < 100; i++) {
      if (countDhikr(key, n) === 'full') break;
    }
  }
}

describe('Adhkar tab: morning and evening (S09, S25)', () => {
  let vibrate: jest.SpyInstance;
  beforeEach(() => {
    vibrate = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
  });
  afterEach(tearDown);

  it('at 10:00 opens on «الصباح» with 23 adhkar, without 97', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar();
    expect(tab('الصباح').props.accessibilityState).toMatchObject({
      selected: true,
    });
    const numbers = listData().map(i => i.number);
    expect(numbers).toHaveLength(23);
    expect(numbers).not.toContain(97);
    expect(numbers.slice(0, 2)).toEqual([75, 76]);
    expect(progressText('٠', '٢٣')).toBeOnTheScreen();
    expect(screen.getByText('حصن المسلم')).toBeOnTheScreen();
    expect(screen.getByText('أذكار كل المواقف · ١٣٢ باب')).toBeOnTheScreen();
    expect(screen.getByText('اضغط على الذكر عشان تعدّ')).toBeOnTheScreen();
  });

  it('at 17:00 (after Asr) opens on «المساء» with 21 adhkar, without 93, 94, 95', async () => {
    setUp(at(DAY, 17));
    await renderAdhkar();
    expect(tab('المساء').props.accessibilityState).toMatchObject({
      selected: true,
    });
    const numbers = listData().map(i => i.number);
    expect(numbers).toHaveLength(21);
    for (const n of [93, 94, 95]) expect(numbers).not.toContain(n);
    expect(numbers).toContain(97);
  });

  it('a tab passed by the route wins over the time', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar({ name: 'Adhkar', params: { tab: 'evening' } });
    expect(tab('المساء').props.accessibilityState).toMatchObject({
      selected: true,
    });
  });

  it('counts by the text to «تم», then stops; reset drops the progress', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar();
    const tap = () =>
      fireEvent.press(card(76).getByRole('button', { name: /عدّ:/ }));
    await tap();
    expect(card(76).getByText('١ / ٣')).toBeOnTheScreen();
    expect(vibrate).toHaveBeenLastCalledWith(15);
    await tap();
    await tap();
    expect(card(76).getByText('تم')).toBeOnTheScreen();
    expect(vibrate).toHaveBeenLastCalledWith(60);
    expect(progressText('١', '٢٣')).toBeOnTheScreen();
    vibrate.mockClear();
    await tap();
    expect(vibrate).not.toHaveBeenCalled();
    expect(card(76).getByText('تم')).toBeOnTheScreen();

    await fireEvent.press(card(76).getByLabelText('تصفير عدّاد الذكر ده'));
    expect(card(76).getByText('٠ / ٣')).toBeOnTheScreen();
    expect(vibrate).toHaveBeenLastCalledWith(15);
    expect(progressText('٠', '٢٣')).toBeOnTheScreen();
  });

  it('all morning adhkar done → «تقبّل الله»; «راجع» shows the list until it changes', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar();
    await change(() => completeAll('morning'));
    expect(screen.getByText('تقبّل الله')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'خلّصت أذكار الصباح النهارده. أذكار المساء هتوصلك بعد صلاة العصر.',
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('tab', { name: 'الصباح' })).toBeNull();

    await fireEvent.press(screen.getByText('راجع أذكار الصباح'));
    expect(progressText('٢٣', '٢٣')).toBeOnTheScreen();
    expect(card(75).getByText('تم')).toBeOnTheScreen();

    // A reset in review keeps the list; completing it again shows «تقبّل الله» again.
    await change(() => resetDhikr('morning', 75));
    expect(progressText('٢٢', '٢٣')).toBeOnTheScreen();
    await change(() => countDhikr('morning', 75));
    expect(screen.getByText('تقبّل الله')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('افتح السبحة'));
    expect(adhkarRef.getCurrentRoute()?.name).toBe('Sebha');
  });

  it('evening done uses the evening sentence', async () => {
    setUp(at(DAY, 17));
    await renderAdhkar();
    await change(() => completeAll('evening'));
    expect(
      screen.getByText(
        'خلّصت أذكار المساء النهارده. أذكار الصباح هتوصلك بعد صلاة الفجر.',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByText('راجع أذكار المساء')).toBeOnTheScreen();
  });

  it('counters are kept across a restart of the app', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar();
    await fireEvent.press(card(76).getByRole('button', { name: /عدّ:/ }));
    await cleanup();
    reloadForTests();
    jest.setSystemTime(at(DAY, 13));
    await renderAdhkar();
    expect(card(76).getByText('١ / ٣')).toBeOnTheScreen();
  });

  it('kept until Fajr after reopening; 0 the next day', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar();
    await fireEvent.press(card(76).getByRole('button', { name: /عدّ:/ }));
    await act(async () => adhkarRef.navigate('Hisn'));
    await act(async () => adhkarRef.goBack());
    expect(card(76).getByText('١ / ٣')).toBeOnTheScreen();

    jest.setSystemTime(plus(times(NEXT_DAY).fajr, 30));
    await act(async () => adhkarRef.navigate('Hisn'));
    await act(async () => adhkarRef.goBack());
    expect(card(76).getByText('٠ / ٣')).toBeOnTheScreen();
  });

  it('Fajr passing while the screen stays open puts the counters back to 0', async () => {
    setUp(plus(times(DAY).isha, 60));
    await renderAdhkar();
    expect(tab('المساء').props.accessibilityState).toMatchObject({
      selected: true,
    });
    await fireEvent.press(card(76).getByRole('button', { name: /عدّ:/ }));
    expect(card(76).getByText('١ / ٣')).toBeOnTheScreen();
    // The screen wakes at most every hour and at the reset moment itself.
    while (Date.now() < times(NEXT_DAY).fajr.getTime() + 60 * 1000) {
      await tick(30 * 60 * 1000);
    }
    expect(card(76).getByText('٠ / ٣')).toBeOnTheScreen();
  });

  it('no «مشاركة» (FR-025); the bell (feature 7) opens the adhkar settings', async () => {
    setUp(at(DAY, 10));
    const onOpenAdhkarSettings = jest.fn();
    await renderAdhkar(undefined, { onOpenAdhkarSettings });
    await fireEvent.press(screen.getByLabelText('إعدادات الأذكار'));
    expect(onOpenAdhkarSettings).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('مشاركة')).toBeNull();
    expect(screen.queryByLabelText('مشاركة')).toBeNull();
  });

  it('the cards open «حصن المسلم» and the sebha', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar();
    await fireEvent.press(
      screen.getByLabelText(/^حصن المسلم، أذكار كل المواقف/),
    );
    expect(adhkarRef.getCurrentRoute()?.name).toBe('Hisn');
    await act(async () => adhkarRef.goBack());
    await fireEvent.press(screen.getByLabelText('السبحة'));
    expect(adhkarRef.getCurrentRoute()?.name).toBe('Sebha');
  });
});
