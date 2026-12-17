import { act, fireEvent, screen } from '@testing-library/react-native';
import { Vibration } from 'react-native';
import {
  dhikr,
  sebhaFree,
  sequence,
  type SequencePlace,
} from '../../src/adhkar/data';
import { advanceSequence, getAdhkar } from '../../src/adhkar/store';
import {
  adhkarRef,
  at,
  DAY,
  plus,
  renderAdhkar,
  setUp,
  tearDown,
  tick,
  times,
  NEXT_DAY,
} from './adhkarHarness';

// T027 (US3, FR-012–FR-015). Phrases come from the data (the book's characters), never retyped.
const steps69 = sequence(69)!.steps;
const circle = () => screen.getByTestId('sebha-circle');
async function taps(n: number) {
  for (let i = 0; i < n; i++) await fireEvent.press(circle());
}
/** Many order-mode taps at once, through the store (the UI path is the same call). */
async function stepTaps(place: SequencePlace, n: number) {
  await act(async () => {
    for (let i = 0; i < n; i++) advanceSequence(place);
  });
}
const total = (n: string) =>
  screen.getByText(`اضغط في أي حتة على الدايرة · المجموع النهارده ${n}`);

describe('Sebha (S10)', () => {
  let vibrate: jest.SpyInstance;
  beforeEach(() => {
    vibrate = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
  });
  afterEach(tearDown);

  it('four phrases from dhikr 69 in the book’s spelling, «سُبْحَانَ اللَّهِ» first', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar({ name: 'Sebha' });
    const radios = screen.getAllByRole('radio');
    expect(radios.map(r => r.props.accessibilityLabel)).toEqual(
      sebhaFree.map(p => p.text),
    );
    for (const p of sebhaFree) expect(dhikr(69).text).toContain(p.text);
    // Without the leading «وَ» (the owner's review of 2A).
    expect(sebhaFree.map(p => p.text.startsWith('وَ'))).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(radios[0]!.props.accessibilityState).toMatchObject({
      checked: true,
    });
    expect(screen.getByText('من ٣٣')).toBeOnTheScreen();
    expect(total('٠')).toBeOnTheScreen();
  });

  it('40 taps → ٧ with one long vibration at 33, total ٤٠', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar({ name: 'Sebha' });
    await taps(40);
    expect(screen.getByText('٧')).toBeOnTheScreen();
    expect(total('٤٠')).toBeOnTheScreen();
    const lengths = vibrate.mock.calls.map(c => c[0]);
    expect(lengths.filter(ms => ms === 60)).toHaveLength(1);
    expect(lengths[32]).toBe(60);
    expect(lengths.filter(ms => ms === 15)).toHaveLength(39);
  });

  it('each phrase keeps its counter; «تصفير» keeps the total', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar({ name: 'Sebha' });
    await taps(7);
    await fireEvent.press(
      screen.getByRole('radio', { name: sebhaFree[1]!.text }),
    );
    expect(screen.getByLabelText('عدّ، العدد الحالي ٠')).toBeOnTheScreen();
    await taps(5);
    expect(total('١٢')).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('radio', { name: sebhaFree[0]!.text }),
    );
    expect(screen.getByLabelText('عدّ، العدد الحالي ٧')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'تصفير' }));
    expect(screen.getByLabelText('عدّ، العدد الحالي ٠')).toBeOnTheScreen();
    expect(total('١٢')).toBeOnTheScreen();
  });

  it('20 rapid presses count 20', async () => {
    setUp(at(DAY, 10));
    await renderAdhkar({ name: 'Sebha' });
    await act(async () => {
      for (let i = 0; i < 20; i++) fireEvent.press(circle());
    });
    expect(screen.getByLabelText('عدّ، العدد الحالي ٢٠')).toBeOnTheScreen();
    expect(total('٢٠')).toBeOnTheScreen();
  });

  it('the total and the counters go back to 0 at Fajr', async () => {
    setUp(plus(times(DAY).isha, 60));
    await renderAdhkar({ name: 'Sebha' });
    await taps(3);
    expect(total('٣')).toBeOnTheScreen();
    while (Date.now() < times(NEXT_DAY).fajr.getTime() + 60 * 1000) {
      await tick(30 * 60 * 1000);
    }
    expect(total('٠')).toBeOnTheScreen();
    expect(screen.getByLabelText('عدّ، العدد الحالي ٠')).toBeOnTheScreen();
  });

  it('back returns to the adhkar list; from Home it returns to Home', async () => {
    setUp(at(DAY, 10));
    const onBackToHome = jest.fn();
    await renderAdhkar(undefined, { onBackToHome });
    await act(async () => adhkarRef.navigate('Sebha'));
    await fireEvent.press(screen.getByLabelText('رجوع'));
    expect(adhkarRef.getCurrentRoute()?.name).toBe('Adhkar');
    expect(onBackToHome).not.toHaveBeenCalled();

    await act(async () => adhkarRef.navigate('Sebha', { from: 'Home' }));
    await fireEvent.press(screen.getByLabelText('رجوع'));
    expect(onBackToHome).toHaveBeenCalledTimes(1);
    expect(adhkarRef.getCurrentRoute()?.name).toBe('Adhkar');
  });
});

