import {
  delayLabel,
  formatHour,
  frequencyValue,
  quietValue,
} from '../../src/reminders/copy';
import {
  DEFAULT_ADHKAR_REMINDERS,
  type AdhkarReminders,
} from '../../src/reminders/settings';

const with_ = (patch: Partial<AdhkarReminders>): AdhkarReminders => ({
  ...DEFAULT_ADHKAR_REMINDERS,
  ...patch,
});

describe('S16 and S11 values (feature 7, FR-013, FR-018)', () => {
  it('writes whole hours as on the board', () => {
    expect(formatHour(23)).toBe('١١:٠٠ م');
    expect(formatHour(6)).toBe('٦:٠٠ ص');
    expect(formatHour(0)).toBe('١٢:٠٠ ص');
    expect(formatHour(12)).toBe('١٢:٠٠ م');
    expect(formatHour(15)).toBe('٣:٠٠ م');
  });

  it('names the morning and evening delays', () => {
    expect(delayLabel('morning', 30)).toBe('بعد الفجر بنص ساعة');
    expect(delayLabel('morning', 15)).toBe('بعد الفجر بربع ساعة');
    expect(delayLabel('evening', 60)).toBe('بعد العصر بساعة');
    expect(delayLabel('evening', 90)).toBe('بعد العصر بساعة ونص');
    expect(delayLabel('evening', 120)).toBe('بعد العصر بساعتين');
    expect(delayLabel('morning', null)).toBe('مقفولة');
  });

  it('shows the frequency, the number of custom hours, or «مقفول»', () => {
    expect(frequencyValue(DEFAULT_ADHKAR_REMINDERS)).toBe('٣ مرات في اليوم');
    expect(frequencyValue(with_({ frequency: 'hourly' }))).toBe('كل ساعة');
    expect(frequencyValue(with_({ frequency: 'every2h' }))).toBe('كل ساعتين');
    const custom = (customHours: number[]) =>
      frequencyValue(with_({ frequency: 'custom', customHours }));
    expect(custom([9])).toBe('وقت واحد');
    expect(custom([9, 21])).toBe('وقتين');
    expect(custom([9, 12, 15, 21])).toBe('٤ أوقات');
    expect(frequencyValue(with_({ enabled: false }))).toBe('مقفول');
  });

  it('shows the quiet hours or «مقفول»', () => {
    expect(quietValue(DEFAULT_ADHKAR_REMINDERS)).toBe('١١ م - ٦ ص');
    expect(
      quietValue(with_({ quiet: { enabled: true, from: 0, to: 12 } })),
    ).toBe('١٢ ص - ١٢ م');
    expect(
      quietValue(with_({ quiet: { enabled: false, from: 23, to: 6 } })),
    ).toBe('مقفول');
  });
});
