import { act, fireEvent, screen } from '@testing-library/react-native';
import { Vibration } from 'react-native';
import { dhikr, general } from '../../src/adhkar/data';
import { advanceSequence } from '../../src/adhkar/store';
import {
  adhkarRef,
  card,
  change,
  DAY,
  listData,
  plus,
  renderAdhkar,
  setUp,
  tearDown,
  tick,
  times,
} from './adhkarHarness';

// T024 (US2, FR-005, FR-008–FR-010): «بعد الصلاة», «النوم», «عامة».
const openTab = (label: string) =>
  fireEvent.press(screen.getByRole('tab', { name: label }));
const progressText = (done: string, total: string) =>
  screen.getByText(`${done} من ${total}`);

describe('Adhkar tabs: after prayer, sleep, «عامة» (S38)', () => {
  beforeEach(() => {
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
  });
  afterEach(tearDown);

  it('after Dhuhr: 66–73, 72 and 73 faded with their labels, «٠ من ٦»', async () => {
    setUp(plus(times(DAY).dhuhr, 20));
    await renderAdhkar();
    await openTab('بعد الصلاة');
    expect(listData().map(i => i.number)).toEqual([
      66, 67, 68, 69, 70, 71, 72, 73,
    ]);
    expect(progressText('٠', '٦')).toBeOnTheScreen();
    expect(card(72).getByText('بعد الفجر والمغرب')).toBeOnTheScreen();
    expect(
      card(72).getByText('حصن المسلم · ٧٢ · مش محسوب دلوقتي'),
    ).toBeOnTheScreen();
    expect(card(73).getByText('بعد الفجر')).toBeOnTheScreen();
    // 66 and 67: the repetition is written in the text; the counter is one.
    expect(card(66).getByText('٠ / ١')).toBeOnTheScreen();
    expect(card(67).getByText('٠ / ١')).toBeOnTheScreen();
  });

  it('faded adhkar still count, outside the progress', async () => {
    setUp(plus(times(DAY).dhuhr, 20));
    await renderAdhkar();
    await openTab('بعد الصلاة');
    await fireEvent.press(card(73).getByRole('button', { name: /عدّ:/ }));
    expect(card(73).getByText('تم')).toBeOnTheScreen();
    expect(progressText('٠', '٦')).toBeOnTheScreen();
  });

  it('after Maghrib «٠ من ٧» (72 active), after Fajr «٠ من ٨»', async () => {
    setUp(plus(times(DAY).maghrib, 5));
    await renderAdhkar();
    await openTab('بعد الصلاة');
    expect(progressText('٠', '٧')).toBeOnTheScreen();
    expect(card(72).queryByText('بعد الفجر والمغرب')).toBeNull();
    await tearDown();

    setUp(plus(times(DAY).fajr, 5));
    await renderAdhkar();
    await openTab('بعد الصلاة');
    expect(progressText('٠', '٨')).toBeOnTheScreen();
  });

  it('a new prayer time resets «بعد الصلاة» and moves the faded state', async () => {
    setUp(plus(times(DAY).dhuhr, 20));
    await renderAdhkar();
    await openTab('بعد الصلاة');
    await fireEvent.press(card(66).getByRole('button', { name: /عدّ:/ }));
    expect(progressText('١', '٦')).toBeOnTheScreen();
    while (Date.now() < times(DAY).asr.getTime() + 60 * 1000) {
      await tick(30 * 60 * 1000);
    }
    expect(progressText('٠', '٦')).toBeOnTheScreen();
    expect(card(66).getByText('٠ / ١')).toBeOnTheScreen();
    while (Date.now() < times(DAY).maghrib.getTime() + 60 * 1000) {
      await tick(30 * 60 * 1000);
    }
    expect(progressText('٠', '٧')).toBeOnTheScreen();
  });

  it('69 opens the sebha in order mode; a finished sequence is «تم» and counts once', async () => {
    setUp(plus(times(DAY).fajr, 30));
    await renderAdhkar();
    await openTab('بعد الصلاة');
    expect(card(69).getByText('٣٣ × ٣ وبعدها مرة')).toBeOnTheScreen();
    await fireEvent.press(
      card(69).getByRole('button', { name: /عدّ في السبحة/ }),
    );
    expect(adhkarRef.getCurrentRoute()?.name).toBe('Sebha');
    expect(adhkarRef.getCurrentRoute()?.params).toEqual({
      sequence: 'afterPrayer:69',
    });
    await act(async () => adhkarRef.goBack());

    await change(() => {
      for (let i = 0; i < 100; i++) advanceSequence('afterPrayer:69');
    });
    expect(card(69).getByText('تم')).toBeOnTheScreen();
    expect(progressText('١', '٨')).toBeOnTheScreen();
  });

  it('«النوم»: the 13 adhkar of chapter 28, 106 in order mode', async () => {
    setUp(plus(times(DAY).isha, 60));
    await renderAdhkar();
    await openTab('النوم');
    expect(listData().map(i => i.number)).toEqual([
      99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111,
    ]);
    expect(progressText('٠', '١٣')).toBeOnTheScreen();
    const item = listData<{ number: number; sequencePlace?: string }>().find(
      i => i.number === 106,
    );
    expect(item?.sequencePlace).toBe('sleep:106');
  });

  it('«عامة»: 31 reminder adhkar in the file’s order, the count from Hisn', async () => {
    setUp(plus(times(DAY).dhuhr, 20));
    await renderAdhkar();
    await openTab('عامة');
    const items = listData<{
      itemKey: number;
      number: number;
      text: string;
      count: number;
    }>();
    expect(items).toHaveLength(31);
    expect(items.map(i => i.itemKey)).toEqual(general.map(g => g.id));
    for (const item of items) {
      expect(item.count).toBe(dhikr(item.number).count);
      expect(item.text).toBe(general.find(g => g.id === item.itemKey)!.text);
    }
    expect(items[0]).toMatchObject({ number: 91, count: 100 });
    expect(card(91).getByText('حصن المسلم · ٩١')).toBeOnTheScreen();
    expect(card(91).getByText('٠ / ١٠٠')).toBeOnTheScreen();
  });

  it('adhkar whose repetition is in the text count once (114, 138, 243)', () => {
    for (const n of [66, 67, 114, 138, 243]) expect(dhikr(n).count).toBe(1);
  });
});
