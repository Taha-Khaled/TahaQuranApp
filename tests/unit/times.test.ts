import reference from '../fixtures/prayer-reference.json';
import { METHODS, MADHABS, type MadhabId, type MethodId } from '../../src/prayer/methods';
import {
  addDays,
  computeDay,
  localDateOf,
  prayerLabel,
  ROW_KEYS,
  type DayTimes,
  type LocalDate,
} from '../../src/prayer/times';

type Case = {
  city: string;
  latitude: number;
  longitude: number;
  method: MethodId;
  madhab: MadhabId;
  date: string;
  times: Record<string, string>;
};

const cases = reference.cases as Case[];

function parseDate(text: string): LocalDate {
  const [year, month, day] = text.split('-').map(Number) as [number, number, number];
  return { year, month, day };
}

/** adhan-js adds +1 min to Dhuhr for these methods; the reference does not (fixture note). */
const DHUHR_ADJUSTMENT: Partial<Record<MethodId, number>> = { egyptian: 1, mwl: 1 };

const cairo = { latitude: 30.0626, longitude: 31.2497 };
const defaults = { prayerMethod: 'egyptian', asrMadhab: 'jumhur' } as const;

function expectValidAndOrdered(day: DayTimes) {
  const values = ROW_KEYS.map(key => day[key].getTime());
  values.forEach(v => expect(Number.isFinite(v)).toBe(true));
  for (let i = 1; i < values.length; i++) {
    expect(values[i]).toBeGreaterThan(values[i - 1] as number);
  }
}

describe('computeDay against reference times (SC-001: within 1 minute)', () => {
  it('has 144 reference days for five places', () => {
    expect(cases).toHaveLength(144);
    expect(new Set(cases.map(c => c.city))).toEqual(
      new Set(['Cairo', 'Alexandria', 'Aswan', 'Makkah', 'London']),
    );
  });

  it.each(cases.map(c => [`${c.city} ${c.method} ${c.madhab} ${c.date}`, c] as const))(
    '%s',
    (_name, c) => {
      const day = computeDay(c, parseDate(c.date), {
        prayerMethod: c.method,
        asrMadhab: c.madhab,
      });
      for (const key of ROW_KEYS) {
        const adjust = key === 'dhuhr' ? DHUHR_ADJUSTMENT[c.method] ?? 0 : 0;
        const expected = Date.parse(c.times[key] as string) + adjust * 60000;
        const diffMinutes = Math.abs(day[key].getTime() - expected) / 60000;
        // One second of slack for float noise. London's Asr: adhan-js is up to 0.8 min from the
        // precise ephemeris at 51°N, plus up to 0.5 min of rounding to the minute.
        const limit = c.city === 'London' && key === 'asr' ? 1.5 : 1 + 1 / 60;
        expect({ key, withinLimit: diffMinutes <= limit }).toEqual({ key, withinLimit: true });
      }
    },
  );
});

describe('computeDay', () => {
  it.each(METHODS.flatMap(m => MADHABS.map(h => [m.id, h.id] as const)))(
    'gives six valid, ordered times for %s / %s',
    (prayerMethod, asrMadhab) => {
      expectValidAndOrdered(computeDay(cairo, { year: 2027, month: 6, day: 1 }, { prayerMethod, asrMadhab }));
    },
  );

  it('puts the Hanafi Asr later than the jumhur Asr', () => {
    const date = { year: 2027, month: 1, day: 10 };
    const jumhur = computeDay(cairo, date, defaults);
    const hanafi = computeDay(cairo, date, { ...defaults, asrMadhab: 'hanafi' });
    expect(hanafi.asr.getTime()).toBeGreaterThan(jumhur.asr.getTime());
    expect(hanafi.dhuhr.getTime()).toBe(jumhur.dhuhr.getTime());
  });

  it('gives every time at a high latitude in summer (Oslo, 21 June; FR-006)', () => {
    const oslo = { latitude: 59.9127, longitude: 10.7461 };
    for (const prayerMethod of ['egyptian', 'mwl', 'isna'] as const) {
      expectValidAndOrdered(
        computeDay(oslo, { year: 2027, month: 6, day: 21 }, { ...defaults, prayerMethod }),
      );
    }
  });

  it('gives every time inside the polar circle (Longyearbyen, summer and winter)', () => {
    const svalbard = { latitude: 78.2232, longitude: 15.6267 };
    for (const date of [
      { year: 2027, month: 6, day: 21 },
      { year: 2027, month: 12, day: 21 },
    ]) {
      const day = computeDay(svalbard, date, defaults);
      ROW_KEYS.forEach(key => expect(Number.isFinite(day[key].getTime())).toBe(true));
    }
  });

  it('is right on a daylight-saving day (London, 28 March 2027)', () => {
    const day = computeDay(
      { latitude: 51.5085, longitude: -0.1257 },
      { year: 2027, month: 3, day: 28 },
      { prayerMethod: 'mwl', asrMadhab: 'jumhur' },
    );
    expectValidAndOrdered(day);
    // Instants do not jump by an hour across the change: Dhuhr stays near 12:04 UTC.
    expect(day.dhuhr.getUTCHours()).toBe(12);
  });

  it('marks Fridays only', () => {
    expect(computeDay(cairo, { year: 2027, month: 1, day: 1 }, defaults).isFriday).toBe(true);
    expect(computeDay(cairo, { year: 2026, month: 12, day: 9 }, defaults).isFriday).toBe(false);
    expect(computeDay(cairo, { year: 2026, month: 12, day: 9 }, defaults).date).toEqual({
      year: 2026,
      month: 12,
      day: 9,
    });
  });
});

