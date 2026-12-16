import {
  buildPlan,
  buildTestEntry,
  reminderMinutes,
  type PlanEntry,
} from '../../src/adhan/plan';
import type { SavedLocation } from '../../src/location/location';
import {
  PRAYER_KEYS,
  addDays,
  computeDay,
  localDateOf,
} from '../../src/prayer/times';
import {
  DEFAULT_SETTINGS,
  type AppSettings,
} from '../../src/settings/settings';

// Tests run in Africa/Cairo (jest.globalSetup.js). contracts/adhan-module.md rules.
const cairo: SavedLocation = {
  schemaVersion: 1,
  latitude: 30.0444,
  longitude: 31.2357,
  placeName: 'القاهرة',
  countryCode: 'EG',
  countryName: 'مصر',
  source: 'picker',
  savedAt: '2026-12-01T00:00:00.000Z',
};
const makkah: SavedLocation = {
  ...cairo,
  latitude: 21.4225,
  longitude: 39.8262,
  placeName: 'مكة المكرمة',
};

const settings = (patch: Partial<AppSettings> = {}): AppSettings => ({
  ...DEFAULT_SETTINGS,
  ...patch,
});
const DAY = 24 * 60 * 60 * 1000;
// Wednesday 16 December 2026, 13:00 Cairo time (between Dhuhr and Asr).
const WED_1PM = new Date(2026, 11, 16, 13, 0);

const adhans = (plan: PlanEntry[]) => plan.filter(e => e.kind === 'adhan');
const reminders = (plan: PlanEntry[]) =>
  plan.filter(e => e.kind === 'reminder');