describe('Sebha order mode (S37)', () => {
  let vibrate: jest.SpyInstance;
  beforeEach(() => {
    vibrate = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
  });
  afterEach(tearDown);

  it('69: title, steps, the hint, moves by itself, done; taps add to the total', async () => {
    setUp(plus(times(DAY).dhuhr, 10));
    await renderAdhkar({
      name: 'Sebha',
      params: { sequence: 'afterPrayer:69' },
    });
    expect(
      screen.getByText('تسبيح بعد الصلاة · حصن المسلم ٦٩'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        `لما توصل ٣٣ هتنتقل لوحدها لـ «${
          steps69[1]!.text
        }»، مع اهتزازة أطول شوية`,
      ),
    ).toBeOnTheScreen();
    await taps(33);
    expect(vibrate).toHaveBeenLastCalledWith(60);
    expect(
      screen.getByLabelText('عدّ، العدد الحالي ٠ من ٣٣'),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText(`${steps69[0]!.text}، ٣٣، تم`),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText(`${steps69[1]!.text}، ٣٣، الحالي`),
    ).toBeOnTheScreen();
    // The middle of the sequence through the store (fast), the step ends on the circle.
    await stepTaps('afterPrayer:69', 65);
    await taps(1);
    expect(screen.getByLabelText('عدّ، العدد الحالي ٠ من ١')).toBeOnTheScreen();
    await taps(1);
    expect(screen.getByLabelText('تم')).toBeOnTheScreen();
    // Done: further taps do nothing.
    await taps(1);
    expect(getAdhkar().sebha?.total).toBe(100);
  });

  it('106: 33, 33, 34; «ابدأ من الأول» puts every step back to 0', async () => {
    setUp(plus(times(DAY).isha, 10));
    await renderAdhkar({ name: 'Sebha', params: { sequence: 'sleep:106' } });
    expect(
      screen.getByText('تسبيح قبل النوم · حصن المسلم ١٠٦'),
    ).toBeOnTheScreen();
    await stepTaps('sleep:106', 69);
    await taps(1);
    expect(
      screen.getByLabelText('عدّ، العدد الحالي ٤ من ٣٤'),
    ).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('button', { name: 'ابدأ من الأول' }),
    );
    expect(
      screen.getByLabelText('عدّ، العدد الحالي ٠ من ٣٣'),
    ).toBeOnTheScreen();
  });

  it('the finished sequence shows «تم» on its card', async () => {
    setUp(plus(times(DAY).dhuhr, 10));
    await renderAdhkar();
    await fireEvent.press(screen.getByRole('tab', { name: 'بعد الصلاة' }));
    await act(async () =>
      adhkarRef.navigate('Sebha', { sequence: 'afterPrayer:69' }),
    );
    await stepTaps('afterPrayer:69', 99);
    await taps(1);
    await act(async () => adhkarRef.goBack());
    expect(screen.getByTestId('dhikr-69')).toHaveTextContent(/تم/);
  });
});