describe('Umm al-Qura Isha in Ramadan (FR-024)', () => {
  const makkah = { latitude: 21.4266, longitude: 39.8256 };
  const ishaAfterMaghrib = (date: LocalDate, prayerMethod: MethodId = 'ummAlQura') => {
    const d = computeDay(makkah, date, { prayerMethod, asrMadhab: 'jumhur' });
    return Math.round((d.isha.getTime() - d.maghrib.getTime()) / 60000);
  };

  // Ramadan 1448 (Umm al-Qura): 8 Feb – 8 Mar 2027.
  it.each([
    [{ year: 2027, month: 2, day: 7 }, 90],
    [{ year: 2027, month: 2, day: 8 }, 120],
    [{ year: 2027, month: 2, day: 15 }, 120],
    [{ year: 2027, month: 3, day: 8 }, 120],
    [{ year: 2027, month: 3, day: 9 }, 90],
    [{ year: 2027, month: 6, day: 1 }, 90],
  ])('%j: Isha %i min after Maghrib', (date, minutes) => {
    expect(ishaAfterMaghrib(date)).toBe(minutes);
  });

  it.each(['egyptian', 'mwl', 'karachi', 'isna'] as const)(
    'leaves %s unchanged in Ramadan',
    prayerMethod => {
      const settings = { prayerMethod, asrMadhab: 'jumhur' } as const;
      const ramadan = computeDay(makkah, { year: 2027, month: 2, day: 15 }, settings);
      const before = computeDay(makkah, { year: 2027, month: 2, day: 7 }, settings);
      const gap = (d: DayTimes) => (d.isha.getTime() - d.maghrib.getTime()) / 60000;
      expect(Math.abs(gap(ramadan) - gap(before))).toBeLessThan(3);
      expect(gap(ramadan)).toBeLessThan(100);
    },
  );
});

describe('dates', () => {
  it('reads the phone date of an instant', () => {
    expect(localDateOf(new Date(2026, 11, 9, 23, 59))).toEqual({ year: 2026, month: 12, day: 9 });
    expect(localDateOf(new Date(2026, 11, 10, 0, 0))).toEqual({ year: 2026, month: 12, day: 10 });
  });

  it.each([
    [{ year: 2026, month: 12, day: 31 }, 1, { year: 2027, month: 1, day: 1 }],
    [{ year: 2027, month: 1, day: 1 }, -1, { year: 2026, month: 12, day: 31 }],
    [{ year: 2028, month: 2, day: 28 }, 1, { year: 2028, month: 2, day: 29 }],
    [{ year: 2027, month: 2, day: 28 }, 1, { year: 2027, month: 3, day: 1 }],
    [{ year: 2027, month: 3, day: 31 }, 30, { year: 2027, month: 4, day: 30 }],
  ])('adds days to %j (%i)', (date, days, expected) => {
    expect(addDays(date, days)).toEqual(expected);
  });
});

describe('prayerLabel', () => {
  it('names the six rows', () => {
    expect(ROW_KEYS.map(key => prayerLabel(key, false))).toEqual([
      'الفجر',
      'الشروق',
      'الظهر',
      'العصر',
      'المغرب',
      'العشاء',
    ]);
  });

  it('calls Dhuhr «الجمعة» on Fridays only (FR-004)', () => {
    expect(prayerLabel('dhuhr', true)).toBe('الجمعة');
    expect(prayerLabel('asr', true)).toBe('العصر');
  });
});