describe('buildPlan', () => {
  it('schedules 7 days of adhans at the times of computeDay', () => {
    const plan = buildPlan(WED_1PM, cairo, settings());
    const list = adhans(plan);
    expect(list).toHaveLength(35);
    const today = localDateOf(WED_1PM);
    for (let i = 0; i <= 7; i++) {
      const date = addDays(today, i);
      const day = computeDay(cairo, date, DEFAULT_SETTINGS);
      for (const prayer of PRAYER_KEYS) {
        const at = day[prayer].getTime();
        const entry = list.find(e => e.at === at && e.prayer === prayer);
        const inWindow =
          at > WED_1PM.getTime() && at <= WED_1PM.getTime() + 7 * DAY;
        expect(entry !== undefined).toBe(inWindow);
      }
    }
  });

  it('never schedules the past, also a reminder whose adhan is still ahead', () => {
    const asr = computeDay(cairo, localDateOf(WED_1PM), DEFAULT_SETTINGS).asr;
    const now = new Date(asr.getTime() - 5 * 60 * 1000); // 5 min before Asr, reminder is at -10
    const plan = buildPlan(now, cairo, settings());
    expect(plan.every(e => e.at > now.getTime())).toBe(true);
    expect(plan.find(e => e.id === '20261216-asr-adhan')).toBeDefined();
    expect(plan.find(e => e.id === '20261216-asr-reminder')).toBeUndefined();
  });

  it('is sorted, with stable unique ids', () => {
    const plan = buildPlan(WED_1PM, cairo, settings());
    expect(plan.map(e => e.at)).toEqual(
      [...plan.map(e => e.at)].sort((a, b) => a - b),
    );
    expect(new Set(plan.map(e => e.id)).size).toBe(plan.length);
    expect(
      plan.every(e =>
        /^\d{8}-(fajr|dhuhr|asr|maghrib|isha)-(adhan|reminder)$/.test(e.id),
      ),
    ).toBe(true);
    expect(plan.length).toBeLessThanOrEqual(70);
  });

  it('writes the adhan notification and screen fields', () => {
    const asr = buildPlan(WED_1PM, cairo, settings()).find(
      e => e.id === '20261216-asr-adhan',
    );
    expect(asr).toMatchObject({
      kind: 'adhan',
      prayer: 'asr',
      sound: 'adhan',
      voice: 'adhan1',
      gradual: true,
      respectSilent: true,
      title: 'حان الآن موعد صلاة العصر',
      body: expect.stringMatching(/^[٠-٩]+:[٠-٩]{2} م · القاهرة$/),
      screen: {
        prayer: 'asr',
        name: 'العصر',
        suffix: 'م',
        dateLine: expect.stringMatching(/^الأربعاء · .+ ١٤٤٨$/),
        place: 'القاهرة',
        durationMs: 209501,
      },
    });
  });

  it('calls Friday Dhuhr «الجمعة» in the adhan and the reminder', () => {
    const plan = buildPlan(WED_1PM, cairo, settings());
    expect(plan.find(e => e.id === '20261218-dhuhr-adhan')).toMatchObject({
      title: 'حان الآن موعد صلاة الجمعة',
      screen: { name: 'الجمعة' },
    });
    expect(plan.find(e => e.id === '20261218-dhuhr-reminder')?.title).toBe(
      'الجمعة بعد ١٠ دقايق',
    );
    expect(plan.find(e => e.id === '20261217-dhuhr-adhan')?.title).toBe(
      'حان الآن موعد صلاة الظهر',
    );
  });

  it('puts Isha 120 minutes after Maghrib with Umm al-Qura in Ramadan', () => {
    // 1 Ramadan 1448 ≈ 10 February 2027.
    const now = new Date(2027, 1, 15, 12, 0);
    const plan = buildPlan(
      now,
      makkah,
      settings({ prayerMethod: 'ummAlQura' }),
    );
    const maghrib = plan.find(e => e.id === '20270215-maghrib-adhan');
    const isha = plan.find(e => e.id === '20270215-isha-adhan');
    expect(isha!.at - maghrib!.at).toBe(120 * 60 * 1000);
  });

  it('makes a silent bell a silent notification and keeps its reminder', () => {
    const plan = buildPlan(
      WED_1PM,
      cairo,
      settings({
        adhanBells: { ...DEFAULT_SETTINGS.adhanBells, fajr: 'silent' },
      }),
    );
    const fajr = plan.find(e => e.id === '20261217-fajr-adhan');
    expect(fajr?.sound).toBe('silent');
    expect(plan.find(e => e.id === '20261217-fajr-reminder')).toBeDefined();
    expect(plan.find(e => e.id === '20261217-dhuhr-adhan')?.sound).toBe(
      'adhan',
    );
  });

  it('uses the tone for Dhuhr to Isha but keeps the Fajr recording', () => {
    const plan = buildPlan(WED_1PM, cairo, settings({ adhanVoice: 'tone' }));
    expect(plan.find(e => e.id === '20261217-fajr-adhan')).toMatchObject({
      sound: 'adhan',
      voice: 'fajr',
    });
    expect(plan.find(e => e.id === '20261217-asr-adhan')).toMatchObject({
      sound: 'tone',
      voice: 'tone',
    });
  });

  it('copies the two switches and the chosen voice', () => {
    const plan = buildPlan(
      WED_1PM,
      cairo,
      settings({
        adhanVoice: 'adhan3',
        adhanGradual: false,
        adhanRespectSilent: false,
      }),
    );
    expect(adhans(plan).every(e => !e.gradual && !e.respectSilent)).toBe(true);
    expect(plan.find(e => e.id === '20261217-isha-adhan')).toMatchObject({
      voice: 'adhan3',
      screen: { durationMs: 259600 },
    });
  });

  it('puts reminders before each prayer by its minutes', () => {
    const plan = buildPlan(WED_1PM, cairo, settings());
    const asr = plan.find(e => e.id === '20261217-asr-adhan')!;
    const reminder = plan.find(e => e.id === '20261217-asr-reminder')!;
    expect(asr.at - reminder.at).toBe(10 * 60 * 1000);
    expect(reminder).toMatchObject({
      sound: 'tone',
      title: 'العصر بعد ١٠ دقايق',
      body: 'اتوضا وجهّز نفسك للصلاة',
    });
    expect(reminder.screen).toBeUndefined();
  });

  it('has no reminders when off, and per-prayer minutes when set', () => {
    expect(
      reminders(
        buildPlan(
          WED_1PM,
          cairo,
          settings({ preAdhan: { mode: 'all', minutes: 0 } }),
        ),
      ),
    ).toEqual([]);
    const each = { fajr: 30, dhuhr: 10, asr: 0, maghrib: 5, isha: 20 } as const;
    const plan = buildPlan(
      WED_1PM,
      cairo,
      settings({ preAdhan: { mode: 'each', minutes: each } }),
    );
    for (const prayer of PRAYER_KEYS) {
      const adhan = plan.find(e => e.id === `20261217-${prayer}-adhan`)!;
      const reminder = plan.find(e => e.id === `20261217-${prayer}-reminder`);
      if (each[prayer] === 0) {
        expect(reminder).toBeUndefined();
      } else {
        expect(adhan.at - reminder!.at).toBe(each[prayer] * 60 * 1000);
      }
    }
  });
});

describe('reminderMinutes', () => {
  it('reads one value or the prayer own value', () => {
    expect(reminderMinutes({ mode: 'all', minutes: 15 }, 'isha')).toBe(15);
    const each = { fajr: 30, dhuhr: 10, asr: 0, maghrib: 5, isha: 20 } as const;
    expect(reminderMinutes({ mode: 'each', minutes: each }, 'fajr')).toBe(30);
    expect(reminderMinutes({ mode: 'each', minutes: each }, 'asr')).toBe(0);
  });
});

describe('buildTestEntry', () => {
  it('plays the next prayer now with its voice, ignoring the bell', () => {
    const entry = buildTestEntry(
      WED_1PM,
      cairo,
      settings({
        adhanBells: { ...DEFAULT_SETTINGS.adhanBells, asr: 'silent' },
      }),
    );
    expect(entry).toMatchObject({
      id: 'test-asr',
      kind: 'adhan',
      prayer: 'asr',
      at: WED_1PM.getTime(),
      sound: 'adhan',
      title: 'حان الآن موعد صلاة العصر',
    });
  });

  it('gives tomorrow Fajr after Isha', () => {
    const entry = buildTestEntry(
      new Date(2026, 11, 16, 23, 0),
      cairo,
      settings(),
    );
    expect(entry).toMatchObject({
      prayer: 'fajr',
      voice: 'fajr',
      screen: { dateLine: expect.stringMatching(/^الخميس/) },
    });
  });
});

describe('buildPlan keeps 7 days through clock changes (US6, T033)', () => {
  const london: SavedLocation = {
    ...cairo,
    latitude: 51.5074,
    longitude: -0.1278,
    placeName: 'لندن',
    countryCode: 'GB',
    countryName: 'المملكة المتحدة',
  };
  const originalTz = process.env.TZ;
  afterEach(() => {
    process.env.TZ = originalTz;
  });

  function expectFullWindow(now: Date, location: SavedLocation) {
    const list = adhans(buildPlan(now, location, settings()));
    expect(list).toHaveLength(35);
    expect(list.every(e => e.at > now.getTime())).toBe(true);
    const today = localDateOf(now);
    for (let i = 0; i <= 7; i++) {
      const day = computeDay(location, addDays(today, i), DEFAULT_SETTINGS);
      for (const prayer of PRAYER_KEYS) {
        const at = day[prayer].getTime();
        const inWindow = at > now.getTime() && at <= now.getTime() + 7 * DAY;
        expect(list.some(e => e.at === at && e.prayer === prayer)).toBe(
          inWindow,
        );
      }
    }
  }

  it('one minute before midnight', () => {
    expectFullWindow(new Date('2026-12-09T21:59:00Z'), cairo);
  });

  it('across the London clock change of 28 March 2027', () => {
    process.env.TZ = 'Europe/London';
    expectFullWindow(new Date('2027-03-25T12:00:00Z'), london);
  });

  it('after the phone moves to another time zone', () => {
    const now = new Date('2026-12-09T11:00:00Z');
    const before = adhans(buildPlan(now, makkah, settings()));
    process.env.TZ = 'Asia/Riyadh';
    expectFullWindow(now, makkah);
    // Prayer instants don't move with the zone.
    const after = adhans(buildPlan(now, makkah, settings()));
    expect(after.map(e => e.at).slice(0, 30)).toEqual(
      before.map(e => e.at).slice(0, 30),
    );
  });
});
